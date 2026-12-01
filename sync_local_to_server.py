"""Safely sync local PostgreSQL records to the remote staging/production server DB.

Preserves existing server rows in master/auth tables (sessions, decor_sessions,
staff_roles, kitchen_staff, food_items, decor_items, equipment, kitchen_duties,
users) using ON CONFLICT DO NOTHING, while upserting local operational records
and resetting sequences.
"""

import argparse
import datetime
import decimal
import os
import subprocess
import sys
from pathlib import Path

from sqlalchemy import create_engine, text

ROOT_DIR = Path(__file__).resolve().parent
BACKEND_ENV = ROOT_DIR / "backend" / ".env"

PRESERVE_TABLES = [
    "sessions",
    "decor_sessions",
    "staff_roles",
    "kitchen_staff",
    "food_items",
    "decor_items",
    "equipment",
    "kitchen_duties",
    "users",
]

UPSERT_TABLES = [
    "customers",
    "events",
    "event_food_items",
    "event_decor",
    "event_payments",
    "staff",
    "event_staff",
    "staff_payments",
    "kitchen_payments",
    "kitchen_wages",
    "expenses",
    "expense_settlements",
    "sub_teams",
    "quotations",
]

TARGETS = {
    "test": ("foodcourt-test-db", "food_court_test"),
    "prod": ("foodcourt-db", "food_court"),
}


def load_local_database_url() -> str:
    """Read DATABASE_URL from backend/.env or environment."""
    if os.environ.get("DATABASE_URL"):
        return os.environ["DATABASE_URL"]
    if BACKEND_ENV.exists():
        for line in BACKEND_ENV.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("DATABASE_URL="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError(f"DATABASE_URL not found in environment or {BACKEND_ENV}")


def sql_literal(val) -> str:
    """Format a Python value safely as a PostgreSQL literal."""
    if val is None:
        return "NULL"
    if isinstance(val, bool):
        return "TRUE" if val else "FALSE"
    if isinstance(val, (int, float, decimal.Decimal)):
        return str(val)
    if isinstance(val, (datetime.datetime, datetime.date)):
        return "'" + val.isoformat().replace("'", "''") + "'"
    s = str(val).replace("'", "''")
    return "'" + s + "'"


def build_sync_sql(database_url: str) -> str:
    """Generate an idempotent SQL transaction syncing local rows."""
    engine = create_engine(database_url)
    lines: list[str] = [
        "BEGIN;",
        "ALTER TABLE quotations ADD COLUMN IF NOT EXISTS client_phone VARCHAR(50);",
        "ALTER TABLE quotations ADD COLUMN IF NOT EXISTS event_date VARCHAR(50);",
        "ALTER TABLE quotations ADD COLUMN IF NOT EXISTS meal_time VARCHAR(100);",
        "ALTER TABLE quotations ADD COLUMN IF NOT EXISTS rate_per_plate NUMERIC(10, 2);",
        "ALTER TABLE quotations ADD COLUMN IF NOT EXISTS advance_amount NUMERIC(12, 2);",
        "ALTER TABLE quotations ADD COLUMN IF NOT EXISTS balance_amount NUMERIC(12, 2);",
        "ALTER TABLE quotations ADD COLUMN IF NOT EXISTS show_prices BOOLEAN DEFAULT FALSE;",
        "ALTER TABLE quotations ADD COLUMN IF NOT EXISTS color_theme VARCHAR(50) DEFAULT 'purple';",
    ]

    with engine.connect() as conn:
        for table in PRESERVE_TABLES:
            rows = conn.execute(text(f"SELECT * FROM {table} ORDER BY id")).mappings().all()
            if not rows:
                continue
            cols = list(rows[0].keys())
            col_sql = ", ".join(f'"{c}"' for c in cols)
            for row in rows:
                vals_sql = ", ".join(sql_literal(row[c]) for c in cols)
                lines.append(
                    f'INSERT INTO "{table}" ({col_sql}) VALUES ({vals_sql}) ON CONFLICT DO NOTHING;'
                )

        for table in UPSERT_TABLES:
            rows = conn.execute(text(f"SELECT * FROM {table} ORDER BY id")).mappings().all()
            if not rows:
                continue
            cols = list(rows[0].keys())
            col_sql = ", ".join(f'"{c}"' for c in cols)
            update_cols = [c for c in cols if c != "id"]
            set_sql = ", ".join(f'"{c}" = EXCLUDED."{c}"' for c in update_cols)
            for row in rows:
                vals_sql = ", ".join(sql_literal(row[c]) for c in cols)
                if update_cols:
                    lines.append(
                        f'INSERT INTO "{table}" ({col_sql}) VALUES ({vals_sql}) '
                        f'ON CONFLICT ("id") DO UPDATE SET {set_sql};'
                    )
                else:
                    lines.append(
                        f'INSERT INTO "{table}" ({col_sql}) VALUES ({vals_sql}) ON CONFLICT DO NOTHING;'
                    )

        for table in PRESERVE_TABLES + UPSERT_TABLES:
            lines.append(
                f"SELECT setval(pg_get_serial_sequence('{table}', 'id'), "
                f"COALESCE((SELECT MAX(id) FROM \"{table}\"), 1), "
                f"(SELECT COUNT(*) > 0 FROM \"{table}\"));"
            )

    lines.append("COMMIT;")
    return "\n".join(lines) + "\n"


def resolve_ssh_key(explicit_key: str | None) -> str:
    """Locate the SSH private key for remote server sync."""
    candidates = [
        explicit_key,
        str(Path.home() / ".ssh" / "food-court.pem"),
        str(ROOT_DIR / "food-court.pem"),
    ]
    for path in candidates:
        if path and Path(path).exists():
            return path
    raise FileNotFoundError("SSH key food-court.pem not found")


def push_sql_to_target(sql_text: str, host: str, ssh_key: str, container: str, db_name: str) -> None:
    """Execute generated sync SQL inside the remote Docker PostgreSQL container."""
    remote_cmd = f"docker exec -i {container} psql -v ON_ERROR_STOP=1 -U postgres -d {db_name}"
    proc = subprocess.run(
        [
            "ssh",
            "-o",
            "BatchMode=yes",
            "-o",
            "ConnectTimeout=15",
            "-i",
            ssh_key,
            host,
            remote_cmd,
        ],
        input=sql_text,
        text=True,
        encoding="utf-8",
        capture_output=True,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(
            f"Sync to {container}/{db_name} failed (exit {proc.returncode}):\n{proc.stderr or proc.stdout}"
        )
    print(f"[OK] Synced local data to {container} ({db_name})")


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync local PostgreSQL data to server.")
    parser.add_argument("--target", choices=["test", "prod", "all"], default="all")
    parser.add_argument("--host", default="ubuntu@13.127.45.22")
    parser.add_argument("--ssh-key", default=None)
    args = parser.parse_args()

    db_url = load_local_database_url()
    ssh_key = resolve_ssh_key(args.ssh_key)
    sql_text = build_sync_sql(db_url)

    selected = ["test", "prod"] if args.target == "all" else [args.target]
    for name in selected:
        container, db_name = TARGETS[name]
        push_sql_to_target(sql_text, args.host, ssh_key, container, db_name)
    return 0


if __name__ == "__main__":
    sys.exit(main())

"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, fetchWithAuth } from "../lib/auth";
import { AppSidebar, MobileMenuButton, TopbarUserBadge } from "../components/AuthBar";

const API_URL = typeof window !== "undefined" ? "/api/py" : "http://127.0.0.1:8000";

type WorkedEventItem = {
  id: number;
  event_id: number;
  event_name: string;
  event_type?: string | null;
  venue?: string | null;
  event_date: string;
  customer_name: string;
  customer_mobile?: string | null;
  assigned_role?: string | null;
  wage: number;
  status: string;
  paid_amount: number;
  balance: number;
  notes?: string | null;
};

type PaymentItem = {
  id: number;
  amount: number;
  payment_date: string;
  event_id?: number | null;
  event_name?: string | null;
  payment_mode?: string | null;
  reference_no?: string | null;
  notes?: string | null;
};

type KitchenDutyItem = {
  id: number;
  duty_date: string;
  shift: string;
  duty_status: string;
  duty_units: number;
  daily_rate: number;
  duty_wage: number;
  bonus: number;
  deduction: number;
  total_wage: number;
  note?: string | null;
};

type MyWorkData = {
  staff_type: "event" | "kitchen";
  profile: {
    id: number;
    name: string;
    mobile?: string | null;
    username?: string | null;
    role_id?: number | null;
    role_name?: string | null;
    standard_wage?: number | null;
    salary?: number | null;
    daily_wage?: number | null;
    address?: string | null;
    kitchen_role?: string | null;
    wage_type?: string | null;
    wage_rate?: number | null;
    status?: string | null;
  };
  metrics: {
    total_earnings: number;
    total_paid: number;
    pending_balance: number;
    events_count?: number;
    duties_count?: number;
  };
  events?: WorkedEventItem[];
  duties?: KitchenDutyItem[];
  payments?: PaymentItem[];
};

function formatMoney(amount: number | string | null | undefined): string {
  return Number(amount ?? 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  const parsed = new Date(`${dateStr.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function MyWorkPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();

  const [data, setData] = useState<MyWorkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"work" | "payments">("work");
  const [search, setSearch] = useState("");

  // Password Modal
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchWithAuth(`${API_URL}/staff/my-work`, {
        cache: "no-store",
      });
      if (!res.ok) {
        if (res.status === 401) {
          logout();
          return;
        }
        const err = await res.json().catch(() => null);
        throw new Error(err?.detail || "Failed to load staff portal data.");
      }
      const json: MyWorkData = await res.json();
      setData(json);
    } catch (err: any) {
      setError(err.message || "Failed to load portal details.");
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (!authLoading && user) {
      loadData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user?.id, user?.role]);

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    const np = newPassword.trim();
    if (!np || np.length < 4) {
      setPasswordError("New password must be at least 4 characters.");
      return;
    }
    if (np !== confirmPassword.trim()) {
      setPasswordError("New passwords do not match.");
      return;
    }

    try {
      setPasswordSubmitting(true);
      let res: Response;
      try {
        res = await fetchWithAuth(`${API_URL}/staff/my-work/password`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            old_password: oldPassword.trim() || undefined,
            new_password: np,
          }),
        });
      } catch {
        // Fallback directly to backend port 8000 if proxy has network hiccups
        res = await fetchWithAuth("http://127.0.0.1:8000/staff/my-work/password", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            old_password: oldPassword.trim() || undefined,
            new_password: np,
          }),
        });
      }

      if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error(err?.detail || "Failed to update password.");
      }

      setPasswordSuccess("Password updated successfully!");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        setPasswordModalOpen(false);
        setPasswordSuccess(null);
      }, 1800);
    } catch (err: any) {
      setPasswordError(err.message || "Failed to update password.");
    } finally {
      setPasswordSubmitting(false);
    }
  };

  if (authLoading || (loading && !data)) {
    return (
      <main className="dashboard">
        <AppSidebar activeRoute="/my-work" />
        <div className="main-content" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "80vh" }}>
          <div style={{ textAlign: "center", color: "#6b5b7e" }}>
            <div style={{ fontSize: "28px", marginBottom: "8px" }}>⏳</div>
            <p style={{ fontWeight: 600 }}>Loading your work details...</p>
          </div>
        </div>
      </main>
    );
  }

  if (error && !data) {
    return (
      <main className="dashboard">
        <AppSidebar activeRoute="/my-work" />
        <div className="main-content page-content" style={{ padding: "32px 16px" }}>
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "12px", padding: "24px", color: "#991b1b", maxWidth: "600px", margin: "0 auto" }}>
            <h3 style={{ margin: "0 0 8px 0" }}>Unable to Load Work Log</h3>
            <p style={{ margin: "0 0 16px 0", fontSize: "14px" }}>{error}</p>
            <button
              type="button"
              onClick={loadData}
              style={{
                background: "#7c3aed",
                color: "#fff",
                border: "none",
                padding: "8px 16px",
                borderRadius: "8px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try Again
            </button>
          </div>
        </div>
      </main>
    );
  }

  const isKitchen = data?.staff_type === "kitchen";
  const profile = data?.profile;
  const metrics = data?.metrics || {
    total_earnings: 0,
    total_paid: 0,
    pending_balance: 0,
    events_count: 0,
    duties_count: 0,
  };

  const eventsList = (data?.events || []).filter((e) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      e.event_name.toLowerCase().includes(q) ||
      (e.venue || "").toLowerCase().includes(q) ||
      e.customer_name.toLowerCase().includes(q) ||
      (e.assigned_role || "").toLowerCase().includes(q) ||
      (e.notes || "").toLowerCase().includes(q)
    );
  });

  const dutiesList = (data?.duties || []).filter((d) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      d.shift.toLowerCase().includes(q) ||
      d.duty_status.toLowerCase().includes(q) ||
      (d.note || "").toLowerCase().includes(q)
    );
  });

  const paymentsList = (data?.payments || []).filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (p.event_name || "").toLowerCase().includes(q) ||
      (p.payment_mode || "").toLowerCase().includes(q) ||
      (p.reference_no || "").toLowerCase().includes(q) ||
      (p.notes || "").toLowerCase().includes(q)
    );
  });

  return (
    <main className="dashboard">
      <AppSidebar activeRoute="/my-work" />

      <div className="main-content">
        {/* TOP BAR */}
        <header
          className="topbar"
          style={{
            minHeight: "72px",
            height: "auto",
            padding: "12px 20px",
            background: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
            <MobileMenuButton />
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: "#24103f" }}>
                  {profile?.name}
                </h1>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 700,
                    background: isKitchen ? "#fef3c7" : "#ede9fe",
                    color: isKitchen ? "#b45309" : "#6d28d9",
                    padding: "3px 8px",
                    borderRadius: "12px",
                    textTransform: "uppercase",
                  }}
                >
                  {isKitchen ? (profile?.kitchen_role || "Kitchen Team") : (profile?.role_name || "Event Staff")}
                </span>
              </div>
              <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "#6b7280" }}>
                Personal Staff Portal • {isKitchen ? "Kitchen Shifts & Wages" : "Event Duties & Allocations"}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <button
              type="button"
              onClick={() => {
                setPasswordError(null);
                setPasswordSuccess(null);
                setPasswordModalOpen(true);
              }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                background: "#f3f0fa",
                border: "1px solid #dcd2ea",
                color: "#4c1d95",
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
            >
              <span>🔑</span> Change Password
            </button>

            <button
              type="button"
              onClick={logout}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                background: "#fee2e2",
                border: "1px solid #fecaca",
                color: "#b91c1c",
                borderRadius: "8px",
                padding: "8px 12px",
                fontSize: "12px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <span>🚪</span> Logout
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <div className="page-content" style={{ padding: "20px 16px 40px" }}>
          {/* PROFILE SUMMARY HERO BANNER */}
          <div
            style={{
              background: "linear-gradient(135deg, #2b0b4a 0%, #170529 100%)",
              borderRadius: "16px",
              padding: "20px 24px",
              color: "#ffffff",
              marginBottom: "22px",
              boxShadow: "0 8px 24px rgba(23, 5, 41, 0.25)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "14px",
                  background: isKitchen
                    ? "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)"
                    : "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  fontWeight: 800,
                  boxShadow: "0 4px 14px rgba(0, 0, 0, 0.3)",
                }}
              >
                {isKitchen ? "🍳" : (profile?.name ? profile.name.charAt(0).toUpperCase() : "👤")}
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: "19px", fontWeight: 800 }}>{profile?.name}</h2>
                <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "4px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "12px", color: "#d8cbe8" }}>
                    📱 Mobile: <strong>{profile?.mobile || "Not set"}</strong>
                  </span>
                  <span style={{ fontSize: "12px", color: "#d8cbe8" }}>
                    👤 Username: <strong>{profile?.username || profile?.mobile || "-"}</strong>
                  </span>
                  {isKitchen ? (
                    <span style={{ fontSize: "12px", color: "#fed7aa" }}>
                      💰 Rate: <strong>₹{formatMoney(profile?.wage_rate)} / {profile?.wage_type || "day"}</strong>
                    </span>
                  ) : (
                    <span style={{ fontSize: "12px", color: "#c4b5fd" }}>
                      💰 Standard Wage: <strong>₹{formatMoney(profile?.standard_wage || profile?.daily_wage)} / event</strong>
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ textAlign: "right", minWidth: "140px" }}>
              <div style={{ fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", color: "#c4b5fd" }}>
                Current Status
              </div>
              <div
                style={{
                  display: "inline-block",
                  marginTop: "4px",
                  background: (metrics.pending_balance <= 0) ? "rgba(16, 185, 129, 0.2)" : "rgba(245, 158, 11, 0.2)",
                  color: (metrics.pending_balance <= 0) ? "#34d399" : "#fbbf24",
                  border: (metrics.pending_balance <= 0) ? "1px solid rgba(16, 185, 129, 0.4)" : "1px solid rgba(245, 158, 11, 0.4)",
                  padding: "4px 10px",
                  borderRadius: "20px",
                  fontSize: "12px",
                  fontWeight: 700,
                }}
              >
                {metrics.pending_balance <= 0 ? "✓ Wages Fully Settled" : `₹${formatMoney(metrics.pending_balance)} Pending`}
              </div>
            </div>
          </div>

          {/* 4 KPI METRIC CARDS */}
          <div
            className="summary-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "16px",
              marginBottom: "24px",
            }}
          >
            {/* CARD 1: TOTAL EARNINGS */}
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "18px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                TOTAL EARNINGS (WORKED)
              </div>
              <div style={{ fontSize: "26px", fontWeight: 800, color: "#1e1b4b", marginTop: "8px" }}>
                ₹{formatMoney(metrics.total_earnings)}
              </div>
              <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "4px" }}>
                {isKitchen
                  ? `Earned across ${metrics.duties_count || 0} kitchen shifts`
                  : `Earned across ${metrics.events_count || 0} event allocations`}
              </div>
            </div>

            {/* CARD 2: TOTAL WAGES DISBURSED */}
            <div
              style={{
                background: "#f0fdf4",
                border: "1px solid #bbf7d0",
                borderRadius: "14px",
                padding: "18px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#166534", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                TOTAL WAGES RECEIVED
              </div>
              <div style={{ fontSize: "26px", fontWeight: 800, color: "#15803d", marginTop: "8px" }}>
                ₹{formatMoney(metrics.total_paid)}
              </div>
              <div style={{ fontSize: "11.5px", color: "#166534", marginTop: "4px" }}>
                {(data?.payments?.length || 0)} payout records logged
              </div>
            </div>

            {/* CARD 3: PENDING WAGE BALANCE */}
            <div
              style={{
                background: metrics.pending_balance > 0 ? "#fffbeb" : "#ffffff",
                border: metrics.pending_balance > 0 ? "1px solid #fde68a" : "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "18px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: 700, color: metrics.pending_balance > 0 ? "#92400e" : "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                PENDING WAGE BALANCE
              </div>
              <div
                style={{
                  fontSize: "26px",
                  fontWeight: 800,
                  color: metrics.pending_balance > 0 ? "#b45309" : "#1e1b4b",
                  marginTop: "8px",
                }}
              >
                ₹{formatMoney(metrics.pending_balance)}
              </div>
              <div style={{ fontSize: "11.5px", color: metrics.pending_balance > 0 ? "#92400e" : "#16a34a", marginTop: "4px" }}>
                {metrics.pending_balance > 0 ? "Pending disbursement" : "✓ All wages settled"}
              </div>
            </div>

            {/* CARD 4: WORK COUNT */}
            <div
              style={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "18px",
                boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              }}
            >
              <div style={{ fontSize: "11px", fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                {isKitchen ? "KITCHEN SHIFTS" : "ASSIGNED EVENTS"}
              </div>
              <div style={{ fontSize: "26px", fontWeight: 800, color: "#4338ca", marginTop: "8px" }}>
                {isKitchen ? (metrics.duties_count || 0) : (metrics.events_count || 0)}
              </div>
              <div style={{ fontSize: "11.5px", color: "#64748b", marginTop: "4px" }}>
                {isKitchen ? "Logged shift duties" : "Assigned event projects"}
              </div>
            </div>
          </div>

          {/* TABS HEADER & SEARCH */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "14px",
              border: "1px solid #e2e8f0",
              boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                padding: "12px 18px",
                borderBottom: "1px solid #edf2f7",
                background: "#faf9fc",
                gap: "12px",
              }}
            >
              {/* TABS */}
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  onClick={() => setActiveTab("work")}
                  style={{
                    background: activeTab === "work" ? "#7c3aed" : "#ffffff",
                    color: activeTab === "work" ? "#ffffff" : "#4b5563",
                    border: activeTab === "work" ? "1px solid #7c3aed" : "1px solid #d1d5db",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <span>{isKitchen ? "🍳 Kitchen Shifts" : "🎪 Where I Worked & Event List"}</span>
                  <span
                    style={{
                      background: activeTab === "work" ? "rgba(255,255,255,0.25)" : "#e5e7eb",
                      color: activeTab === "work" ? "#ffffff" : "#374151",
                      padding: "1px 6px",
                      borderRadius: "10px",
                      fontSize: "11px",
                    }}
                  >
                    {isKitchen ? dutiesList.length : eventsList.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("payments")}
                  style={{
                    background: activeTab === "payments" ? "#7c3aed" : "#ffffff",
                    color: activeTab === "payments" ? "#ffffff" : "#4b5563",
                    border: activeTab === "payments" ? "1px solid #7c3aed" : "1px solid #d1d5db",
                    padding: "8px 16px",
                    borderRadius: "8px",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    transition: "all 0.15s ease",
                  }}
                >
                  <span>💵 Wage Payouts History</span>
                  <span
                    style={{
                      background: activeTab === "payments" ? "rgba(255,255,255,0.25)" : "#e5e7eb",
                      color: activeTab === "payments" ? "#ffffff" : "#374151",
                      padding: "1px 6px",
                      borderRadius: "10px",
                      fontSize: "11px",
                    }}
                  >
                    {paymentsList.length}
                  </span>
                </button>
              </div>

              {/* SEARCH BOX */}
              <div style={{ position: "relative", minWidth: "220px" }}>
                <input
                  type="text"
                  placeholder="Search duties, notes, venue..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "7px 12px 7px 30px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    fontSize: "12.5px",
                    background: "#ffffff",
                    color: "#1f2937",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    left: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    fontSize: "13px",
                    color: "#9ca3af",
                    pointerEvents: "none",
                  }}
                >
                  🔍
                </span>
              </div>
            </div>

            {/* TAB CONTENT: EVENT STAFF WORK LIST */}
            {activeTab === "work" && !isKitchen && (
              <div style={{ overflowX: "auto" }}>
                {eventsList.length === 0 ? (
                  <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
                    <div style={{ fontSize: "32px", marginBottom: "8px" }}>📅</div>
                    <p style={{ margin: 0, fontWeight: 600 }}>No event allocations found.</p>
                    <p style={{ margin: "4px 0 0 0", fontSize: "12px" }}>
                      Any events or catering duties assigned to you by management will appear here.
                    </p>
                  </div>
                ) : (
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: "11.5px", textTransform: "uppercase" }}>
                        <th style={{ padding: "12px 16px" }}>Event # / Date</th>
                        <th style={{ padding: "12px 16px" }}>Event Type & Venue</th>
                        <th style={{ padding: "12px 16px" }}>Customer</th>
                        <th style={{ padding: "12px 16px" }}>Assigned Duty / Role</th>
                        <th style={{ padding: "12px 16px", textAlign: "right" }}>Event Wage Due</th>
                        <th style={{ padding: "12px 16px", textAlign: "right" }}>Wage Paid</th>
                        <th style={{ padding: "12px 16px", textAlign: "right" }}>Wage Balance</th>
                        <th style={{ padding: "12px 16px", textAlign: "center" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {eventsList.map((ev) => {
                        const isSettled = ev.balance <= 0;
                        return (
                          <tr
                            key={ev.id}
                            style={{
                              borderBottom: "1px solid #f1f5f9",
                              transition: "background 0.15s ease",
                            }}
                          >
                            <td style={{ padding: "14px 16px" }}>
                              <strong style={{ color: "#1e1b4b", display: "block" }}>
                                {ev.event_name || `Event #${ev.event_id}`}
                              </strong>
                              <span style={{ fontSize: "11px", color: "#64748b", display: "inline-flex", alignItems: "center", gap: "4px", marginTop: "2px" }}>
                                📅 {formatDate(ev.event_date)}
                              </span>
                            </td>

                            <td style={{ padding: "14px 16px" }}>
                              <div style={{ fontWeight: 600, color: "#334155" }}>
                                {ev.event_type || "Catering Event"}
                              </div>
                              <div style={{ fontSize: "11.5px", color: "#64748b", display: "flex", alignItems: "center", gap: "4px", marginTop: "2px" }}>
                                📍 {ev.venue || "Venue not specified"}
                              </div>
                            </td>

                            <td style={{ padding: "14px 16px" }}>
                              <div style={{ fontWeight: 600, color: "#334155" }}>{ev.customer_name}</div>
                              {ev.customer_mobile && ev.customer_mobile !== "-" && (
                                <div style={{ fontSize: "11px", color: "#64748b" }}>📞 {ev.customer_mobile}</div>
                              )}
                            </td>

                            <td style={{ padding: "14px 16px" }}>
                              <span
                                style={{
                                  display: "inline-block",
                                  background: "#ede9fe",
                                  color: "#6d28d9",
                                  padding: "3px 8px",
                                  borderRadius: "6px",
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  textTransform: "uppercase",
                                }}
                              >
                                {ev.assigned_role || "Staff"}
                              </span>
                              {ev.notes && (
                                <div
                                  style={{
                                    marginTop: "6px",
                                    fontSize: "11.5px",
                                    background: "#fbf8fe",
                                    border: "1px dashed #d8cce8",
                                    borderRadius: "6px",
                                    padding: "4px 8px",
                                    color: "#4c1d95",
                                    maxWidth: "280px",
                                  }}
                                  title="Duty Remarks / Work Note"
                                >
                                  📝 <strong>Note:</strong> {ev.notes}
                                </div>
                              )}
                            </td>

                            <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 700, color: "#1e1b4b" }}>
                              ₹{formatMoney(ev.wage)}
                            </td>

                            <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 700, color: "#16a34a" }}>
                              ₹{formatMoney(ev.paid_amount)}
                            </td>

                            <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 700, color: isSettled ? "#16a34a" : "#dc2626" }}>
                              ₹{formatMoney(ev.balance)}
                            </td>

                            <td style={{ padding: "14px 16px", textAlign: "center" }}>
                              <span
                                style={{
                                  display: "inline-block",
                                  padding: "3px 8px",
                                  borderRadius: "12px",
                                  fontSize: "11px",
                                  fontWeight: 700,
                                  background: isSettled ? "#dcfce7" : "#fee2e2",
                                  color: isSettled ? "#15803d" : "#b91c1c",
                                }}
                              >
                                {isSettled ? "Settled" : "Unsettled"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* TAB CONTENT: KITCHEN STAFF SHIFTS LIST */}
            {activeTab === "work" && isKitchen && (
              <div style={{ overflowX: "auto" }}>
                {dutiesList.length === 0 ? (
                  <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
                    <div style={{ fontSize: "32px", marginBottom: "8px" }}>🍳</div>
                    <p style={{ margin: 0, fontWeight: 600 }}>No kitchen duty shifts logged yet.</p>
                    <p style={{ margin: "4px 0 0 0", fontSize: "12px" }}>
                      Your kitchen attendances and shifts will be displayed here.
                    </p>
                  </div>
                ) : (
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: "11.5px", textTransform: "uppercase" }}>
                        <th style={{ padding: "12px 16px" }}>Shift Date</th>
                        <th style={{ padding: "12px 16px" }}>Shift Type</th>
                        <th style={{ padding: "12px 16px" }}>Status</th>
                        <th style={{ padding: "12px 16px", textAlign: "right" }}>Daily Rate</th>
                        <th style={{ padding: "12px 16px", textAlign: "right" }}>Shift Wage</th>
                        <th style={{ padding: "12px 16px", textAlign: "right" }}>Bonus / Deduction</th>
                        <th style={{ padding: "12px 16px", textAlign: "right" }}>Total Wage</th>
                        <th style={{ padding: "12px 16px" }}>Remarks / Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dutiesList.map((dt) => (
                        <tr key={dt.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 16px", fontWeight: 700, color: "#1e1b4b" }}>
                            📅 {formatDate(dt.duty_date)}
                          </td>
                          <td style={{ padding: "14px 16px" }}>
                            <span
                              style={{
                                display: "inline-block",
                                background: "#fef3c7",
                                color: "#b45309",
                                padding: "3px 8px",
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: 700,
                              }}
                            >
                              {dt.shift || "Full Day"}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px" }}>
                            <span
                              style={{
                                display: "inline-block",
                                padding: "3px 8px",
                                borderRadius: "12px",
                                fontSize: "11px",
                                fontWeight: 700,
                                background: dt.duty_status === "present" ? "#dcfce7" : dt.duty_status === "half" ? "#fef3c7" : "#fee2e2",
                                color: dt.duty_status === "present" ? "#15803d" : dt.duty_status === "half" ? "#b45309" : "#b91c1c",
                                textTransform: "capitalize",
                              }}
                            >
                              {dt.duty_status}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", color: "#64748b" }}>
                            ₹{formatMoney(dt.daily_rate)}
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 600, color: "#334155" }}>
                            ₹{formatMoney(dt.duty_wage)}
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", color: dt.bonus > 0 ? "#16a34a" : dt.deduction > 0 ? "#dc2626" : "#64748b" }}>
                            {dt.bonus > 0 && `+₹${formatMoney(dt.bonus)}`}
                            {dt.deduction > 0 && `-₹${formatMoney(dt.deduction)}`}
                            {dt.bonus === 0 && dt.deduction === 0 && "-"}
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 800, color: "#1e1b4b" }}>
                            ₹{formatMoney(dt.total_wage)}
                          </td>
                          <td style={{ padding: "14px 16px" }}>
                            {dt.note ? (
                              <div style={{ fontSize: "11.5px", color: "#4b5563" }}>
                                📝 {dt.note}
                              </div>
                            ) : (
                              <span style={{ color: "#9ca3af", fontSize: "11px" }}>-</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* TAB CONTENT: PAYMENTS HISTORY */}
            {activeTab === "payments" && (
              <div style={{ overflowX: "auto" }}>
                {paymentsList.length === 0 ? (
                  <div style={{ padding: "40px", textAlign: "center", color: "#6b7280" }}>
                    <div style={{ fontSize: "32px", marginBottom: "8px" }}>💵</div>
                    <p style={{ margin: 0, fontWeight: 600 }}>No wage payout records logged yet.</p>
                    <p style={{ margin: "4px 0 0 0", fontSize: "12px" }}>
                      When management records a wage payout or cash advance for you, it will be listed here.
                    </p>
                  </div>
                ) : (
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "13px" }}>
                    <thead>
                      <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: "11.5px", textTransform: "uppercase" }}>
                        <th style={{ padding: "12px 16px" }}>Payment Date</th>
                        <th style={{ padding: "12px 16px", textAlign: "right" }}>Amount Received</th>
                        <th style={{ padding: "12px 16px" }}>Associated Event / Reference</th>
                        <th style={{ padding: "12px 16px" }}>Payment Mode</th>
                        <th style={{ padding: "12px 16px" }}>Remarks / Notes</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paymentsList.map((p) => (
                        <tr key={p.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                          <td style={{ padding: "14px 16px", fontWeight: 700, color: "#1e1b4b" }}>
                            📅 {formatDate(p.payment_date)}
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 800, color: "#16a34a", fontSize: "14px" }}>
                            ₹{formatMoney(p.amount)}
                          </td>
                          <td style={{ padding: "14px 16px" }}>
                            {p.event_name ? (
                              <span style={{ fontWeight: 600, color: "#4c1d95" }}>
                                🎪 {p.event_name}
                              </span>
                            ) : p.reference_no ? (
                              <span style={{ color: "#475569" }}>Ref: {p.reference_no}</span>
                            ) : (
                              <span style={{ color: "#9ca3af" }}>General Wage Settlement</span>
                            )}
                          </td>
                          <td style={{ padding: "14px 16px" }}>
                            <span
                              style={{
                                display: "inline-block",
                                background: "#f1f5f9",
                                color: "#475569",
                                padding: "3px 8px",
                                borderRadius: "6px",
                                fontSize: "11px",
                                fontWeight: 600,
                                textTransform: "capitalize",
                              }}
                            >
                              {p.payment_mode || "Cash"}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px", color: "#4b5563" }}>
                            {p.notes || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CHANGE PASSWORD MODAL */}
      {passwordModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(18, 4, 34, 0.65)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10000,
            padding: "16px",
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPasswordModalOpen(false);
          }}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              maxWidth: "400px",
              width: "100%",
              padding: "24px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "20px" }}>🔑</span>
                <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 800, color: "#1e1b4b" }}>
                  Change Your Password
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPasswordModalOpen(false)}
                style={{
                  background: "#f1f5f9",
                  border: "none",
                  borderRadius: "50%",
                  width: "28px",
                  height: "28px",
                  cursor: "pointer",
                  fontSize: "14px",
                  color: "#64748b",
                }}
              >
                ✕
              </button>
            </div>

            <p style={{ margin: "0 0 16px 0", fontSize: "12.5px", color: "#64748b", lineHeight: 1.5 }}>
              Enter your current password and your new password. Keep your login secure.
            </p>

            {passwordError && (
              <div
                style={{
                  background: "#fee2e2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  marginBottom: "14px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                }}
              >
                ⚠️ {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div
                style={{
                  background: "#dcfce7",
                  border: "1px solid #bbf7d0",
                  color: "#15803d",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  marginBottom: "14px",
                  fontSize: "12.5px",
                  fontWeight: 600,
                }}
              >
                ✓ {passwordSuccess}
              </div>
            )}

            <form onSubmit={handleChangePassword}>
              <div style={{ marginBottom: "14px" }}>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "5px" }}>
                  Current Password (Optional if first time)
                </label>
                <input
                  type="password"
                  placeholder="Enter current password (if known)"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    fontSize: "13px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ marginBottom: "14px" }}>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "5px" }}>
                  New Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="At least 4 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    fontSize: "13px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "5px" }}>
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  required
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    fontSize: "13px",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  style={{
                    background: "#f1f5f9",
                    border: "1px solid #d1d5db",
                    color: "#374151",
                    borderRadius: "8px",
                    padding: "9px 14px",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordSubmitting}
                  style={{
                    background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
                    border: "none",
                    color: "#ffffff",
                    borderRadius: "8px",
                    padding: "9px 18px",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: passwordSubmitting ? "not-allowed" : "pointer",
                    boxShadow: "0 4px 12px rgba(124, 58, 237, 0.3)",
                  }}
                >
                  {passwordSubmitting ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

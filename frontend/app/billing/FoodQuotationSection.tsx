"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { toPng, toBlob } from "html-to-image";

const API_URL = typeof window !== "undefined" ? "/api/py" : "http://127.0.0.1:8000";

export interface QuotationItem {
  id: string;
  name: string;
  quantity: string;
  price: string;
}

export interface QuotationCategory {
  id: string;
  category: string;
  layout?: "single" | "two-column";
  items: QuotationItem[];
}

export type BillThemeId = "purple" | "maroon" | "navy" | "emerald" | "crimson" | "onyx" | "ivory";

export interface BillTheme {
  id: BillThemeId;
  name: string;
  badge: string;
  cardBg: string;
  cardBorder: string;
  innerBorder: string;
  primary: string;
  primaryText: string;
  accent: string;
  detailsBg: string;
  detailsBorder: string;
  tableBg: string;
  tableBorder: string;
  totalBg: string;
  totalTextColor: string;
  rateBadgeColor: string;
  dividerColor: string;
}

export const BILL_THEMES: Record<BillThemeId, BillTheme> = {
  purple: {
    id: "purple",
    name: "Royal Purple (Standard)",
    badge: "💜",
    cardBg: "#FFFFFF",
    cardBorder: "#7C3AED",
    innerBorder: "#C084FC",
    primary: "#6D28D9",
    primaryText: "#FFFFFF",
    accent: "#7C3AED",
    detailsBg: "#FAF7FD",
    detailsBorder: "#D4C2EC",
    tableBg: "#FFFFFF",
    tableBorder: "#6D28D9",
    totalBg: "#6D28D9",
    totalTextColor: "#FFFFFF",
    rateBadgeColor: "#EDE9FE",
    dividerColor: "#EBE4F5",
  },
  maroon: {
    id: "maroon",
    name: "Royal Maroon & Gold",
    badge: "🍷",
    cardBg: "#FFFDF9", // Clean Pearl Ivory (NOT dull yellow)
    cardBorder: "#8A6B2D",
    innerBorder: "#C5A059",
    primary: "#6B1724",
    primaryText: "#FFFFFF",
    accent: "#C5A059",
    detailsBg: "#FAF4EC",
    detailsBorder: "#D5BA7F",
    tableBg: "#FFFDF9",
    tableBorder: "#6B1724",
    totalBg: "#6B1724",
    totalTextColor: "#FDE68A",
    rateBadgeColor: "#FDE68A",
    dividerColor: "#F0E4D2",
  },
  navy: {
    id: "navy",
    name: "Royal Navy & Gold",
    badge: "⚓",
    cardBg: "#FFFFFF",
    cardBorder: "#85692B",
    innerBorder: "#D4AF37",
    primary: "#0F2646",
    primaryText: "#FFFFFF",
    accent: "#D4AF37",
    detailsBg: "#F1F5F9",
    detailsBorder: "#94A3B8",
    tableBg: "#FFFFFF",
    tableBorder: "#0F2646",
    totalBg: "#0F2646",
    totalTextColor: "#FDE68A",
    rateBadgeColor: "#FDE68A",
    dividerColor: "#E2E8F0",
  },
  emerald: {
    id: "emerald",
    name: "Imperial Emerald & Gold",
    badge: "🌿",
    cardBg: "#FCFDFB",
    cardBorder: "#78652D",
    innerBorder: "#CCA665",
    primary: "#0F3F2E",
    primaryText: "#FFFFFF",
    accent: "#CCA665",
    detailsBg: "#F0FDF4",
    detailsBorder: "#86EFAC",
    tableBg: "#FCFDFB",
    tableBorder: "#0F3F2E",
    totalBg: "#0F3F2E",
    totalTextColor: "#FEF08A",
    rateBadgeColor: "#FEF08A",
    dividerColor: "#E5E7EB",
  },
  crimson: {
    id: "crimson",
    name: "Clean Crimson & Amber",
    badge: "📄",
    cardBg: "#FFFFFF",
    cardBorder: "#9F1239",
    innerBorder: "#D97706",
    primary: "#881337",
    primaryText: "#FFFFFF",
    accent: "#D97706",
    detailsBg: "#FFF1F2",
    detailsBorder: "#FECDD3",
    tableBg: "#FFFFFF",
    tableBorder: "#881337",
    totalBg: "#881337",
    totalTextColor: "#FDE68A",
    rateBadgeColor: "#FDE68A",
    dividerColor: "#FEE2E2",
  },
  onyx: {
    id: "onyx",
    name: "Onyx Black & Gold",
    badge: "✨",
    cardBg: "#FFFFFF",
    cardBorder: "#71717A",
    innerBorder: "#CA8A04",
    primary: "#18181B",
    primaryText: "#FFFFFF",
    accent: "#CA8A04",
    detailsBg: "#F4F4F5",
    detailsBorder: "#D4D4D8",
    tableBg: "#FFFFFF",
    tableBorder: "#18181B",
    totalBg: "#18181B",
    totalTextColor: "#FDE68A",
    rateBadgeColor: "#FDE68A",
    dividerColor: "#E4E4E7",
  },
  ivory: {
    id: "ivory",
    name: "Vintage Ivory Parchment",
    badge: "📜",
    cardBg: "#FAF7EE",
    cardBorder: "#8A6B2D",
    innerBorder: "#C5A059",
    primary: "#5A121B",
    primaryText: "#FFFFFF",
    accent: "#C5A059",
    detailsBg: "#F5F0E4",
    detailsBorder: "#CCA665",
    tableBg: "#FAF7EE",
    tableBorder: "#5A121B",
    totalBg: "#5A121B",
    totalTextColor: "#F7E7B4",
    rateBadgeColor: "#F7E7B4",
    dividerColor: "#EBDCC5",
  },
};

export interface FoodQuotation {
  id?: number;
  quotation_no: string;
  date: string;
  client_name: string;
  venue: string;
  event_name: string;
  guest_count: number;
  phone: string;
  client_phone?: string;
  event_date?: string;
  meal_time?: string;
  rate_per_plate?: number | string | null;
  advance_amount?: number | string | null;
  balance_amount?: number | string | null;
  show_prices?: boolean;
  color_theme?: BillThemeId;
  location_tag: string;
  coverage_tag: string;
  terms: string;
  total_amount: number | string | null;
  categories: QuotationCategory[];
  event_id?: number | null;
  created_at?: string;
  updated_at?: string;
}

// Default initial sample matching user's exact uploaded image
export const DEFAULT_SHADI_MAHAL_SAMPLE: FoodQuotation = {
  quotation_no: "FC-QT-2026-001",
  date: "14 - Nov - 2026",
  client_name: "Shadi Mahal",
  client_phone: "+91 98460 12345",
  venue: "Shadi Mahal Convention Center",
  event_name: "Wedding Reception",
  guest_count: 1500,
  event_date: "14 - Nov - 2026",
  meal_time: "Lunch (12:30 PM)",
  rate_per_plate: 400,
  show_prices: false,
  color_theme: "purple",
  phone: "+91 8592991909",
  location_tag: "BASED IN ATHAVANAD - KATTILANGADI",
  coverage_tag: "TRAVEL ALL OVER THE 🌍",
  terms: "Prices are subject to final guest count.",
  total_amount: "600000",
  categories: [
    {
      id: "cat_1",
      category: "PRE EVENT ( THALEN )",
      layout: "single",
      items: [
        { id: "item_1_1", name: "Ghee rice", quantity: "60 kg", price: "-" },
        { id: "item_1_2", name: "Chicken curry", quantity: "50 kg", price: "-" },
        { id: "item_1_3", name: "Salad", quantity: "-", price: "-" },
        { id: "item_1_4", name: "Pickle", quantity: "-", price: "-" },
      ],
    },
    {
      id: "cat_2",
      category: "WELCOME DRINKS",
      layout: "single",
      items: [
        { id: "item_2_1", name: "Watermelon", quantity: "-", price: "-" },
        { id: "item_2_2", name: "Pineapple", quantity: "-", price: "-" },
        { id: "item_2_3", name: "Mint cooler", quantity: "-", price: "-" },
      ],
    },
    {
      id: "cat_3",
      category: "MAIN COURSE",
      layout: "single",
      items: [
        { id: "item_3_1", name: "Kuttan biriyani", quantity: "100 kg + 50 kg extra meat", price: "-" },
        { id: "item_3_2", name: "Chicken fried pulav", quantity: "100 kg + 40 kg extra meat", price: "-" },
        { id: "item_3_3", name: "Chicken kondattam", quantity: "180 kg", price: "-" },
        { id: "item_3_4", name: "Mixed salad", quantity: "-", price: "-" },
        { id: "item_3_5", name: "Pickle", quantity: "-", price: "-" },
      ],
    },
    {
      id: "cat_4",
      category: "KERALA MEAL",
      layout: "single",
      items: [
        { id: "item_4_1", name: "Plain rice", quantity: "15 kg", price: "-" },
        { id: "item_4_2", name: "Upperi", quantity: "-", price: "-" },
        { id: "item_4_3", name: "Aviyal", quantity: "-", price: "-" },
        { id: "item_4_4", name: "Sambar / Moru curry", quantity: "-", price: "-" },
        { id: "item_4_5", name: "Fish curry", quantity: "-", price: "-" },
        { id: "item_4_6", name: "Fish fry", quantity: "150 pcs", price: "-" },
      ],
    },
    {
      id: "cat_5",
      category: "DESSERTS",
      layout: "single",
      items: [
        { id: "item_5_1", name: "Luqimath", quantity: "-", price: "-" },
        { id: "item_5_2", name: "Popcorn", quantity: "-", price: "-" },
        { id: "item_5_3", name: "Herbal tea", quantity: "-", price: "-" },
      ],
    },
    {
      id: "cat_6",
      category: "SETTING & OTHERS",
      layout: "two-column",
      items: [
        { id: "item_6_1", name: "Welcome counter", quantity: "-", price: "" },
        { id: "item_6_2", name: "Dessert counter", quantity: "-", price: "" },
        { id: "item_6_3", name: "Islamic counter", quantity: "-", price: "" },
        { id: "item_6_4", name: "Clothes", quantity: "-", price: "" },
        { id: "item_6_5", name: "Chair cover", quantity: "-", price: "" },
        { id: "item_6_6", name: "Service boys", quantity: "-", price: "" },
        { id: "item_6_7", name: "Ceramic plate", quantity: "-", price: "" },
        { id: "item_6_8", name: "Glass", quantity: "-", price: "" },
        { id: "item_6_9", name: "Oval plate (thatt)", quantity: "-", price: "" },
        { id: "item_6_10", name: "Salad bowl spoon", quantity: "-", price: "" },
        { id: "item_6_11", name: "Quarter plate spoon", quantity: "-", price: "" },
        { id: "item_6_12", name: "Curry bowl", quantity: "-", price: "" },
        { id: "item_6_13", name: "Bucket", quantity: "-", price: "" },
        { id: "item_6_14", name: "Waste bin", quantity: "-", price: "" },
        { id: "item_6_15", name: "Disposable items", quantity: "-", price: "" },
      ],
    },
  ],
};

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "";
  if (dateStr.includes("-") && dateStr.split("-").length === 3 && dateStr.length > 10) {
    return dateStr;
  }
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, "0");
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const month = monthNames[d.getMonth()];
      const year = d.getFullYear();
      return `${day} - ${month} - ${year}`;
    }
  } catch {
    // fallback
  }
  return dateStr;
}

// Convert "14 - Nov - 2026" back to "YYYY-MM-DD" for HTML date picker
function parseToInputDate(dateStr: string): string {
  if (!dateStr) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) return dateStr.trim();
  const parts = dateStr.split("-").map((p) => p.trim());
  if (parts.length === 3) {
    const day = parts[0].padStart(2, "0");
    const monthNames: Record<string, string> = {
      jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
      jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12"
    };
    const mStr = parts[1].toLowerCase().slice(0, 3);
    const month = monthNames[mStr] || "01";
    const year = parts[2].length === 2 ? `20${parts[2]}` : parts[2];
    if (year.length === 4) {
      return `${year}-${month}-${day}`;
    }
  }
  return "";
}

// Vector Filigree Ornaments
function GoldCorner({
  flipX = false,
  flipY = false,
  accent = "#7C3AED",
  darkAccent = "#6D28D9",
}: {
  flipX?: boolean;
  flipY?: boolean;
  accent?: string;
  darkAccent?: string;
}) {
  const transform = `${flipX ? "scaleX(-1) " : ""}${flipY ? "scaleY(-1)" : ""}`.trim();
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        transform: transform || undefined,
        display: "block",
        flexShrink: 0,
      }}
    >
      <path
        d="M3 45V14C3 7.92487 7.92487 3 14 3H45M7 45V16C7 11.0294 11.0294 7 16 7H45"
        stroke={accent}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="16" cy="16" r="3.5" fill={accent} />
      <path
        d="M16 19.5C16 26 21 31 27.5 31C34 31 39 26 39 19.5"
        stroke={accent}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="27.5" cy="31" r="2" fill={accent} />
      <circle cx="3" cy="45" r="2" fill={darkAccent} />
      <circle cx="45" cy="3" r="2" fill={darkAccent} />
    </svg>
  );
}

function GoldFlourishHeader({
  accent = "#7C3AED",
  primary = "#6D28D9",
}: {
  accent?: string;
  primary?: string;
}) {
  return (
    <svg width="120" height="18" viewBox="0 0 160 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M5 12C30 12 45 4 65 12C72 15 76 15 80 12C84 15 88 15 95 12C115 4 130 12 155 12"
        stroke={accent}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="80" cy="12" r="4" fill={primary} stroke={accent} strokeWidth="1.5" />
      <circle cx="70" cy="12" r="2" fill={accent} />
      <circle cx="90" cy="12" r="2" fill={accent} />
      <circle cx="80" cy="4" r="1.5" fill={accent} />
      <circle cx="80" cy="20" r="1.5" fill={accent} />
    </svg>
  );
}

function GoldFlourishFooter({
  accent = "#7C3AED",
  primary = "#6D28D9",
}: {
  accent?: string;
  primary?: string;
}) {
  return (
    <svg width="140" height="22" viewBox="0 0 180 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M10 14C40 14 55 6 75 14C83 17 87 17 90 14C93 17 97 17 105 14C125 6 140 14 170 14"
        stroke={accent}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <polygon points="90,4 97,14 90,24 83,14" fill={accent} />
      <circle cx="90" cy="14" r="2" fill={primary} />
      <circle cx="60" cy="14" r="2" fill={accent} />
      <circle cx="120" cy="14" r="2" fill={accent} />
    </svg>
  );
}

// Chef Hat Vector Icon for Logo Medallion
function ChefHatIcon() {
  return (
    <svg width="40" height="34" viewBox="0 0 48 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M10 24C6.5 23 4 19.5 4 15.5C4 10.8 7.8 7 12.5 7C13.5 7 14.5 7.2 15.4 7.6C17.2 3.1 21.7 0 27 0C33.2 0 38.4 4.3 39.7 10.1C40.4 10 41.2 10 42 10C45.3 10 48 12.7 48 16C48 19.1 45.6 21.6 42.6 22L40 32H12L10 24Z"
        fill="url(#goldGradient)"
        stroke="#E6CA85"
        strokeWidth="1"
      />
      <rect x="12" y="32" width="28" height="5" rx="1.5" fill="#C5A059" stroke="#E6CA85" strokeWidth="0.8" />
      <line x1="16" y1="34.5" x2="36" y2="34.5" stroke="#1B1617" strokeWidth="1" strokeLinecap="round" />
      <defs>
        <linearGradient id="goldGradient" x1="4" y1="0" x2="48" y2="34" gradientUnits="userSpaceOnUse">
          <stop stopColor="#F7E7B4" />
          <stop offset="0.5" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#AA822A" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function FoodQuotationSection({
  initialEventId,
  autoCreate = false,
}: {
  initialEventId?: number;
  autoCreate?: boolean;
}) {
  const [quotations, setQuotations] = useState<FoodQuotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEventFilter, setSelectedEventFilter] = useState<number | "all">(initialEventId || "all");
  const [activeQuotation, setActiveQuotation] = useState<FoodQuotation | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isLivePreviewOpen, setIsLivePreviewOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportingImage, setExportingImage] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [eventList, setEventList] = useState<any[]>([]);
  const [sessionList, setSessionList] = useState<{ id: number; name: string }[]>([]);
  const [loadingEventMenu, setLoadingEventMenu] = useState(false);
  const [activeThemeId, setActiveThemeId] = useState<BillThemeId>("purple");

  // Draft state for editor
  const [draft, setDraft] = useState<FoodQuotation>(DEFAULT_SHADI_MAHAL_SAMPLE);
  const [inputDate, setInputDate] = useState<string>("2026-11-14");

  const printAreaRef = useRef<HTMLDivElement>(null);
  const latestMenuFetchRef = useRef<number>(0);

  // Show Toast
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  // Sync initialEventId prop
  useEffect(() => {
    if (initialEventId) {
      setSelectedEventFilter(initialEventId);
    }
  }, [initialEventId]);

  // Load Quotations from API & LocalStorage
  const loadQuotations = async () => {
    setLoading(true);
    let loaded: FoodQuotation[] = [];

    try {
      const res = await fetch(`${API_URL}/quotations`);
      if (res.ok) {
        const data = await res.json();
        loaded = data.map((q: any) => {
          let parsedCategories: QuotationCategory[] = [];
          try {
            parsedCategories = typeof q.items_json === "string" ? JSON.parse(q.items_json) : q.items_json;
          } catch {
            parsedCategories = [];
          }
          return {
            id: q.id,
            quotation_no: q.quotation_no || `FC-QT-${q.id}`,
            date: q.date,
            client_name: q.client_name,
            client_phone: q.client_phone || "",
            venue: q.venue || "",
            event_name: q.event_name || "",
            guest_count: q.guest_count || 0,
            event_id: q.event_id,
            event_date: q.event_date || "",
            meal_time: q.meal_time || "",
            rate_per_plate: q.rate_per_plate,
            advance_amount: q.advance_amount,
            balance_amount: q.balance_amount,
            show_prices: q.show_prices ?? false,
            color_theme: (q.color_theme || "purple") as BillThemeId,
            phone: q.phone || "+91 8592991909",
            location_tag: q.location_tag || "BASED IN ATHAHAKKAD - KOTTAMELAD",
            coverage_tag: q.coverage_tag || "TRAVEL ALL OVER TN",
            terms: q.terms || "Prices are subject to final guest count.",
            total_amount: q.total_amount,
            categories: Array.isArray(parsedCategories) && parsedCategories.length > 0 ? parsedCategories : DEFAULT_SHADI_MAHAL_SAMPLE.categories,
            created_at: q.created_at,
            updated_at: q.updated_at,
          };
        });
      }
    } catch (err) {
      console.warn("Backend API not reachable, checking localStorage fallback", err);
    }

    // Check localStorage fallback if empty
    if (loaded.length === 0 && typeof window !== "undefined") {
      try {
        const local = localStorage.getItem("food_court_quotations");
        if (local) {
          loaded = JSON.parse(local);
        }
      } catch (e) {
        console.error("Failed to parse local quotations", e);
      }
    }

    // If still empty, seed default Shadi Mahal sample so user immediately sees what it looks like!
    if (loaded.length === 0) {
      loaded = [DEFAULT_SHADI_MAHAL_SAMPLE];
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("food_court_quotations", JSON.stringify(loaded));
        } catch {}
      }
    }

    setQuotations(loaded);
    setLoading(false);
  };

  // Fetch events & food sessions for quick dropdown selection & menu auto-fill
  useEffect(() => {
    fetch(`${API_URL}/sessions`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setSessionList(data);
      })
      .catch(() => {});

    fetch(`${API_URL}/events`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setEventList(list);
        if (autoCreate && initialEventId && list.length > 0) {
          const found = list.find((e) => e.id === Number(initialEventId));
          if (found) {
            handleOpenNewForEvent(found);
          }
        }
      })
      .catch(() => {});
  }, [autoCreate, initialEventId]);

  useEffect(() => {
    loadQuotations();
  }, []);

  // Filtered list by search query AND event filter
  const filteredQuotations = useMemo(() => {
    let list = quotations;
    if (selectedEventFilter !== "all") {
      list = list.filter((item) => Number(item.event_id) === Number(selectedEventFilter));
    }
    if (!searchQuery.trim()) return list;
    const q = searchQuery.toLowerCase().trim();
    return list.filter(
      (item) =>
        item.client_name.toLowerCase().includes(q) ||
        (item.client_phone || "").toLowerCase().includes(q) ||
        item.venue.toLowerCase().includes(q) ||
        item.quotation_no.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        item.event_name.toLowerCase().includes(q)
    );
  }, [quotations, searchQuery, selectedEventFilter]);

  // Build draft fields from an event record
  const buildEventFields = (ev: any, prev?: FoodQuotation, onlyIfBlank = false) => {
    const clientName = ev.customer?.name || ev.customer_name || ev.client_name || "";
    const clientPhone = ev.customer?.mobile || ev.customer_mobile || "";
    const venue = ev.place || "";
    const eventName = `${ev.event_type || "Event"} (${ev.guest_count || 0} Guests)`;
    const guestCount = Number(ev.guest_count) || 0;
    const displayDate = formatDisplayDate(ev.date);

    return {
      event_id: ev.id,
      client_name: onlyIfBlank && prev?.client_name?.trim() ? prev.client_name : clientName || prev?.client_name || "",
      client_phone: onlyIfBlank && prev?.client_phone?.trim() ? prev.client_phone : clientPhone || prev?.client_phone || "",
      venue: onlyIfBlank && prev?.venue?.trim() ? prev.venue : venue || prev?.venue || "",
      event_name: onlyIfBlank && prev?.event_name?.trim() ? prev.event_name : eventName,
      guest_count: onlyIfBlank && prev?.guest_count ? prev.guest_count : guestCount || prev?.guest_count || 500,
      date: onlyIfBlank && prev?.date?.trim() ? prev.date : displayDate || prev?.date || formatDisplayDate(new Date().toISOString().split("T")[0]),
    };
  };

  // Pull saved menu items for an event and group them by session/category
  const pullEventMenuItems = async (
    evId: number,
    options: { syncHeader?: boolean; eventObj?: any } = {}
  ) => {
    const ev = options.eventObj || eventList.find((e) => e.id === evId);
    latestMenuFetchRef.current = evId;
    setLoadingEventMenu(true);

    try {
      const [menuRes, sessionsData] = await Promise.all([
        fetch(`${API_URL}/events/${evId}/menu-items`),
        sessionList.length > 0
          ? Promise.resolve(sessionList)
          : fetch(`${API_URL}/sessions`)
              .then((r) => (r.ok ? r.json() : []))
              .catch(() => []),
      ]);

      if (Array.isArray(sessionsData) && sessionsData.length > 0 && sessionList.length === 0) {
        setSessionList(sessionsData);
      }

      if (latestMenuFetchRef.current !== evId) return;

      const rawItems = menuRes.ok ? await menuRes.json() : [];
      const items = Array.isArray(rawItems) ? rawItems : [];

      const sessionNameMap = new Map<number, string>();
      const sessionOrder: number[] = [];
      (Array.isArray(sessionsData) ? sessionsData : []).forEach((s: any) => {
        if (s && s.id !== undefined) {
          sessionNameMap.set(Number(s.id), String(s.name || `Section ${s.id}`));
          sessionOrder.push(Number(s.id));
        }
      });

      const grouped = new Map<string, QuotationItem[]>();
      const stamp = Date.now();

      items.forEach((it: any, idx: number) => {
        const sid = it.session_id !== null && it.session_id !== undefined ? Number(it.session_id) : -1;
        const catName = (sessionNameMap.get(sid) || "MENU ITEMS").toUpperCase();
        const rawQty = it.quantity;
        const qtyStr =
          rawQty !== null && rawQty !== undefined && String(rawQty).trim() !== ""
            ? String(rawQty)
            : "-";
        const numericPrice = Number(it.unit_price ?? it.price);
        const priceStr = Number.isFinite(numericPrice) && numericPrice > 0 ? String(numericPrice) : "-";

        const qItem: QuotationItem = {
          id: `item_ev_${evId}_${it.food_item_id ?? it.id ?? idx}_${stamp}_${idx}`,
          name: String(it.name || ""),
          quantity: qtyStr,
          price: priceStr,
        };

        if (!grouped.has(catName)) grouped.set(catName, []);
        grouped.get(catName)!.push(qItem);
      });

      // Order categories according to master session order, then any extra groups
      const orderedNames: string[] = [];
      sessionOrder.forEach((sid) => {
        const name = (sessionNameMap.get(sid) || "").toUpperCase();
        if (name && grouped.has(name) && !orderedNames.includes(name)) {
          orderedNames.push(name);
        }
      });
      grouped.forEach((_, name) => {
        if (!orderedNames.includes(name)) orderedNames.push(name);
      });

      const pulledCategories: QuotationCategory[] = orderedNames.map((catName, idx) => ({
        id: `cat_ev_${evId}_${stamp}_${idx}`,
        category: catName,
        layout: "single",
        items: grouped.get(catName) || [],
      }));

      const menuTotal = items.reduce((sum: number, it: any) => {
        const qty = Number(it.quantity) || 0;
        const unitPrice = Number(it.unit_price ?? it.price) || 0;
        return sum + qty * unitPrice;
      }, 0);

      setDraft((prev) => {
        const headerPatch = ev ? buildEventFields(ev, prev, !options.syncHeader) : { event_id: evId };
        const guestCount =
          Number("guest_count" in headerPatch ? headerPatch.guest_count : prev.guest_count) || 0;
        const eventTotal =
          ev && Number(ev.quote) > 0
            ? Number(ev.quote)
            : ev && Number(ev.food_amt) > 0
              ? Number(ev.food_amt)
              : menuTotal;

        const shouldSyncTotals = Boolean(options.syncHeader) || !prev.id;

        return {
          ...prev,
          ...headerPatch,
          categories: pulledCategories.length > 0 ? pulledCategories : prev.categories,
          total_amount:
            shouldSyncTotals && eventTotal > 0 ? String(eventTotal) : prev.total_amount,
          rate_per_plate:
            shouldSyncTotals && eventTotal > 0 && guestCount > 0
              ? Math.round(eventTotal / guestCount)
              : prev.rate_per_plate,
          advance_amount:
            shouldSyncTotals && ev && Number(ev.paid_amount) > 0
              ? String(ev.paid_amount)
              : prev.advance_amount,
          balance_amount:
            shouldSyncTotals && ev && ev.balance !== undefined && ev.balance !== null && eventTotal > 0
              ? String(ev.balance)
              : prev.balance_amount,
        };
      });

      if (ev?.date && (options.syncHeader || !draft.date?.trim())) {
        setInputDate(parseToInputDate(ev.date) || ev.date);
      }

      if (pulledCategories.length > 0) {
        showToast(`✓ Pulled ${items.length} menu items from Event #${evId}`);
      } else {
        showToast(`Linked to Event #${evId} (no saved menu items found for this event)`);
      }
    } catch (err) {
      console.warn("Failed to pull event menu items", err);
      showToast(`Linked to Event #${evId} (could not fetch menu items)`);
    } finally {
      if (latestMenuFetchRef.current === evId) {
        setLoadingEventMenu(false);
      }
    }
  };

  // Handle open editor for new quotation
  const handleOpenNew = () => {
    if (selectedEventFilter !== "all") {
      const ev = eventList.find((item) => item.id === Number(selectedEventFilter));
      if (ev) {
        handleOpenNewForEvent(ev);
        return;
      }
    }
    const nextNum = quotations.length + 1;
    const initial: FoodQuotation = {
      ...DEFAULT_SHADI_MAHAL_SAMPLE,
      id: undefined,
      quotation_no: `FC-QT-2026-${String(nextNum).padStart(3, "0")}`,
      client_name: "",
      client_phone: "",
      venue: "",
      event_name: "",
      guest_count: 500,
      event_id: selectedEventFilter !== "all" ? Number(selectedEventFilter) : undefined,
      date: formatDisplayDate(new Date().toISOString().split("T")[0]),
    };
    setDraft(initial);
    setInputDate(new Date().toISOString().split("T")[0]);
    setIsEditorOpen(true);
  };

  // Open editor pre-filled for a specific event
  const handleOpenNewForEvent = (ev: any) => {
    const nextNum = quotations.length + 1;
    const fields = buildEventFields(ev);
    const initial: FoodQuotation = {
      ...DEFAULT_SHADI_MAHAL_SAMPLE,
      id: undefined,
      quotation_no: `FC-QT-2026-${String(nextNum).padStart(3, "0")}`,
      ...fields,
    };
    setDraft(initial);
    setInputDate(ev.date ? parseToInputDate(ev.date) : new Date().toISOString().split("T")[0]);
    setIsEditorOpen(true);
    void pullEventMenuItems(ev.id, { syncHeader: true, eventObj: ev });
  };

  // Handle open editor for existing quotation
  const handleOpenEdit = (q: FoodQuotation) => {
    setDraft(JSON.parse(JSON.stringify(q)));
    setActiveThemeId(((q.color_theme || "purple") as BillThemeId) || "purple");
    setInputDate(parseToInputDate(q.date) || new Date().toISOString().split("T")[0]);
    setIsEditorOpen(true);
  };

  // Handle View / Print
  const handleOpenPrintPreview = (q: FoodQuotation) => {
    setActiveQuotation(q);
    setActiveThemeId(((q.color_theme || "purple") as BillThemeId) || "purple");
    setIsLivePreviewOpen(true);
  };

  // 1-Click Theme Switcher handler
  const handleThemeChange = async (themeId: BillThemeId) => {
    setActiveThemeId(themeId);
    if (activeQuotation) {
      const updated: FoodQuotation = { ...activeQuotation, color_theme: themeId };
      setActiveQuotation(updated);
      if (updated.id) {
        try {
          await fetch(`${API_URL}/quotations/${updated.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ color_theme: themeId }),
          });
          setQuotations((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        } catch (e) {
          console.warn("Could not auto-save theme change:", e);
        }
      }
    } else {
      setDraft((prev) => ({ ...prev, color_theme: themeId }));
    }
  };

  // Helper to locate target element for HD export (prefers unconstrained full-export node)
  const getFullExportTarget = (): HTMLElement | null => {
    const fullContainer = document.getElementById("printable-quotation-full-export");
    const fullExportCard = fullContainer?.querySelector(".royal-quotation-card") as HTMLElement | null;
    if (fullExportCard) return fullExportCard;
    const directExportCard = document.getElementById("printable-quotation-bill-export");
    if (directExportCard) return directExportCard;
    return document.getElementById("printable-quotation-bill");
  };

  // Export quotation as high-resolution HD PNG Image (Full Uncropped Content)
  const handleExportAsImage = async (q: FoodQuotation) => {
    const element = getFullExportTarget();
    if (!element) {
      alert("Quotation preview element not found. Please open preview first.");
      return;
    }

    try {
      setExportingImage(true);
      showToast("⏳ Rendering high-resolution HD quotation image...");

      // Wait a moment for web fonts and images to settle
      await new Promise((resolve) => setTimeout(resolve, 150));

      const fullWidth = 790;
      const fullHeight = element.scrollHeight || element.offsetHeight || 1400;
      const currentTheme = BILL_THEMES[activeThemeId] || BILL_THEMES.purple;

      const dataUrl = await toPng(element, {
        cacheBust: true,
        pixelRatio: 2.5,
        width: fullWidth,
        height: fullHeight,
        canvasWidth: Math.round(fullWidth * 2.5),
        canvasHeight: Math.round(fullHeight * 2.5),
        backgroundColor: currentTheme.cardBg,
        style: {
          width: `${fullWidth}px`,
          height: `${fullHeight}px`,
          maxHeight: "none",
          overflow: "visible",
          position: "static",
          transform: "none",
          boxSizing: "border-box",
        },
      });

      const safeQNo = (q.quotation_no || "Quotation").replace(/[^a-zA-Z0-9_-]/g, "_");
      const safeClient = (q.client_name || "Client").replace(/\s+/g, "_");
      const filename = `${safeQNo}_${safeClient}_Quotation.png`;

      const link = document.createElement("a");
      link.download = filename;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast(`✓ Image downloaded: ${filename}`);
    } catch (err: any) {
      console.error("Export image error:", err);
      showToast("⚠️ Could not export image: " + (err?.message || "Render error"));
    } finally {
      setExportingImage(false);
    }
  };

  // Copy quotation image to clipboard (ready to paste directly on WhatsApp)
  const handleCopyImageToClipboard = async (q: FoodQuotation) => {
    const element = getFullExportTarget();
    if (!element) return;
    try {
      setExportingImage(true);
      showToast("⏳ Copying high-res quotation image to clipboard...");
      await new Promise((resolve) => setTimeout(resolve, 150));

      const fullWidth = 790;
      const fullHeight = element.scrollHeight || element.offsetHeight || 1400;
      const currentTheme = BILL_THEMES[activeThemeId] || BILL_THEMES.purple;

      const blob = await toBlob(element, {
        cacheBust: true,
        pixelRatio: 2.2,
        width: fullWidth,
        height: fullHeight,
        canvasWidth: Math.round(fullWidth * 2.2),
        canvasHeight: Math.round(fullHeight * 2.2),
        backgroundColor: currentTheme.cardBg,
        style: {
          width: `${fullWidth}px`,
          height: `${fullHeight}px`,
          maxHeight: "none",
          overflow: "visible",
          position: "static",
          transform: "none",
          boxSizing: "border-box",
        },
      });
      if (blob && navigator.clipboard && (window as any).ClipboardItem) {
        await navigator.clipboard.write([
          new (window as any).ClipboardItem({ "image/png": blob }),
        ]);
        showToast("✓ Quotation image copied to clipboard! (Ready to paste on WhatsApp)");
      } else {
        throw new Error("Clipboard copy not supported");
      }
    } catch (err: any) {
      console.warn("Clipboard copy fallback:", err);
      // Fallback: download image
      handleExportAsImage(q);
    } finally {
      setExportingImage(false);
    }
  };

  // Save Quotation to Event History
  const handleSaveToEventHistory = async (q: FoodQuotation, targetEventId?: number) => {
    if (!q.id) {
      alert("Please save the quotation first before linking to an event.");
      return;
    }
    try {
      setSaving(true);
      showToast("⏳ Saving quotation to Event History...");
      const res = await fetch(`${API_URL}/quotations/${q.id}/save-to-event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event_id: targetEventId !== undefined ? targetEventId : q.event_id,
          update_event_quote: true,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        showToast(`✓ ${data.message || "Quotation saved to Event History!"}`);
        await loadQuotations();
        if (activeQuotation?.id === q.id) {
          setActiveQuotation((prev) => (prev ? { ...prev, event_id: data.event_id } : null));
        }
      } else {
        throw new Error("Failed to save to event history");
      }
    } catch (e: any) {
      alert("Error saving to event history: " + (e?.message || e));
    } finally {
      setSaving(false);
    }
  };

  // Handle Save
  const handleSaveQuotation = async () => {
    if (!draft.client_name.trim()) {
      alert("Please enter the Client Name before saving.");
      return;
    }
    setSaving(true);

    const payload = {
      quotation_no: draft.quotation_no.trim() || undefined,
      date: draft.date.trim() || formatDisplayDate(inputDate),
      client_name: draft.client_name.trim(),
      client_phone: draft.client_phone?.trim() || undefined,
      venue: draft.venue.trim() || undefined,
      event_name: draft.event_name.trim() || undefined,
      guest_count: Number(draft.guest_count) || 0,
      event_id: draft.event_id || undefined,
      event_date: draft.event_date?.trim() || undefined,
      meal_time: draft.meal_time?.trim() || undefined,
      rate_per_plate: draft.rate_per_plate ? Number(draft.rate_per_plate) : null,
      advance_amount: draft.advance_amount ? Number(draft.advance_amount) : null,
      balance_amount: draft.balance_amount ? Number(draft.balance_amount) : null,
      show_prices: draft.show_prices ?? false,
      color_theme: draft.color_theme || activeThemeId || "purple",
      phone: draft.phone.trim() || "+91 8592991909",
      location_tag: draft.location_tag || "BASED IN ATHAHAKKAD - KOTTAMELAD",
      coverage_tag: draft.coverage_tag || "TRAVEL ALL OVER TN",
      terms: draft.terms || "Prices are subject to final guest count.",
      total_amount: draft.total_amount ? Number(draft.total_amount) : null,
      items_json: JSON.stringify(draft.categories),
    };

    let savedItem: FoodQuotation = { ...draft, color_theme: draft.color_theme || activeThemeId || "purple" };

    try {
      const url = draft.id ? `${API_URL}/quotations/${draft.id}` : `${API_URL}/quotations`;
      const method = draft.id ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const savedData = await res.json();
        savedItem = {
          ...draft,
          id: savedData.id,
          quotation_no: savedData.quotation_no,
          date: savedData.date,
          client_phone: savedData.client_phone || draft.client_phone,
          event_id: savedData.event_id,
          created_at: savedData.created_at,
          updated_at: savedData.updated_at,
        };

        // If linked to an event, sync event quote amount
        if (savedData.id && draft.event_id) {
          try {
            await fetch(`${API_URL}/quotations/${savedData.id}/save-to-event`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ event_id: draft.event_id, update_event_quote: true }),
            });
          } catch (e) {
            console.warn("Could not sync event quote", e);
          }
        }

        showToast(draft.id ? "✓ Quotation updated & saved to history!" : "✓ New Quotation created & saved to database!");
      } else {
        throw new Error("API returned status " + res.status);
      }
    } catch (err) {
      console.warn("Saving to local storage fallback due to API error", err);
      if (!savedItem.id) {
        savedItem.id = Date.now();
      }
      showToast("✓ Quotation saved locally!");
    }

    // Sync to local state and localStorage
    const updatedList = draft.id
      ? quotations.map((item) => (item.id === savedItem.id ? savedItem : item))
      : [savedItem, ...quotations];

    setQuotations(updatedList);
    try {
      localStorage.setItem("food_court_quotations", JSON.stringify(updatedList));
    } catch {}

    setSaving(false);
    setIsEditorOpen(false);
    setActiveQuotation(savedItem);
  };

  // Handle Delete
  const handleDeleteQuotation = async (q: FoodQuotation) => {
    if (!confirm(`Are you sure you want to delete quotation "${q.quotation_no}" for ${q.client_name}?`)) {
      return;
    }

    if (q.id) {
      try {
        await fetch(`${API_URL}/quotations/${q.id}`, { method: "DELETE" });
      } catch (e) {
        console.warn("Failed deleting from backend", e);
      }
    }

    const updated = quotations.filter((item) => item !== q && item.id !== q.id);
    setQuotations(updated);
    try {
      localStorage.setItem("food_court_quotations", JSON.stringify(updated));
    } catch {}
    if (activeQuotation?.id === q.id) {
      setActiveQuotation(null);
      setIsLivePreviewOpen(false);
    }
    showToast("Quotation deleted");
  };

  // Handle Duplicate
  const handleDuplicate = (q: FoodQuotation) => {
    const copy: FoodQuotation = JSON.parse(JSON.stringify(q));
    delete copy.id;
    copy.quotation_no = `${q.quotation_no}-COPY`;
    copy.client_name = `${q.client_name} (Copy)`;
    setDraft(copy);
    setInputDate(parseToInputDate(copy.date) || new Date().toISOString().split("T")[0]);
    setIsEditorOpen(true);
  };

  // Import from existing Event (details + saved menu items)
  const handleImportEvent = (eventIdStr: string) => {
    const evId = Number(eventIdStr);
    const ev = eventList.find((e) => e.id === evId);
    if (!ev) return;

    const fields = buildEventFields(ev);
    setDraft((prev) => ({
      ...prev,
      ...fields,
    }));
    if (ev.date) {
      setInputDate(parseToInputDate(ev.date) || ev.date);
    }
    void pullEventMenuItems(evId, { syncHeader: true, eventObj: ev });
  };

  // Add Item to a Category
  const handleAddItem = (catId: string) => {
    setDraft((prev) => {
      const updatedCategories = prev.categories.map((cat) => {
        if (cat.id === catId) {
          const newItem: QuotationItem = {
            id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            name: "New Item",
            quantity: "-",
            price: "-",
          };
          return {
            ...cat,
            items: [...cat.items, newItem],
          };
        }
        return cat;
      });
      return { ...prev, categories: updatedCategories };
    });
  };

  // Remove Item
  const handleRemoveItem = (catId: string, itemId: string) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((cat) =>
        cat.id === catId
          ? { ...cat, items: cat.items.filter((item) => item.id !== itemId) }
          : cat
      ),
    }));
  };

  // Update Item field
  const handleUpdateItem = (catId: string, itemId: string, field: keyof QuotationItem, val: string) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.map((cat) =>
        cat.id === catId
          ? {
              ...cat,
              items: cat.items.map((item) => (item.id === itemId ? { ...item, [field]: val } : item)),
            }
          : cat
      ),
    }));
  };

  // Add Category
  const handleAddCategory = () => {
    const catName = prompt("Enter new section name (e.g. LIVE COUNTER, WELCOME SNACKS, DESSERTS):");
    if (!catName || !catName.trim()) return;

    const newCat: QuotationCategory = {
      id: `cat_${Date.now()}`,
      category: catName.trim().toUpperCase(),
      layout: "single",
      items: [
        {
          id: `item_${Date.now()}_1`,
          name: "Item 1",
          quantity: "-",
          price: "-",
        },
      ],
    };

    setDraft((prev) => ({
      ...prev,
      categories: [...prev.categories, newCat],
    }));
  };

  // Remove Category
  const handleRemoveCategory = (catId: string) => {
    if (!confirm("Are you sure you want to remove this category and all its items?")) return;
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.filter((cat) => cat.id !== catId),
    }));
  };

  // Print function
  const triggerPrint = () => {
    window.print();
  };

  // Share on WhatsApp
  const handleShareWhatsApp = (q: FoodQuotation) => {
    const phone = q.phone.replace(/[^0-9]/g, "");
    let text = `*EVENT FOOD QUOTATION — FOOD COURT*\n`;
    text += `*Quotation No:* ${q.quotation_no}\n`;
    text += `*Date:* ${q.date}\n`;
    text += `*Client Name:* ${q.client_name}\n`;
    text += `*Venue:* ${q.venue || "—"}\n`;
    text += `*Guests:* ${q.guest_count}\n\n`;

    q.categories.forEach((cat) => {
      text += `*${cat.category}*\n`;
      cat.items.forEach((item) => {
        text += `• ${item.name}${item.quantity && item.quantity !== "-" ? ` (${item.quantity})` : ""}\n`;
      });
      text += `\n`;
    });

    if (q.total_amount) {
      text += `*TOTAL AMOUNT:* ₹ ${Number(q.total_amount).toLocaleString("en-IN")}\n`;
    }
    text += `\n*Note:* ${q.terms}\n`;
    text += `Food Court Catering & Event Planners • +91 8592991909`;

    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/?text=${encoded}`, "_blank");
  };

  return (
    <div className="food-quotations-section">
      {/* Toast Alert */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            background: "#180828",
            color: "#ffffff",
            padding: "12px 20px",
            borderRadius: "10px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
            zIndex: 100000,
            fontSize: "14px",
            fontWeight: 600,
            border: "1px solid #7c3aed",
          }}
        >
          {toast}
        </div>
      )}

      {/* Section Sub-header */}
      <div
        className="no-print"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "24px",
          padding: "20px 24px",
          background: "linear-gradient(135deg, #180828 0%, #2a0c47 100%)",
          borderRadius: "16px",
          color: "#ffffff",
          boxShadow: "0 10px 25px rgba(124, 58, 237, 0.22)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: "#200a36",
              border: "2px solid #7c3aed",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
              overflow: "hidden",
            }}
          >
            <img
              src="/food-court-logo.jpg"
              alt="Food Court Logo"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, letterSpacing: "0.5px" }}>
                Event Food Quotations (Bills Out)
              </h2>
              <span
                style={{
                  background: "#7c3aed",
                  color: "#ffffff",
                  fontSize: "11px",
                  fontWeight: 800,
                  padding: "2px 8px",
                  borderRadius: "10px",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Standard Theme
              </span>
            </div>
            <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#e9d5ff", opacity: 0.9 }}>
              Create, customize, and print high-class vintage catering food quotation bills with custom items, weights & save-the-date
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => {
              setDraft(JSON.parse(JSON.stringify(DEFAULT_SHADI_MAHAL_SAMPLE)));
              setInputDate("2026-11-14");
              setIsEditorOpen(true);
            }}
            style={{
              background: "rgba(255, 255, 255, 0.12)",
              color: "#ede9fe",
              border: "1px solid rgba(192, 132, 252, 0.5)",
              padding: "10px 16px",
              borderRadius: "8px",
              fontWeight: 700,
              fontSize: "13px",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              cursor: "pointer",
            }}
            title="Load default Shadi Mahal 1500 Guests template"
          >
            <span>📜</span> Load Shadi Mahal Sample
          </button>

          <button
            type="button"
            onClick={handleOpenNew}
            style={{
              background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
              color: "#ffffff",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              fontWeight: 800,
              fontSize: "13.5px",
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              boxShadow: "0 4px 14px rgba(124, 58, 237, 0.35)",
              cursor: "pointer",
            }}
          >
            <span style={{ fontSize: "16px", fontWeight: 900 }}>+</span> Create New Food Quotation
          </button>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div
        className="no-print"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <div style={{ position: "relative", minWidth: "280px", flex: 1, maxWidth: "450px" }}>
          <input
            type="text"
            placeholder="Search by client, quotation #, venue, or date..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              padding: "10px 14px 10px 38px",
              borderRadius: "10px",
              border: "1px solid #d4c2ec",
              background: "#ffffff",
              fontSize: "13.5px",
              color: "#180828",
              outline: "none",
            }}
          />
          <span
            style={{
              position: "absolute",
              left: "12px",
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: "16px",
              color: "#6b5b7e",
            }}
          >
            🔍
          </span>
        </div>

        <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
          {eventList.length > 0 && (
            <select
              value={selectedEventFilter}
              onChange={(e) => setSelectedEventFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1.5px solid #7c3aed",
                background: selectedEventFilter !== "all" ? "#f5f3ff" : "#ffffff",
                fontSize: "13px",
                fontWeight: 700,
                color: selectedEventFilter !== "all" ? "#6d28d9" : "#333",
                cursor: "pointer",
              }}
            >
              <option value="all">📁 All Event Quotations ({quotations.length})</option>
              {eventList.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  📅 Event #{ev.id}: {ev.customer?.name || ev.customer_name || "Customer"} | {ev.event_type} ({ev.date})
                </option>
              ))}
            </select>
          )}

          {selectedEventFilter !== "all" && (
            <button
              type="button"
              onClick={() => setSelectedEventFilter("all")}
              style={{
                background: "#ede9fe",
                border: "1px solid #7c3aed",
                borderRadius: "6px",
                padding: "6px 10px",
                fontSize: "12px",
                fontWeight: 700,
                color: "#6d28d9",
                cursor: "pointer",
              }}
            >
              ✕ Show All
            </button>
          )}

          <span style={{ fontSize: "13px", color: "#666", fontWeight: 600 }}>
            Showing <b>{filteredQuotations.length}</b> quotation bills
          </span>
        </div>
      </div>

      {/* Quotation Cards Grid */}
      <div className="no-print">
        {loading ? (
          <div style={{ padding: "40px", textAlign: "center", color: "#666" }}>
            <p>Loading food quotations & bills...</p>
          </div>
        ) : filteredQuotations.length === 0 ? (
          <div
            style={{
              padding: "48px 24px",
              textAlign: "center",
              background: "#ffffff",
              borderRadius: "16px",
              border: "1px dashed #c084fc",
            }}
          >
            <div style={{ fontSize: "40px", marginBottom: "12px" }}>📜</div>
            <h3 style={{ margin: "0 0 8px 0", color: "#180828" }}>No Food Quotations Found</h3>
            <p style={{ margin: "0 0 20px 0", color: "#666", fontSize: "14px" }}>
              Click below to create your first event food quotation bill.
            </p>
            <button
              type="button"
              onClick={handleOpenNew}
              style={{
                background: "#6d28d9",
                color: "#ffffff",
                border: "none",
                padding: "10px 22px",
                borderRadius: "8px",
                fontWeight: 700,
                fontSize: "13.5px",
                cursor: "pointer",
              }}
            >
              + Create Quotation Now
            </button>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: "20px",
            }}
          >
            {filteredQuotations.map((q, idx) => (
              <div
                key={q.id || idx}
                style={{
                  background: "#ffffff",
                  borderRadius: "14px",
                  border: "1px solid #ebe4f5",
                  boxShadow: "0 4px 16px rgba(124, 58, 237, 0.06)",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  transition: "transform 0.15s ease, box-shadow 0.15s ease",
                }}
              >
                {/* Card Top Banner */}
                <div
                  style={{
                    background: "linear-gradient(135deg, #180828 0%, #2a0c47 100%)",
                    color: "#ffffff",
                    padding: "14px 18px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 700,
                        letterSpacing: "0.5px",
                        color: "#c084fc",
                        textTransform: "uppercase",
                      }}
                    >
                      {q.quotation_no}
                    </span>
                    <h3
                      style={{
                        margin: "4px 0 0 0",
                        fontSize: "17px",
                        fontWeight: 800,
                        color: "#ffffff",
                      }}
                    >
                      {q.client_name || "Untitled Client"}
                    </h3>
                  </div>

                  <span
                    style={{
                      background: "rgba(192, 132, 252, 0.25)",
                      border: "1px solid #7c3aed",
                      color: "#ede9fe",
                      fontSize: "11.5px",
                      fontWeight: 700,
                      padding: "4px 8px",
                      borderRadius: "6px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    📅 {q.date}
                  </span>
                </div>

                {/* Card Body */}
                <div style={{ padding: "16px 18px", flex: 1 }}>
                  {/* Event History Badge */}
                  {q.event_id ? (
                    <div
                      style={{
                        background: "#f0fdf4",
                        border: "1px solid #bbf7d0",
                        color: "#166534",
                        fontSize: "11.5px",
                        fontWeight: 700,
                        padding: "5px 10px",
                        borderRadius: "6px",
                        marginBottom: "12px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>✓ Saved in Event #{q.event_id} History</span>
                      <Link
                        href={`/events/${q.event_id}`}
                        style={{ color: "#15803d", textDecoration: "underline", fontSize: "11px", fontWeight: 700 }}
                      >
                        View Event →
                      </Link>
                    </div>
                  ) : (
                    <div
                      style={{
                        background: "#fffbeb",
                        border: "1px solid #fde68a",
                        color: "#92400e",
                        fontSize: "11.5px",
                        fontWeight: 600,
                        padding: "5px 10px",
                        borderRadius: "6px",
                        marginBottom: "12px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span>⚠️ Not saved to Event History</span>
                      <button
                        type="button"
                        onClick={() => handleSaveToEventHistory(q)}
                        style={{
                          background: "#d97706",
                          color: "#fff",
                          border: "none",
                          borderRadius: "4px",
                          padding: "3px 8px",
                          fontSize: "11px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                        title="Link or create an event in history"
                      >
                        + Save to Event
                      </button>
                    </div>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
                    <div>
                      <small style={{ color: "#777", fontSize: "11px", display: "block" }}>VENUE</small>
                      <b style={{ color: "#222", fontSize: "13px" }}>{q.venue || "—"}</b>
                    </div>
                    <div>
                      <small style={{ color: "#777", fontSize: "11px", display: "block" }}>GUESTS</small>
                      <b style={{ color: "#222", fontSize: "13px" }}>{q.guest_count} Guests</b>
                    </div>
                  </div>

                  {q.client_phone && (
                    <div style={{ marginBottom: "12px" }}>
                      <small style={{ color: "#777", fontSize: "11px", display: "block" }}>CLIENT CONTACT</small>
                      <b style={{ color: "#2a0c47", fontSize: "12.5px" }}>📱 {q.client_phone}</b>
                    </div>
                  )}

                  <div
                    style={{
                      background: "#f5f3ff",
                      borderRadius: "8px",
                      padding: "10px 12px",
                      border: "1px solid #ebe4f5",
                      marginBottom: "14px",
                    }}
                  >
                    <small style={{ color: "#6b5b7e", fontWeight: 700, fontSize: "11px", display: "block" }}>
                      MENU SECTIONS ({q.categories.length})
                    </small>
                    <span style={{ fontSize: "12px", color: "#444", marginTop: "2px", display: "block" }}>
                      {q.categories.map((c) => c.category).join(" • ").substring(0, 75)}
                      {q.categories.map((c) => c.category).join(" • ").length > 75 ? "..." : ""}
                    </span>
                  </div>

                  {q.total_amount && (
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "12px", color: "#666", fontWeight: 600 }}>Total Quoted:</span>
                      <strong style={{ fontSize: "15px", color: "#6d28d9" }}>
                        ₹ {Number(q.total_amount).toLocaleString("en-IN")}
                      </strong>
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div
                  style={{
                    padding: "12px 18px",
                    background: "#faf7fd",
                    borderTop: "1px solid #ebe4f5",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      onClick={() => handleOpenPrintPreview(q)}
                      style={{
                        background: "#6d28d9",
                        color: "#ffffff",
                        border: "none",
                        padding: "7px 13px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                      title="View & Print Bill Out"
                    >
                      👁️ View / Print
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveQuotation(q);
                        setActiveThemeId(((q.color_theme || "purple") as BillThemeId) || "purple");
                        setTimeout(() => handleExportAsImage(q), 300);
                      }}
                      style={{
                        background: "#059669",
                        color: "#ffffff",
                        border: "none",
                        padding: "7px 11px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                      title="Download as HD Image (PNG)"
                    >
                      🖼️ Image
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(q)}
                      style={{
                        background: "#ede9fe",
                        color: "#2a0c47",
                        border: "1px solid #7c3aed",
                        padding: "7px 10px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                      title="Edit Items & Date"
                    >
                      ✏️ Edit
                    </button>
                  </div>

                  <div style={{ display: "flex", gap: "4px" }}>
                    <button
                      type="button"
                      onClick={() => handleShareWhatsApp(q)}
                      style={{
                        background: "#25D366",
                        color: "#ffffff",
                        border: "none",
                        padding: "7px 10px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                      title="Share to client on WhatsApp"
                    >
                      💬
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDuplicate(q)}
                      style={{
                        background: "#ffffff",
                        color: "#666",
                        border: "1px solid #ccc",
                        padding: "7px 10px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                      title="Duplicate this quotation"
                    >
                      📋
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteQuotation(q)}
                      style={{
                        background: "#fff1f2",
                        color: "#be123c",
                        border: "1px solid #fecdd3",
                        padding: "7px 10px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                      title="Delete quotation"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ============================================================
          INTERACTIVE BUILDER / EDITOR MODAL ("Add Items & Save Date")
      ============================================================ */}
      {isEditorOpen && (
        <div
          className="no-print"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(21, 6, 36, 0.75)",
            backdropFilter: "blur(6px)",
            zIndex: 99999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "16px",
            overflowY: "auto",
          }}
          onClick={() => setIsEditorOpen(false)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "960px",
              maxHeight: "92vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                padding: "16px 24px",
                background: "linear-gradient(135deg, #180828 0%, #2a0c47 100%)",
                color: "#ffffff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom: "1px solid rgba(192, 132, 252, 0.35)",
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800 }}>
                  {draft.id ? "Edit Food Quotation Bill" : "Create New Food Quotation Bill"}
                </h3>
                <span style={{ fontSize: "12px", color: "#c084fc" }}>
                  Add / customize menu items, quantities, portions, categories, and save the event date
                </span>
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button
                  type="button"
                  onClick={() => setIsLivePreviewOpen(true)}
                  style={{
                    background: "rgba(255, 255, 255, 0.15)",
                    border: "1px solid #7c3aed",
                    color: "#ede9fe",
                    padding: "6px 14px",
                    borderRadius: "6px",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  👁️ Live Preview
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  style={{
                    background: "rgba(255, 255, 255, 0.2)",
                    border: "none",
                    color: "#fff",
                    borderRadius: "50%",
                    width: "32px",
                    height: "32px",
                    fontSize: "16px",
                    cursor: "pointer",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal Body / Scrollable Form */}
            <div
              style={{
                padding: "24px",
                overflowY: "auto",
                flex: 1,
                background: "#faf8fd",
              }}
            >
              {/* Event Auto-Fill Helper if events exist */}
              {eventList.length > 0 && (
                <div
                  style={{
                    background: "#f4ede0",
                    border: "1px solid #c084fc",
                    borderRadius: "10px",
                    padding: "12px 16px",
                    marginBottom: "20px",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontSize: "13px", fontWeight: 700, color: "#6d28d9" }}>
                    ⚡ Load From Existing Event:
                  </span>
                  <select
                    style={{
                      flex: 1,
                      minWidth: "220px",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "1px solid #7c3aed",
                      background: "#fff",
                      fontSize: "13px",
                    }}
                    value={draft.event_id || ""}
                    onChange={(e) => e.target.value && handleImportEvent(e.target.value)}
                  >
                    <option value="" disabled>
                      Select an event to auto-fill details & menu items...
                    </option>
                    {eventList.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        #{ev.id} - {ev.customer_name || ev.client_name || "Customer"} | {ev.event_type} | {ev.place} (
                        {ev.date})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* SECTION 1: HEADER & EVENT DETAILS */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "12px",
                  padding: "18px 20px",
                  border: "1px solid #ebe4f5",
                  marginBottom: "24px",
                }}
              >
                <h4 style={{ margin: "0 0 14px 0", fontSize: "14px", fontWeight: 800, color: "#6d28d9" }}>
                  1. Quotation & Event Header Details
                </h4>

                {/* 1-Click Bill Color Theme Selector */}
                <div
                  style={{
                    marginBottom: "16px",
                    padding: "12px 16px",
                    background: "#faf8fd",
                    borderRadius: "8px",
                    border: "1px solid #ebe4f5",
                  }}
                >
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#6d28d9", marginBottom: "8px" }}>
                    🎨 Select Bill Color Theme (Applies to Preview, PDF & Image Export):
                  </label>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {Object.values(BILL_THEMES).map((theme) => {
                      const isSelected = (draft.color_theme || activeThemeId || "purple") === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            setDraft((prev) => ({ ...prev, color_theme: theme.id }));
                            setActiveThemeId(theme.id);
                          }}
                          style={{
                            background: isSelected ? theme.primary : "#ffffff",
                            color: isSelected ? theme.primaryText : "#333",
                            border: isSelected ? `2px solid ${theme.accent}` : "1px solid #d1d5db",
                            borderRadius: "20px",
                            padding: "6px 14px",
                            fontSize: "12px",
                            fontWeight: isSelected ? 800 : 600,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "6px",
                            boxShadow: isSelected ? "0 2px 8px rgba(0,0,0,0.15)" : "none",
                            transition: "all 0.15s ease",
                          }}
                        >
                          <span
                            style={{
                              width: "12px",
                              height: "12px",
                              borderRadius: "50%",
                              background: theme.primary,
                              border: "1.5px solid #fff",
                              display: "inline-block",
                            }}
                          />
                          {theme.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "14px",
                  }}
                >
                  {/* Date & Save the Date */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      📅 Event Date (Save the Date) *
                    </label>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <input
                        type="date"
                        value={inputDate}
                        onChange={(e) => {
                          setInputDate(e.target.value);
                          setDraft((prev) => ({
                            ...prev,
                            date: formatDisplayDate(e.target.value),
                          }));
                        }}
                        style={{
                          flex: 1,
                          padding: "8px 10px",
                          borderRadius: "6px",
                          border: "1px solid #ccc",
                          fontSize: "13px",
                        }}
                      />
                    </div>
                    <small style={{ fontSize: "11px", color: "#6b5b7e", marginTop: "3px", display: "block" }}>
                      Displays as: <b>{draft.date}</b>
                    </small>
                  </div>

                  {/* Quotation No */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      Quotation No
                    </label>
                    <input
                      type="text"
                      value={draft.quotation_no}
                      onChange={(e) => setDraft((prev) => ({ ...prev, quotation_no: e.target.value }))}
                      placeholder="e.g. FC-QT-2026-001"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                  </div>

                  {/* Client Name */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      Client Name *
                    </label>
                    <input
                      type="text"
                      value={draft.client_name}
                      onChange={(e) => setDraft((prev) => ({ ...prev, client_name: e.target.value }))}
                      placeholder="e.g. Shadi Mahal / Mr. Rahman"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                  </div>

                  {/* Client Phone */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      📱 Client Phone Number
                    </label>
                    <input
                      type="text"
                      value={draft.client_phone || ""}
                      onChange={(e) => setDraft((prev) => ({ ...prev, client_phone: e.target.value }))}
                      placeholder="e.g. +91 9876543210"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                  </div>

                  {/* Venue */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      Venue *
                    </label>
                    <input
                      type="text"
                      value={draft.venue}
                      onChange={(e) => setDraft((prev) => ({ ...prev, venue: e.target.value }))}
                      placeholder="e.g. Shadi Mahal Convention Center"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                  </div>

                  {/* Event Title */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      Function / Event Type *
                    </label>
                    <input
                      type="text"
                      list="event-types-list"
                      value={draft.event_name}
                      onChange={(e) => setDraft((prev) => ({ ...prev, event_name: e.target.value }))}
                      placeholder="e.g. Wedding Reception"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                    <datalist id="event-types-list">
                      <option value="Wedding Reception" />
                      <option value="Nikah Ceremony" />
                      <option value="Birthday Celebration" />
                      <option value="Engagement Party" />
                      <option value="House Warming" />
                      <option value="Corporate Banquet" />
                      <option value="Pre-Event Dinner" />
                    </datalist>
                  </div>

                  {/* Meal Session / Time */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      🍽️ Meal Session / Time
                    </label>
                    <input
                      type="text"
                      list="meal-sessions-list"
                      value={draft.meal_time || ""}
                      onChange={(e) => setDraft((prev) => ({ ...prev, meal_time: e.target.value }))}
                      placeholder="e.g. Lunch (12:30 PM) or Dinner"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                    <datalist id="meal-sessions-list">
                      <option value="Lunch (12:30 PM - 3:30 PM)" />
                      <option value="Dinner (7:30 PM - 10:30 PM)" />
                      <option value="High Tea & Snacks (4:00 PM)" />
                      <option value="Breakfast (8:00 AM - 10:30 AM)" />
                    </datalist>
                  </div>

                  {/* Guest Count */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      No. of Guests
                    </label>
                    <input
                      type="number"
                      value={draft.guest_count}
                      onChange={(e) => setDraft((prev) => ({ ...prev, guest_count: Number(e.target.value) }))}
                      placeholder="1500"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                  </div>

                  {/* Contact Phone (on Logo) */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      📞 Catering Brand Phone (on Logo)
                    </label>
                    <input
                      type="text"
                      value={draft.phone}
                      onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="+91 8592991909"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                  </div>
                </div>

                {/* Event History Link / Association */}
                <div
                  style={{
                    marginTop: "16px",
                    padding: "12px 16px",
                    background: "#f5f3ff",
                    border: "1.5px solid #c084fc",
                    borderRadius: "10px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <div style={{ flex: 1, minWidth: "240px" }}>
                    <label style={{ display: "block", fontSize: "12.5px", fontWeight: 800, color: "#6d28d9", marginBottom: "4px" }}>
                      🔗 Save to Event History (Link Quotation to an Event)
                    </label>
                    <select
                      value={draft.event_id || ""}
                      onChange={(e) => {
                        const val = e.target.value ? Number(e.target.value) : undefined;
                        setDraft((prev) => ({ ...prev, event_id: val }));
                        if (val) {
                          const ev = eventList.find((item) => item.id === val);
                          void pullEventMenuItems(val, { syncHeader: false, eventObj: ev });
                        }
                      }}
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        borderRadius: "6px",
                        border: "1px solid #7c3aed",
                        background: "#ffffff",
                        fontSize: "13px",
                        fontWeight: 600,
                      }}
                    >
                      <option value="">-- Standalone Quotation (Not linked to any event) --</option>
                      {eventList.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          Event #{ev.id}: {ev.customer?.name || ev.customer_name || "Customer"} | {ev.event_type} | {ev.place} ({ev.date})
                        </option>
                      ))}
                    </select>
                  </div>

                  {draft.event_id ? (
                    <span
                      style={{
                        background: "#dcfce7",
                        color: "#15803d",
                        border: "1px solid #86efac",
                        padding: "6px 12px",
                        borderRadius: "8px",
                        fontSize: "12px",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                      }}
                    >
                      ✓ Saved in Event #{draft.event_id} History
                    </span>
                  ) : (
                    <span style={{ fontSize: "12px", color: "#6b5b7e", fontWeight: 600 }}>
                      ℹ️ Saving with an event links this quote to the event's permanent history.
                    </span>
                  )}
                </div>
              </div>

              {/* SECTION 2: MENU ITEMS BY CATEGORY */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "12px",
                  padding: "18px 20px",
                  border: "1px solid #ebe4f5",
                  marginBottom: "24px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "16px",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <div>
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 800, color: "#6d28d9" }}>
                      2. Menu Categories & Items List
                    </h4>
                    <span style={{ fontSize: "12px", color: "#666" }}>
                      Add items, enter quantities/weights (e.g. "60 kg", "180 kg", "150 pcs", "-"), and price
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                    {draft.event_id && (
                      <button
                        type="button"
                        disabled={loadingEventMenu}
                        onClick={() => pullEventMenuItems(draft.event_id!, { syncHeader: false })}
                        style={{
                          background: "#eef6ff",
                          border: "1px solid #93c5fd",
                          color: "#1e40af",
                          padding: "6px 12px",
                          borderRadius: "6px",
                          fontSize: "12.5px",
                          fontWeight: 700,
                          cursor: loadingEventMenu ? "wait" : "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "4px",
                          opacity: loadingEventMenu ? 0.7 : 1,
                        }}
                      >
                        {loadingEventMenu
                          ? "⏳ Pulling Menu..."
                          : `🔄 Pull Event #${draft.event_id} Menu`}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      style={{
                        background: "#f5f3ff",
                        border: "1px solid #7c3aed",
                        color: "#6d28d9",
                        padding: "6px 14px",
                        borderRadius: "6px",
                        fontSize: "12.5px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      + Add New Category
                    </button>
                  </div>
                </div>

                {/* Categories Accordions / Blocks */}
                {draft.categories.map((cat, catIdx) => (
                  <div
                    key={cat.id || catIdx}
                    style={{
                      border: "1px solid #ebe4f5",
                      borderRadius: "8px",
                      marginBottom: "16px",
                      overflow: "hidden",
                    }}
                  >
                    {/* Category Title Bar */}
                    <div
                      style={{
                        background: "#6d28d9",
                        color: "#ffffff",
                        padding: "8px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <input
                        type="text"
                        value={cat.category}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDraft((prev) => ({
                            ...prev,
                            categories: prev.categories.map((c) =>
                              c.id === cat.id ? { ...c, category: val.toUpperCase() } : c
                            ),
                          }));
                        }}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "#ffffff",
                          fontWeight: 800,
                          fontSize: "13px",
                          letterSpacing: "0.5px",
                          width: "70%",
                          outline: "none",
                        }}
                      />

                      <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                        <span style={{ fontSize: "11px", color: "#c084fc" }}>{cat.items.length} items</span>
                        <button
                          type="button"
                          onClick={() => handleAddItem(cat.id)}
                          style={{
                            background: "rgba(255, 255, 255, 0.2)",
                            color: "#fff",
                            border: "none",
                            borderRadius: "4px",
                            padding: "3px 8px",
                            fontSize: "11px",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          + Add Item
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveCategory(cat.id)}
                          style={{
                            background: "rgba(255, 255, 255, 0.15)",
                            color: "#fca5a5",
                            border: "none",
                            borderRadius: "4px",
                            padding: "3px 6px",
                            fontSize: "11px",
                            cursor: "pointer",
                          }}
                          title="Delete category"
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    {/* Items Table for this Category */}
                    <div style={{ padding: "10px 14px", background: "#faf8fd" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12.5px" }}>
                        <thead>
                          <tr style={{ color: "#777", textAlign: "left", borderBottom: "1px solid #ebe4f5" }}>
                            <th style={{ padding: "6px 8px", width: "40%" }}>ITEM NAME</th>
                            <th style={{ padding: "6px 8px", width: "35%" }}>QUANTITY / WEIGHT / PORTION</th>
                            <th style={{ padding: "6px 8px", width: "15%" }}>PRICE (₹)</th>
                            <th style={{ padding: "6px 8px", width: "10%", textAlign: "center" }}>ACTION</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cat.items.map((item, itemIdx) => (
                            <tr key={item.id || itemIdx} style={{ borderBottom: "1px solid #f3eef8" }}>
                              <td style={{ padding: "6px 8px" }}>
                                <input
                                  type="text"
                                  value={item.name}
                                  onChange={(e) => handleUpdateItem(cat.id, item.id, "name", e.target.value)}
                                  placeholder="e.g. Ghee rice / Chicken curry"
                                  style={{
                                    width: "100%",
                                    padding: "6px 8px",
                                    borderRadius: "4px",
                                    border: "1px solid #d4c2ec",
                                    fontSize: "12.5px",
                                  }}
                                />
                              </td>
                              <td style={{ padding: "6px 8px" }}>
                                <input
                                  type="text"
                                  value={item.quantity}
                                  onChange={(e) => handleUpdateItem(cat.id, item.id, "quantity", e.target.value)}
                                  placeholder="e.g. 60 kg / 180 kg / 150 pcs / -"
                                  style={{
                                    width: "100%",
                                    padding: "6px 8px",
                                    borderRadius: "4px",
                                    border: "1px solid #d4c2ec",
                                    fontSize: "12.5px",
                                  }}
                                />
                              </td>
                              <td style={{ padding: "6px 8px" }}>
                                <input
                                  type="text"
                                  value={item.price}
                                  onChange={(e) => handleUpdateItem(cat.id, item.id, "price", e.target.value)}
                                  placeholder="-"
                                  style={{
                                    width: "100%",
                                    padding: "6px 8px",
                                    borderRadius: "4px",
                                    border: "1px solid #d4c2ec",
                                    fontSize: "12.5px",
                                  }}
                                />
                              </td>
                              <td style={{ padding: "6px 8px", textAlign: "center" }}>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(cat.id, item.id)}
                                  style={{
                                    background: "#fee2e2",
                                    border: "none",
                                    color: "#b91c1c",
                                    borderRadius: "4px",
                                    padding: "4px 8px",
                                    cursor: "pointer",
                                    fontSize: "11px",
                                  }}
                                  title="Remove item"
                                >
                                  ✕
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      <div style={{ marginTop: "8px", textAlign: "right" }}>
                        <button
                          type="button"
                          onClick={() => handleAddItem(cat.id)}
                          style={{
                            background: "transparent",
                            border: "1px dashed #7c3aed",
                            color: "#6d28d9",
                            borderRadius: "4px",
                            padding: "4px 10px",
                            fontSize: "11.5px",
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          + Add Item to {cat.category}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* SECTION 3: TOTAL & FOOTER */}
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "12px",
                  padding: "18px 20px",
                  border: "1px solid #ebe4f5",
                }}
              >
                <h4 style={{ margin: "0 0 14px 0", fontSize: "14px", fontWeight: 800, color: "#6d28d9" }}>
                  3. Pricing, Per-Plate Calculation & Terms
                </h4>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: "14px",
                    marginBottom: "14px",
                  }}
                >
                  {/* Rate Per Plate with Auto-calculation */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      💰 Rate Per Plate / Per Guest (₹)
                    </label>
                    <input
                      type="number"
                      value={draft.rate_per_plate ?? ""}
                      onChange={(e) => {
                        const rateVal = e.target.value;
                        const guests = Number(draft.guest_count) || 0;
                        setDraft((prev) => ({
                          ...prev,
                          rate_per_plate: rateVal,
                          total_amount: rateVal && guests > 0 ? String(Number(rateVal) * guests) : prev.total_amount,
                        }));
                      }}
                      placeholder="e.g. 400"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                    <small style={{ fontSize: "11px", color: "#666", display: "block", marginTop: "2px" }}>
                      Auto-calculates Total Amount based on {draft.guest_count || 0} guests
                    </small>
                  </div>

                  {/* Total Amount */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      Total Amount (₹) (Package Total)
                    </label>
                    <input
                      type="text"
                      value={draft.total_amount ?? ""}
                      onChange={(e) => {
                        const totalVal = e.target.value;
                        const guests = Number(draft.guest_count) || 0;
                        const numTotal = Number(totalVal);
                        setDraft((prev) => ({
                          ...prev,
                          total_amount: totalVal,
                          rate_per_plate: numTotal > 0 && guests > 0 ? Math.round(numTotal / guests) : prev.rate_per_plate,
                        }));
                      }}
                      placeholder="e.g. 200000"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                  </div>

                  {/* Advance Required / Received */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      Advance Required / Paid (₹) (Optional)
                    </label>
                    <input
                      type="text"
                      value={draft.advance_amount ?? ""}
                      onChange={(e) => {
                        const adv = e.target.value;
                        const total = Number(draft.total_amount) || 0;
                        setDraft((prev) => ({
                          ...prev,
                          advance_amount: adv,
                          balance_amount: adv && total > 0 ? String(Math.max(0, total - Number(adv))) : prev.balance_amount,
                        }));
                      }}
                      placeholder="e.g. 50000"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                  </div>

                  {/* Balance Due */}
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                      Balance Due (₹) (Optional)
                    </label>
                    <input
                      type="text"
                      value={draft.balance_amount ?? ""}
                      onChange={(e) => setDraft((prev) => ({ ...prev, balance_amount: e.target.value }))}
                      placeholder="e.g. 150000"
                      style={{
                        width: "100%",
                        padding: "8px 10px",
                        borderRadius: "6px",
                        border: "1px solid #ccc",
                        fontSize: "13px",
                      }}
                    />
                  </div>
                </div>

                {/* Show Item Price Column Checkbox Toggle */}
                <div
                  style={{
                    padding: "10px 14px",
                    background: "#f5f3ff",
                    border: "1px solid #c084fc",
                    borderRadius: "8px",
                    marginBottom: "14px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <input
                    type="checkbox"
                    id="show_prices_checkbox"
                    checked={draft.show_prices ?? false}
                    onChange={(e) => setDraft((prev) => ({ ...prev, show_prices: e.target.checked }))}
                    style={{ width: "16px", height: "16px", cursor: "pointer" }}
                  />
                  <label htmlFor="show_prices_checkbox" style={{ fontSize: "13px", fontWeight: 700, color: "#2a0c47", cursor: "pointer" }}>
                    Show Item Price Column on Quotation
                  </label>
                  <span style={{ fontSize: "11.5px", color: "#666" }}>
                    (Keep unchecked for clean lumpsum package quotes without empty "-" price column)
                  </span>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#555", marginBottom: "4px" }}>
                    Terms & Conditions Note
                  </label>
                  <input
                    type="text"
                    value={draft.terms}
                    onChange={(e) => setDraft((prev) => ({ ...prev, terms: e.target.value }))}
                    placeholder="Prices are subject to final guest count."
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      borderRadius: "6px",
                      border: "1px solid #ccc",
                      fontSize: "13px",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer Controls */}
            <div
              style={{
                padding: "14px 24px",
                background: "#ffffff",
                borderTop: "1px solid #ebe4f5",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <button
                type="button"
                onClick={() => setIsEditorOpen(false)}
                style={{
                  background: "#ede9fe",
                  border: "none",
                  padding: "10px 18px",
                  borderRadius: "8px",
                  fontWeight: 600,
                  fontSize: "13px",
                  color: "#555",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>

              <div style={{ display: "flex", gap: "10px" }}>
                <button
                  type="button"
                  onClick={handleSaveQuotation}
                  disabled={saving}
                  style={{
                    background: "linear-gradient(135deg, #6d28d9 0%, #2a0c47 100%)",
                    color: "#ffffff",
                    border: "none",
                    padding: "10px 24px",
                    borderRadius: "8px",
                    fontWeight: 800,
                    fontSize: "13.5px",
                    cursor: "pointer",
                    boxShadow: "0 4px 14px rgba(124, 58, 237, 0.35)",
                  }}
                >
                  {saving ? "Saving to Database..." : "💾 Save Food Quotation"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          LIVE PREVIEW & PRINT MODAL (Exact Royal Golden & Maroon Style)
      ============================================================ */}
      {(isLivePreviewOpen || activeQuotation) && (
        <div
          className="quotation-print-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(21, 6, 36, 0.82)",
            backdropFilter: "blur(8px)",
            zIndex: 99999,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "12px",
            overflowY: "auto",
          }}
          onClick={() => {
            setIsLivePreviewOpen(false);
            setActiveQuotation(null);
          }}
        >
          <div
            className="quotation-print-dialog"
            style={{
              background: "#180828",
              borderRadius: "16px",
              width: "100%",
              maxWidth: "880px",
              maxHeight: "96vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 30px 70px rgba(0,0,0,0.6)",
              overflow: "hidden",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Screen Action Bar (Hidden on Print) */}
            <div
              className="no-print"
              style={{
                padding: "12px 20px",
                background: "linear-gradient(135deg, #180828 0%, #2a0c47 100%)",
                color: "#ffffff",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
                borderBottom: "1px solid rgba(192, 132, 252, 0.3)",
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 800 }}>
                  Event Food Quotation — {activeQuotation?.quotation_no || draft.quotation_no}
                </h3>
                <span style={{ fontSize: "11.5px", color: "#c084fc" }}>
                  Official Print & PDF Format • Formatted for 1-Page A4
                </span>
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => handleExportAsImage(activeQuotation || draft)}
                  disabled={exportingImage}
                  style={{
                    background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                    color: "#ffffff",
                    border: "none",
                    padding: "7px 16px",
                    borderRadius: "7px",
                    fontWeight: 800,
                    fontSize: "12.5px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 3px 12px rgba(5, 150, 105, 0.4)",
                    cursor: exportingImage ? "wait" : "pointer",
                  }}
                  title="Export quotation card as a high-resolution PNG image"
                >
                  <span>🖼️</span> {exportingImage ? "Rendering Image..." : "Export as Image (PNG)"}
                </button>

                <button
                  type="button"
                  onClick={() => handleCopyImageToClipboard(activeQuotation || draft)}
                  disabled={exportingImage}
                  style={{
                    background: "rgba(255, 255, 255, 0.12)",
                    color: "#ede9fe",
                    border: "1px solid rgba(192, 132, 252, 0.5)",
                    padding: "7px 12px",
                    borderRadius: "7px",
                    fontWeight: 700,
                    fontSize: "12px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    cursor: exportingImage ? "wait" : "pointer",
                  }}
                  title="Copy image to clipboard to paste directly in WhatsApp Web"
                >
                  <span>📋</span> Copy Image
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const currentQ = activeQuotation || draft;
                    const newShow = !currentQ.show_prices;
                    if (activeQuotation) {
                      setActiveQuotation({ ...activeQuotation, show_prices: newShow });
                    } else {
                      setDraft({ ...draft, show_prices: newShow });
                    }
                  }}
                  style={{
                    background: (activeQuotation || draft).show_prices ? "rgba(180, 83, 9, 0.4)" : "rgba(255, 255, 255, 0.12)",
                    color: "#ede9fe",
                    border: "1px solid rgba(192, 132, 252, 0.5)",
                    padding: "7px 12px",
                    borderRadius: "7px",
                    fontWeight: 700,
                    fontSize: "12px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    cursor: "pointer",
                  }}
                  title="Toggle between Package Lumpsum mode and Itemized Price Column mode"
                >
                  <span>👁️</span> {(activeQuotation || draft).show_prices ? "Hide Price Column (Package)" : "Show Price Column"}
                </button>

                <button
                  type="button"
                  onClick={() => handleShareWhatsApp(activeQuotation || draft)}
                  style={{
                    background: "#25D366",
                    color: "#ffffff",
                    border: "none",
                    padding: "7px 14px",
                    borderRadius: "7px",
                    fontWeight: 700,
                    fontSize: "12px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    cursor: "pointer",
                  }}
                >
                  <span>💬</span> WhatsApp
                </button>

                <button
                  type="button"
                  onClick={triggerPrint}
                  style={{
                    background: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
                    color: "#ffffff",
                    border: "none",
                    padding: "7px 16px",
                    borderRadius: "7px",
                    fontWeight: 800,
                    fontSize: "12.5px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    boxShadow: "0 3px 12px rgba(124, 58, 237, 0.35)",
                    cursor: "pointer",
                  }}
                >
                  🖨️ Print / Save as PDF
                </button>

                {(activeQuotation?.event_id || draft.event_id) ? (
                  <span
                    style={{
                      background: "rgba(34, 197, 94, 0.2)",
                      border: "1px solid #4ade80",
                      color: "#bbf7d0",
                      fontSize: "11px",
                      fontWeight: 700,
                      padding: "5px 10px",
                      borderRadius: "6px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    ✓ Linked to Event #{activeQuotation?.event_id || draft.event_id}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSaveToEventHistory(activeQuotation || draft)}
                    disabled={saving}
                    style={{
                      background: "rgba(217, 119, 6, 0.3)",
                      border: "1px solid #f59e0b",
                      color: "#fef3c7",
                      padding: "7px 12px",
                      borderRadius: "7px",
                      fontWeight: 700,
                      fontSize: "11.5px",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                    title="Save this quotation to Event History"
                  >
                    <span>💾</span> Save to Event History
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setIsLivePreviewOpen(false);
                    setActiveQuotation(null);
                  }}
                  style={{
                    background: "rgba(255, 255, 255, 0.15)",
                    border: "none",
                    color: "#ffffff",
                    borderRadius: "50%",
                    width: "30px",
                    height: "30px",
                    cursor: "pointer",
                    fontSize: "15px",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  ✕
                </button>
              </div>
            </div>

            {/* 1-Click Live Theme Switcher Bar (Hidden on Print) */}
            <div
              className="no-print"
              style={{
                padding: "8px 20px",
                background: "rgba(0, 0, 0, 0.45)",
                borderBottom: "1px solid rgba(192, 132, 252, 0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#ede9fe", fontSize: "12px", fontWeight: 700 }}>
                <span>🎨 Color Theme:</span>
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {Object.values(BILL_THEMES).map((theme) => {
                    const isSelected = activeThemeId === theme.id;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => handleThemeChange(theme.id)}
                        style={{
                          background: isSelected ? theme.primary : "rgba(255, 255, 255, 0.08)",
                          color: isSelected ? theme.primaryText : "#d1d5db",
                          border: isSelected ? `2px solid ${theme.accent}` : "1px solid rgba(255, 255, 255, 0.2)",
                          borderRadius: "20px",
                          padding: "4px 12px",
                          fontSize: "11.5px",
                          fontWeight: isSelected ? 800 : 600,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px",
                          boxShadow: isSelected ? `0 2px 10px rgba(0,0,0,0.4)` : "none",
                          transition: "all 0.15s ease",
                        }}
                      >
                        <span
                          style={{
                            width: "10px",
                            height: "10px",
                            borderRadius: "50%",
                            background: theme.primary,
                            border: "1px solid #fff",
                            display: "inline-block",
                          }}
                        />
                        {theme.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <span style={{ fontSize: "11px", color: "#a8a29e" }}>
                1-Click switch • Saves with quotation & applies to PDF / Image
              </span>
            </div>

            {/* Scrollable Printable Container */}
            <div
              style={{
                padding: "20px 16px",
                overflowY: "auto",
                flex: 1,
                background: "#150624",
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-start",
              }}
            >
              {/* THE VINTAGE ROYAL A4 QUOTATION CARD */}
              <PrintableCateringQuotation quotation={activeQuotation || draft} themeId={activeThemeId} />
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Unconstrained Off-Screen Full-Export Container (Pristine 100% Uncropped PNG Export) */}
      <div
        id="printable-quotation-full-export"
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          left: "-9999px",
          width: "790px",
          minWidth: "790px",
          maxWidth: "790px",
          pointerEvents: "none",
          zIndex: -9999,
          opacity: 1,
          visibility: "visible",
        }}
      >
        <PrintableCateringQuotation
          quotation={activeQuotation || draft}
          themeId={activeThemeId}
          isFullExport={true}
        />
      </div>

      {/* Global Print Styles for Perfect 1-Page A4 Printing */}
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait !important;
            margin: 4mm 6mm !important;
          }
          html,
          body {
            background: #ffffff !important;
            color: #1e0836 !important;
            margin: 0 !important;
            padding: 0 !important;
            height: auto !important;
            overflow: visible !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print,
          .topbar,
          .sidebar,
          .mobile-menu-button,
          .dashboard-header {
            display: none !important;
          }
          .food-quotations-section {
            padding: 0 !important;
            margin: 0 !important;
          }
          .quotation-print-overlay {
            position: static !important;
            background: transparent !important;
            padding: 0 !important;
            overflow: visible !important;
          }
          .quotation-print-dialog {
            background: transparent !important;
            box-shadow: none !important;
            max-width: 100% !important;
            border-radius: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .royal-quotation-card {
            box-shadow: none !important;
            border-radius: 0 !important;
            margin: 0 auto !important;
            width: 100% !important;
            max-width: 100% !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>
    </div>
  );
}

// ============================================================
// THE EXACT ROYAL CATERING QUOTATION A4 COMPONENT
// Matching user's uploaded reference image
// ============================================================
function PrintableCateringQuotation({
  quotation,
  themeId,
  isFullExport = false,
}: {
  quotation: FoodQuotation;
  themeId?: BillThemeId;
  isFullExport?: boolean;
}) {
  const q = quotation;
  const currentThemeId: BillThemeId = (themeId || q.color_theme || "purple") as BillThemeId;
  const t = BILL_THEMES[currentThemeId] || BILL_THEMES.purple;

  return (
    <div
      id={isFullExport ? "printable-quotation-bill-export" : "printable-quotation-bill"}
      className="royal-quotation-card"
      style={{
        width: "790px",
        minWidth: "790px",
        maxWidth: "790px",
        height: "fit-content",
        alignSelf: "flex-start",
        background: t.cardBg,
        borderRadius: isFullExport ? "0px" : "12px",
        boxShadow: isFullExport ? "none" : "0 8px 30px rgba(30, 8, 54, 0.18)",
        position: "relative",
        padding: "16px 20px 14px 20px",
        color: "#1e0836",
        fontFamily: "var(--font-sans, inherit)",
        boxSizing: "border-box",
      }}
    >
      {/* Outer Double Vintage Border */}
      <div
        style={{
          position: "absolute",
          top: "8px",
          left: "8px",
          right: "8px",
          bottom: "8px",
          border: `2px solid ${t.cardBorder}`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "12px",
          left: "12px",
          right: "12px",
          bottom: "12px",
          border: `1px solid ${t.innerBorder}`,
          pointerEvents: "none",
        }}
      />

      {/* Four Filigree Corner Ornaments */}
      <div style={{ position: "absolute", top: "10px", left: "10px", pointerEvents: "none" }}>
        <GoldCorner accent={t.accent} darkAccent={t.cardBorder} />
      </div>
      <div style={{ position: "absolute", top: "10px", right: "10px", pointerEvents: "none" }}>
        <GoldCorner flipX accent={t.accent} darkAccent={t.cardBorder} />
      </div>
      <div style={{ position: "absolute", bottom: "10px", left: "10px", pointerEvents: "none" }}>
        <GoldCorner flipY accent={t.accent} darkAccent={t.cardBorder} />
      </div>
      <div style={{ position: "absolute", bottom: "10px", right: "10px", pointerEvents: "none" }}>
        <GoldCorner flipX flipY accent={t.accent} darkAccent={t.cardBorder} />
      </div>

      {/* ============================================================
          HEADER: LOGO BADGE (Left) | EVENT FOOD QUOTATION (Center) | META (Right)
      ============================================================ */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "12px",
          position: "relative",
          zIndex: 1,
          padding: "4px 8px",
        }}
      >
        {/* Left: Official Food Court Medallion Logo */}
        <div style={{ display: "flex", alignItems: "center", width: "230px" }}>
          <div
            style={{
              width: "120px",
              height: "120px",
              borderRadius: "50%",
              background: "#180828",
              border: `3.5px solid ${t.accent}`,
              boxShadow: `0 0 0 2.5px ${t.cardBorder}, 0 6px 14px rgba(30, 8, 54, 0.25)`,
              position: "relative",
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              flexShrink: 0,
            }}
          >
            {/* Official Food Court Logo Graphic with Embedded Phone Number */}
            <img
              src="/food-court-logo.jpg"
              alt="Food Court Catering & Event Planners"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />

            {/* Custom Phone Number Badge if user changed phone number from default */}
            {q.phone && q.phone !== "+91 8592991909" && (
              <div
                style={{
                  position: "absolute",
                  bottom: "4px",
                  left: "6px",
                  right: "6px",
                  background: "linear-gradient(135deg, rgba(24, 8, 40, 0.96) 0%, rgba(42, 12, 71, 0.96) 100%)",
                  border: `1.5px solid ${t.accent}`,
                  borderRadius: "12px",
                  padding: "2px 4px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "4px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.6)",
                  zIndex: 2,
                }}
              >
                <span style={{ fontSize: "8px", color: t.totalTextColor }}>📞</span>
                <span
                  style={{
                    fontSize: "9px",
                    fontWeight: 900,
                    letterSpacing: "0.3px",
                    color: "#FFFFFF",
                    fontFamily: "var(--font-sans, inherit)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {q.phone}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Center: EVENT FOOD QUOTATION with Ornamental Dividers */}
        <div style={{ textAlign: "center", flex: 1, padding: "0 6px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: "2px" }}>
            <GoldFlourishHeader accent={t.accent} primary={t.primary} />
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: "19px",
              fontWeight: 800,
              letterSpacing: "3px",
              color: "#1e0836",
              fontFamily: "var(--font-sans, inherit)",
              lineHeight: 1.1,
            }}
          >
            EVENT FOOD
          </h2>

          <h1
            style={{
              margin: "1px 0",
              fontSize: "34px",
              fontWeight: 900,
              letterSpacing: "1.5px",
              color: t.primary,
              fontFamily: "var(--font-sans, inherit)",
              lineHeight: 1.05,
              textTransform: "uppercase",
            }}
          >
            QUOTATION
          </h1>

          <div
            style={{
              fontSize: "10.5px",
              fontWeight: 700,
              letterSpacing: "3px",
              color: "#4c3a63",
              marginTop: "2px",
              textTransform: "uppercase",
            }}
          >
            PREMIUM CATERING SERVICES
          </div>

          <div style={{ display: "flex", justifyContent: "center", marginTop: "3px" }}>
            <GoldFlourishHeader accent={t.accent} primary={t.primary} />
          </div>
        </div>

        {/* Right: Quotation No & Date */}
        <div style={{ width: "210px", textAlign: "right", fontSize: "13px", fontWeight: 700 }}>
          <div style={{ marginBottom: "6px" }}>
            <span style={{ color: "#333" }}>Quotation No : </span>
            <span
              style={{
                color: t.primary,
                fontWeight: 800,
                borderBottom: "1px solid #777",
                paddingBottom: "1px",
                minWidth: "75px",
                display: "inline-block",
                textAlign: "center",
              }}
            >
              {q.quotation_no || "_______"}
            </span>
          </div>
          <div>
            <span style={{ color: "#333" }}>Date : </span>
            <span
              style={{
                color: t.primary,
                fontWeight: 800,
                borderBottom: "1px solid #777",
                paddingBottom: "1px",
                minWidth: "95px",
                display: "inline-block",
                textAlign: "center",
              }}
            >
              {q.date || "14 - Nov - 2026"}
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================
          CLIENT & EVENT DETAILS BOX
      ============================================================ */}
      <div
        style={{
          border: `1.5px solid ${t.detailsBorder}`,
          borderRadius: "8px",
          background: t.detailsBg,
          padding: "8px 16px",
          marginBottom: "12px",
          position: "relative",
          zIndex: 1,
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: "12px",
          fontSize: "13px",
        }}
      >
        {/* Left Column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <div style={{ display: "flex" }}>
            <span style={{ width: "115px", fontWeight: 700, color: "#1e0836" }}>Client Name</span>
            <span style={{ marginRight: "8px" }}>:</span>
            <b style={{ color: "#111", fontWeight: 800 }}>{q.client_name || "—"}</b>
          </div>
          <div style={{ display: "flex" }}>
            <span style={{ width: "115px", fontWeight: 700, color: "#1e0836" }}>Client Phone</span>
            <span style={{ marginRight: "8px" }}>:</span>
            <b style={{ color: t.primary, fontWeight: 800 }}>{q.client_phone || "—"}</b>
          </div>
          <div style={{ display: "flex" }}>
            <span style={{ width: "115px", fontWeight: 700, color: "#1e0836" }}>Function / Event</span>
            <span style={{ marginRight: "8px" }}>:</span>
            <span style={{ color: "#111", fontWeight: 700 }}>
              {q.event_name && !q.event_name.toLowerCase().includes("guests")
                ? q.event_name
                : "Wedding Reception / Special Function"}
            </span>
          </div>
        </div>

        {/* Right Column */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px",
            borderLeft: `1px solid ${t.innerBorder}`,
            paddingLeft: "16px",
          }}
        >
          <div style={{ display: "flex" }}>
            <span style={{ width: "105px", fontWeight: 700, color: "#1e0836" }}>Venue</span>
            <span style={{ marginRight: "8px" }}>:</span>
            <b style={{ color: "#111", fontWeight: 800 }}>{q.venue || "—"}</b>
          </div>
          <div style={{ display: "flex" }}>
            <span style={{ width: "105px", fontWeight: 700, color: "#1e0836" }}>Event Date</span>
            <span style={{ marginRight: "8px" }}>:</span>
            <b style={{ color: t.primary, fontWeight: 800 }}>{q.event_date || q.date || "—"}</b>
          </div>
          <div style={{ display: "flex" }}>
            <span style={{ width: "105px", fontWeight: 700, color: "#1e0836" }}>No. of Guests</span>
            <span style={{ marginRight: "8px" }}>:</span>
            <b style={{ color: "#111", fontWeight: 800 }}>{q.guest_count} Guests</b>
          </div>
          {q.meal_time && (
            <div style={{ display: "flex" }}>
              <span style={{ width: "105px", fontWeight: 700, color: "#1e0836" }}>Meal Session</span>
              <span style={{ marginRight: "8px" }}>:</span>
              <b style={{ color: t.primary, fontWeight: 800 }}>{q.meal_time}</b>
            </div>
          )}
        </div>
      </div>

      {/* ============================================================
          MENU ITEMS & PRICING TABLE (Theme Styled)
      ============================================================ */}
      {(() => {
        const hasItemPrices = q.categories.some((cat) =>
          cat.items.some((it) => it.price && it.price.trim() !== "" && it.price.trim() !== "-")
        );
        const showPriceCol = q.show_prices !== undefined ? q.show_prices : hasItemPrices;

        return (
          <div
            style={{
              border: `1.5px solid ${t.tableBorder}`,
              position: "relative",
              zIndex: 1,
              marginBottom: "12px",
              background: t.tableBg,
            }}
          >
            {/* Main Header Bar */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: showPriceCol ? "1.2fr 180px 140px" : "1fr 220px",
                background: t.primary,
                color: t.primaryText,
                fontWeight: 800,
                fontSize: "13px",
                letterSpacing: "1px",
              }}
            >
              <div
                style={{
                  padding: "7px 14px",
                  textAlign: "left",
                  borderRight: "1.5px solid rgba(255, 255, 255, 0.4)",
                }}
              >
                MENU ITEM / DISH
              </div>
              <div
                style={{
                  padding: "7px 14px",
                  textAlign: "right",
                  borderRight: showPriceCol ? "1.5px solid rgba(255, 255, 255, 0.4)" : "none",
                }}
              >
                QUANTITY / WEIGHT
              </div>
              {showPriceCol && (
                <div style={{ padding: "7px 10px", textAlign: "center" }}>PRICE (₹)</div>
              )}
            </div>

            {/* Category Rows and Items */}
            {q.categories.map((cat, catIdx) => {
              const isTwoColumn = cat.layout === "two-column" || cat.category.includes("SETTING");
              const half = Math.ceil(cat.items.length / 2);
              const col1Items = isTwoColumn ? cat.items.slice(0, half) : cat.items;
              const col2Items = isTwoColumn ? cat.items.slice(half) : [];

              return (
                <div key={cat.id || catIdx} style={{ borderBottom: `1px solid ${t.tableBorder}` }}>
                  {/* Category Header Banner */}
                  <div
                    style={{
                      background: t.primary,
                      color: t.primaryText,
                      padding: "4px 14px",
                      fontWeight: 800,
                      fontSize: "12px",
                      letterSpacing: "1px",
                      textTransform: "uppercase",
                    }}
                  >
                    {cat.category}
                  </div>

                  {/* Items Display */}
                  {showPriceCol ? (
                    /* 3-Column Layout: Items, Quantity, Price */
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      {cat.items.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1.2fr 180px 140px",
                            borderBottom: idx === cat.items.length - 1 ? "none" : `1px dashed ${t.dividerColor}`,
                            fontSize: "12px",
                          }}
                        >
                          <div style={{ padding: "5px 14px", fontWeight: 600, borderRight: `1.5px solid ${t.tableBorder}` }}>
                            • {item.name}
                          </div>
                          <div
                            style={{
                              padding: "5px 14px",
                              fontWeight: 700,
                              color: "#1e0836",
                              textAlign: "right",
                              borderRight: `1.5px solid ${t.tableBorder}`,
                            }}
                          >
                            {item.quantity && item.quantity !== "-" ? item.quantity : "-"}
                          </div>
                          <div
                            style={{
                              padding: "5px 10px",
                              fontWeight: 700,
                              textAlign: "center",
                              color: t.primary,
                            }}
                          >
                            {item.price && item.price !== "-" ? `₹ ${item.price}` : "-"}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : isTwoColumn ? (
                    /* Clean 2-column layout for equipment/setting */
                    <div
                      style={{
                        padding: "7px 14px",
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "12px",
                        fontSize: "12px",
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column", gap: "3.5px" }}>
                        {col1Items.map((item, idx) => (
                          <div
                            key={item.id || idx}
                            style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
                          >
                            <span style={{ fontWeight: 600 }}>• {item.name}</span>
                            <span style={{ color: "#333", fontSize: "11px", fontWeight: 700 }}>
                              {item.quantity && item.quantity !== "-" ? item.quantity : ""}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "3.5px",
                          borderLeft: `1px dashed ${t.innerBorder}`,
                          paddingLeft: "12px",
                        }}
                      >
                        {col2Items.map((item, idx) => (
                          <div
                            key={item.id || idx}
                            style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
                          >
                            <span style={{ fontWeight: 600 }}>• {item.name}</span>
                            <span style={{ color: "#333", fontSize: "11px", fontWeight: 700 }}>
                              {item.quantity && item.quantity !== "-" ? item.quantity : ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* Clean 2-Column Food Menu: Item Name on Left, Quantity/Weight on Right */
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      {cat.items.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1fr 220px",
                            padding: "4.5px 14px",
                            borderBottom: idx === cat.items.length - 1 ? "none" : `1px dashed ${t.dividerColor}`,
                            fontSize: "12px",
                            alignItems: "center",
                          }}
                        >
                          <span style={{ fontWeight: 600 }}>• {item.name}</span>
                          <span
                            style={{
                              fontWeight: 700,
                              color: "#1e0836",
                              fontSize: "11.5px",
                              textAlign: "right",
                            }}
                          >
                            {item.quantity || "-"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {/* TOTAL AMOUNT ROW */}
            {(() => {
              const total = Number(q.total_amount) || 0;

              return (
                <div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: showPriceCol ? "1fr 140px" : "1fr 220px",
                      background: t.totalBg,
                      color: t.primaryText,
                      fontWeight: 800,
                      fontSize: "13px",
                      letterSpacing: "1px",
                    }}
                  >
                    <div
                      style={{
                        padding: "7px 14px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        borderRight: "1.5px solid rgba(255, 255, 255, 0.4)",
                        letterSpacing: "1px",
                      }}
                    >
                      <span style={{ fontWeight: 900 }}>TOTAL AMOUNT</span>
                    </div>
                    <div
                      style={{
                        padding: "7px 14px",
                        textAlign: "center",
                        fontSize: "15px",
                        color: t.totalTextColor,
                        fontWeight: 900,
                      }}
                    >
                      {total > 0 ? `₹ ${total.toLocaleString("en-IN")}` : "-"}
                    </div>
                  </div>

                  {(q.advance_amount || q.balance_amount) && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-around",
                        background: t.primary,
                        color: t.primaryText,
                        padding: "5px 14px",
                        fontSize: "11px",
                        fontWeight: 700,
                        borderTop: "1px solid rgba(255,255,255,0.2)",
                      }}
                    >
                      {q.advance_amount && (
                        <span>
                          Advance Paid:{" "}
                          <b style={{ color: "#86efac" }}>
                            ₹ {Number(q.advance_amount).toLocaleString("en-IN")}
                          </b>
                        </span>
                      )}
                      {q.balance_amount && (
                        <span>
                          Balance Due:{" "}
                          <b style={{ color: "#fca5a5" }}>
                            ₹ {Number(q.balance_amount).toLocaleString("en-IN")}
                          </b>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        );
      })()}

      {/* ============================================================
          TERMS & SIGNATURE FOOTER
      ============================================================ */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr",
          gap: "16px",
          position: "relative",
          zIndex: 1,
          padding: "6px 8px 4px 8px",
          fontSize: "11.5px",
        }}
      >
        {/* Left: Terms & Conditions */}
        <div style={{ borderRight: `1px solid ${t.innerBorder}`, paddingRight: "16px" }}>
          <div style={{ fontWeight: 800, color: t.primary, marginBottom: "4px", fontSize: "11.5px" }}>
            TERMS & CONDITIONS
          </div>
          <div style={{ width: "120px", height: "1px", background: t.accent, marginBottom: "6px" }} />
          <ul style={{ margin: 0, paddingLeft: "16px", color: "#333", lineHeight: 1.4 }}>
            <li>{q.terms || "Prices are subject to final guest count."}</li>
          </ul>
        </div>

        {/* Right: Signatures */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            paddingLeft: "10px",
            gap: "14px",
          }}
        >
          <div>
            <div
              style={{
                borderBottom: "1px solid #777",
                width: "100%",
                height: "14px",
                marginBottom: "3px",
              }}
            />
            <div style={{ textAlign: "center", fontSize: "11px", fontWeight: 700, color: "#444" }}>
              Customer Signature
            </div>
          </div>

          <div>
            <div
              style={{
                borderBottom: "1px solid #777",
                width: "100%",
                height: "14px",
                marginBottom: "3px",
              }}
            />
            <div style={{ textAlign: "center", fontSize: "11px", fontWeight: 700, color: "#444" }}>
              Authorized Signature
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================
          CENTER CALLIGRAPHY: "Thank You!" WITH FLOURISH EMBLEM
      ============================================================ */}
      <div
        style={{
          textAlign: "center",
          position: "relative",
          zIndex: 1,
          marginTop: "6px",
          paddingBottom: "2px",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "12px",
            fontFamily: "var(--font-sans, inherit)",
            fontSize: "22px",
            letterSpacing: "0.5px",
            color: t.primary,
            fontWeight: 800,
          }}
        >
          <span style={{ color: t.accent, fontSize: "14px" }}>✧ ──</span>
          Thank You!
          <span style={{ color: t.accent, fontSize: "14px" }}>── ✧</span>
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginTop: "1px" }}>
          <GoldFlourishFooter accent={t.accent} primary={t.primary} />
        </div>
      </div>
    </div>
  );
}

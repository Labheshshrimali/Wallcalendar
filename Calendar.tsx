"use client";

import { useState, useEffect, useCallback } from "react";
import {
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  format,
  isSameDay,
  isAfter,
  isBefore,
  addMonths,
  subMonths,
  getDay,
  isToday,
} from "date-fns";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Note {
  id: string;
  text: string;
  dateRange: string;
}

// ─── Holidays ─────────────────────────────────────────────────────────────────
const HOLIDAYS: Record<string, string> = {
  "2025-01-01": "New Year's Day",
  "2025-01-26": "Republic Day",
  "2025-03-17": "Holi",
  "2025-04-18": "Good Friday",
  "2025-08-15": "Independence Day",
  "2025-10-02": "Gandhi Jayanti",
  "2025-12-25": "Christmas",
  "2026-01-01": "New Year's Day",
  "2026-01-26": "Republic Day",
  "2026-03-06": "Holi",
  "2026-04-03": "Good Friday",
  "2026-04-09": "Today",
  "2026-08-15": "Independence Day",
  "2026-10-02": "Gandhi Jayanti",
  "2026-12-25": "Christmas",
};

// ─── Month images ─────────────────────────────────────────────────────────────
const MONTH_IMAGES: { url: string; credit: string }[] = [
  { url: "https://images.unsplash.com/photo-1483664852095-d6cc6870702d?w=800&q=80", credit: "Winter Peaks" },
  { url: "https://images.unsplash.com/photo-1518655048521-f130df041f66?w=800&q=80", credit: "Snowy Forest" },
  { url: "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?w=800&q=80", credit: "Spring Bloom" },
  { url: "https://images.unsplash.com/photo-1490750967868-88df5691166a?w=800&q=80", credit: "April Garden" },
  { url: "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=800&q=80", credit: "May Fields" },
  { url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80", credit: "Summer Mountain" },
  { url: "https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=800&q=80", credit: "July Sunset" },
  { url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80", credit: "August Beach" },
  { url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80", credit: "Autumn Road" },
  { url: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80", credit: "October Lake" },
  { url: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?w=800&q=80", credit: "November Night" },
  { url: "https://images.unsplash.com/photo-1544465544-1b71aee9dfa3?w=800&q=80", credit: "December Snow" },
];

// ─── DayCell ──────────────────────────────────────────────────────────────────
function DayCell({
  day, onClick, isStart, isEnd, isInRange, holiday, isDark,
}: {
  day: Date; onClick: () => void; isStart: boolean; isEnd: boolean;
  isInRange: boolean; holiday?: string; isDark: boolean;
}) {
  const today = isToday(day);
  const dow = getDay(day);
  const isWeekend = dow === 0 || dow === 6;

  let bg = "transparent";
  let textColor = isDark
    ? isWeekend ? "#f87171" : "#e2e8f0"
    : isWeekend ? "#e11d48" : "#1e293b";
  let ring = "";
  let scale = "";

  if (isStart || isEnd) {
    bg = "#1e293b";
    textColor = "#f8fafc";
    scale = "scale-105";
    if (isDark) bg = "#f8fafc", textColor = "#1e293b";
  } else if (isInRange) {
    bg = isDark ? "#334155" : "#e2e8f0";
    textColor = isDark ? "#cbd5e1" : "#475569";
  } else if (today) {
    bg = "#fef3c7";
    textColor = "#92400e";
    ring = "ring-2 ring-amber-400";
  }

  return (
    <div
      onClick={onClick}
      title={holiday}
      className={`relative flex flex-col items-center justify-center aspect-square rounded-lg cursor-pointer select-none transition-all duration-150 hover:opacity-80 ${scale} ${ring}`}
      style={{ background: bg, color: textColor }}
    >
      <span className="text-xs sm:text-sm font-medium leading-none">
        {format(day, "d")}
      </span>
      {holiday && (
        <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-rose-400" />
      )}
      {(isStart || isEnd) && (
        <span
          className="absolute -top-1 -right-1 text-[9px] font-bold rounded-full px-1 leading-tight"
          style={{ background: "#fbbf24", color: "#1e293b" }}
        >
          {isStart ? "S" : "E"}
        </span>
      )}
    </div>
  );
}

// ─── Notes Panel ──────────────────────────────────────────────────────────────
function NotesPanel({
  startDate, endDate, isDark,
}: {
  startDate: Date | null; endDate: Date | null; isDark: boolean;
}) {
  const [text, setText] = useState("");
  const [notes, setNotes] = useState<Note[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const s = localStorage.getItem("wcal-notes");
      if (s) setNotes(JSON.parse(s));
    } catch {}
  }, []);

  const rangeLabel =
    startDate && endDate
      ? `${format(startDate, "MMM d")} – ${format(endDate, "MMM d, yyyy")}`
      : startDate
      ? format(startDate, "MMM d, yyyy")
      : "No date selected";

  const save = () => {
    if (!text.trim()) return;
    const n: Note = { id: Date.now().toString(), text: text.trim(), dateRange: rangeLabel };
    const updated = [n, ...notes];
    setNotes(updated);
    localStorage.setItem("wcal-notes", JSON.stringify(updated));
    setText("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const del = (id: string) => {
    const updated = notes.filter((n) => n.id !== id);
    setNotes(updated);
    localStorage.setItem("wcal-notes", JSON.stringify(updated));
  };

  const inputBg = isDark ? "#1e293b" : "#f8fafc";
  const inputBorder = isDark ? "#334155" : "#e2e8f0";
  const mutedText = isDark ? "#94a3b8" : "#94a3b8";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: mutedText }}>
          Notes
        </span>
        <span className="flex-1 h-px" style={{ background: inputBorder }} />
        <span className="text-[10px] italic" style={{ color: mutedText }}>{rangeLabel}</span>
      </div>

      <textarea
        className="w-full rounded-lg p-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-slate-400 transition-all"
        style={{ background: inputBg, border: `1px solid ${inputBorder}`, color: isDark ? "#e2e8f0" : "#1e293b" }}
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add a note for this date range… (⌘+Enter to save)"
        onKeyDown={(e) => { if (e.key === "Enter" && e.metaKey) save(); }}
      />

      <div className="flex items-center justify-between">
        <span className="text-[10px]" style={{ color: mutedText }}>⌘+Enter to save</span>
        <button
          onClick={save}
          disabled={!text.trim()}
          className="px-4 py-1.5 rounded-lg text-xs font-semibold transition-all disabled:opacity-30"
          style={{ background: isDark ? "#f8fafc" : "#1e293b", color: isDark ? "#1e293b" : "#f8fafc" }}
        >
          {saved ? "✓ Saved!" : "Save Note"}
        </button>
      </div>

      {notes.length > 0 && (
        <div className="flex flex-col gap-1.5 max-h-28 overflow-y-auto mt-1">
          {notes.map((note) => (
            <div
              key={note.id}
              className="flex gap-2 items-start rounded-lg p-2.5"
              style={{ background: isDark ? "#292524" : "#fffbeb", border: `1px solid ${isDark ? "#44403c" : "#fde68a"}` }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-semibold mb-0.5" style={{ color: "#d97706" }}>{note.dateRange}</p>
                <p className="text-xs leading-snug break-words" style={{ color: isDark ? "#e2e8f0" : "#1e293b" }}>{note.text}</p>
              </div>
              <button
                onClick={() => del(note.id)}
                className="text-base leading-none flex-shrink-0 hover:text-rose-400 transition-colors"
                style={{ color: mutedText }}
              >×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const isDark = theme === "dark";
  const month = currentDate.getMonth();
  const monthImg = MONTH_IMAGES[month];
  const days = eachDayOfInterval({ start: startOfMonth(currentDate), end: endOfMonth(currentDate) });
  const firstDow = getDay(startOfMonth(currentDate));

  const handleClick = useCallback((day: Date) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day); setEndDate(null);
    } else {
      if (isAfter(day, startDate)) setEndDate(day);
      else if (isBefore(day, startDate)) { setEndDate(startDate); setStartDate(day); }
      else { setStartDate(day); setEndDate(null); }
    }
  }, [startDate, endDate]);

  const isInRange = (day: Date) =>
    startDate && endDate ? isAfter(day, startDate) && isBefore(day, endDate) : false;

  const rangeText = startDate && endDate
    ? `${format(startDate, "MMM d")} – ${format(endDate, "MMM d")}`
    : startDate ? `From ${format(startDate, "MMM d")}…` : null;

  const cardBg = isDark ? "#0f172a" : "#ffffff";
  const pageBg = isDark ? "#020617" : "#f1f0eb";
  const divider = isDark ? "#1e293b" : "#f1f5f9";
  const mutedText = isDark ? "#64748b" : "#94a3b8";

  return (
    <div
      className="min-h-screen flex items-center justify-center p-3 md:p-6 transition-colors duration-500"
      style={{ background: pageBg }}
    >
      {/* Theme toggle */}
      <button
        onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
        className="fixed top-4 right-4 z-50 px-3 py-1.5 rounded-full text-xs font-medium border transition-all"
        style={{
          background: isDark ? "#1e293b" : "#ffffff",
          color: isDark ? "#94a3b8" : "#64748b",
          borderColor: isDark ? "#334155" : "#e2e8f0",
        }}
      >
        {isDark ? "☀ Light" : "☾ Dark"}
      </button>

      {/* Card */}
      <div
        className="w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row transition-colors duration-500"
        style={{ background: cardBg, minHeight: 520 }}
      >
        {/* ── Image Panel ── */}
        <div className="relative w-full md:w-[38%] overflow-hidden" style={{ minHeight: 240 }}>
          {!imgLoaded && <div className="absolute inset-0 animate-pulse" style={{ background: "#cbd5e1" }} />}
          <img
            src={monthImg.url}
            alt={monthImg.credit}
            onLoad={() => setImgLoaded(true)}
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-700"
            style={{ opacity: imgLoaded ? 1 : 0 }}
          />
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.1) 50%, transparent 100%)" }} />

          {/* Month badge */}
          <div className="absolute top-4 left-4">
            <div className="rounded-xl px-3 py-2 shadow-lg backdrop-blur-sm" style={{ background: "rgba(255,255,255,0.92)" }}>
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: "#94a3b8" }}>
                {format(currentDate, "yyyy")}
              </p>
              <p className="text-2xl font-black leading-tight" style={{ color: "#0f172a" }}>
                {format(currentDate, "MMMM")}
              </p>
            </div>
          </div>

          {/* Spiral rings */}
          <div className="absolute top-0 right-0 flex flex-col items-center pt-3 pr-2 gap-3">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="w-4 h-4 rounded-full border-2" style={{ borderColor: "rgba(255,255,255,0.35)" }} />
            ))}
          </div>

          {/* Photo credit */}
          <p className="absolute bottom-2 right-3 text-[9px]" style={{ color: "rgba(255,255,255,0.5)" }}>
            {monthImg.credit} · Unsplash
          </p>
        </div>

        {/* ── Calendar Panel ── */}
        <div className="flex-1 flex flex-col p-5 md:p-6" style={{ color: isDark ? "#e2e8f0" : "#1e293b" }}>

          {/* Nav */}
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => { setCurrentDate(d => subMonths(d, 1)); setImgLoaded(false); }}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-lg font-bold transition-colors hover:opacity-70"
              style={{ background: isDark ? "#1e293b" : "#f1f5f9" }}
            >
              ‹
            </button>

            <div className="flex items-center gap-2">
              {rangeText && (
                <span className="text-xs px-2.5 py-1 rounded-full font-medium" style={{ background: isDark ? "#1e293b" : "#f1f5f9", color: mutedText }}>
                  {rangeText}
                </span>
              )}
              {(startDate || endDate) && (
                <button
                  onClick={() => { setStartDate(null); setEndDate(null); }}
                  className="text-xs hover:opacity-70 transition-opacity"
                  style={{ color: "#f87171" }}
                >
                  Clear
                </button>
              )}
            </div>

            <button
              onClick={() => { setCurrentDate(d => addMonths(d, 1)); setImgLoaded(false); }}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-lg font-bold transition-colors hover:opacity-70"
              style={{ background: isDark ? "#1e293b" : "#f1f5f9" }}
            >
              ›
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d, i) => (
              <div
                key={d}
                className="text-center text-[10px] font-bold uppercase tracking-wider py-1"
                style={{ color: i === 0 || i === 6 ? "#f87171" : mutedText }}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDow }).map((_, i) => <div key={`e-${i}`} />)}
            {days.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              return (
                <DayCell
                  key={key}
                  day={day}
                  onClick={() => handleClick(day)}
                  isStart={startDate ? isSameDay(day, startDate) : false}
                  isEnd={endDate ? isSameDay(day, endDate) : false}
                  isInRange={isInRange(day)}
                  holiday={HOLIDAYS[key]}
                  isDark={isDark}
                />
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center gap-1.5 mt-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            <span className="text-[10px]" style={{ color: mutedText }}>
              Holiday · Click to select · Click again to set range
            </span>
          </div>

          {/* Divider */}
          <div className="my-3 h-px" style={{ background: divider }} />

          {/* Notes */}
          <NotesPanel startDate={startDate} endDate={endDate} isDark={isDark} />
        </div>
      </div>
    </div>
  );
}

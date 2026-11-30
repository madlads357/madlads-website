"use client";

// The light/dark switch in the header (same as the Imperial dashboard's). The choice is kept in
// localStorage and put on <html data-theme> before paint (lib/theme.ts). Switching spreads the new
// theme out from the button in a circle (View Transitions), or swaps it at once where that API is
// missing or motion is reduced.
import { useEffect, useState } from "react";
import { THEME_KEY } from "@/lib/theme";

type Theme = "light" | "dark";

const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function ThemeToggle({ light }: { light: boolean }) {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => setTheme(current()), []);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = current() === "light" ? "dark" : "light";
    const apply = () => {
      if (next === "dark") document.documentElement.dataset.theme = "dark";
      else delete document.documentElement.dataset.theme;
      setTheme(next);
    };
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch { }

    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    doc
      .startViewTransition(apply)
      .ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 550, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => undefined);
  };

  const isLight = theme !== "dark";
  return (
    <button
      type="button"
      className={`theme-toggle grid size-11 shrink-0 place-items-center rounded-full ring-1 transition-colors md:size-12 ${light ? "ring-white/40 hover:bg-white/10" : "ring-line hover:ring-ink"
        }`}
      data-mode={theme ?? undefined}
      onClick={toggle}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      title={isLight ? "Dark mode" : "Light mode"}
    >
      {/* A sun that turns into a moon: the rays fold in and a second circle bites into the disc. */}
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <mask id="theme-moon">
          <rect width="24" height="24" fill="#fff" />
          <circle className="bite" cx="24" cy="2" r="7" fill="#000" />
        </mask>
        <g mask="url(#theme-moon)">
          <circle className="disc" cx="12" cy="12" r="5" fill="currentColor" />
        </g>
        <g className="rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={12 + Math.cos(a) * 8} y1={12 + Math.sin(a) * 8} x2={12 + Math.cos(a) * 10} y2={12 + Math.sin(a) * 10} />;
          })}
        </g>
      </svg>
    </button>
  );
}

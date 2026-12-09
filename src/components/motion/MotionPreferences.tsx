"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { startSparks } from "@/lib/motion/sparks";

const Motion = createContext({ off: true, system: false, toggle: () => {} });
const key = "hp-motion-off";

export function useMotionOff() {
  return useContext(Motion).off;
}

export function MotionPreferences({ children }: { children: ReactNode }) {
  const [system, setSystem] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const off = system || paused !== false;

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setSystem(media.matches);
    sync();
    media.addEventListener("change", sync);
    try { setPaused(localStorage.getItem(key) === "1"); }
    catch { setPaused(false); }
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.toggleAttribute("data-motion-off", off);
    root.toggleAttribute("data-motion-on", !off);
    const stop = off ? undefined : startSparks();
    return () => {
      stop?.();
      root.removeAttribute("data-motion-off");
      root.removeAttribute("data-motion-on");
    };
  }, [off]);

  function toggle() {
    if (system) return;
    setPaused(!paused);
    try { localStorage.setItem(key, paused ? "0" : "1"); }
    catch { /* Session-only preference when storage is unavailable. */ }
  }

  return <Motion.Provider value={{ off, system, toggle }}>{children}</Motion.Provider>;
}

export function MotionToggle() {
  const { off, system, toggle } = useContext(Motion);
  const label = system ? "Motion disabled by device settings" : off ? "Enable decorative motion" : "Disable decorative motion";
  const Icon = off ? Play : Pause;
  return (
    <button type="button" className="motion-toggle" onClick={toggle} disabled={system}
      title={label} aria-label={label}>
      <Icon size={16} aria-hidden />
    </button>
  );
}

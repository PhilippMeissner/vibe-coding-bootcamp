"use client";

import { useEffect, useState } from "react";

const EMOJIS = ["😎", "✨", "🚀", "🥳", "😍"];
const START_DELAY_MS = 2000; // Regen startet 2 Sek nach Seitenaufruf
const COUNT = 40; // Anzahl der Emojis
const SPREAD_S = 5; // über wie viele Sekunden die Emojis verteilt starten

type Drop = {
  id: number;
  emoji: string;
  left: number; // Position in vw
  size: number; // Schriftgröße in rem
  duration: number; // Fallzeit in s
  delay: number; // Startverzögerung in s
  rotate: number; // minimale Rotation in Grad
};

function createDrops(): Drop[] {
  return Array.from({ length: COUNT }, (_, i) => ({
    id: i,
    emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
    left: Math.random() * 100,
    size: 1.5 + Math.random() * 1.5,
    duration: 4 + Math.random() * 3,
    delay: Math.random() * SPREAD_S,
    rotate: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 10),
  }));
}

export default function EmojiRain() {
  const [drops, setDrops] = useState<Drop[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const start = setTimeout(() => setDrops(createDrops()), START_DELAY_MS);
    // Nach dem Regen wieder aufräumen
    const end = setTimeout(
      () => setDrops([]),
      START_DELAY_MS + (SPREAD_S + 7) * 1000
    );
    return () => {
      clearTimeout(start);
      clearTimeout(end);
    };
  }, []);

  if (drops.length === 0) return null;

  return (
    <div className="emoji-rain" aria-hidden="true">
      {drops.map((d) => (
        <span
          key={d.id}
          className="emoji-drop"
          style={
            {
              left: `${d.left}vw`,
              fontSize: `${d.size}rem`,
              animationDuration: `${d.duration}s`,
              animationDelay: `${d.delay}s`,
              "--emoji-rotate": `${d.rotate}deg`,
            } as React.CSSProperties
          }
        >
          {d.emoji}
        </span>
      ))}
    </div>
  );
}

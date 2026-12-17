"use client";

import { useEffect, useRef } from "react";

// Konfetti ohne zusätzliche Pakete: ein Canvas über der ganzen Seite.
// Startet beim Laden der Seite und bei jedem Klick (an der Klickposition).

const FARBEN = ["#6C8EF5", "#F5A623", "#F25C78", "#4CC9A6", "#FFD84D", "#9B6CF5"];

type Teilchen = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  groesse: number;
  farbe: string;
  winkel: number;
  dreh: number;
  leben: number;
};

export default function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Wer im System „Bewegung reduzieren“ eingestellt hat, bekommt kein Konfetti.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let teilchen: Teilchen[] = [];
    let frame = 0;

    const groesseAnpassen = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    groesseAnpassen();

    const explosion = (x: number, y: number, anzahl = 150) => {
      for (let i = 0; i < anzahl; i++) {
        const richtung = Math.random() * Math.PI * 2;
        const tempo = 4 + Math.random() * 8;
        teilchen.push({
          x,
          y,
          vx: Math.cos(richtung) * tempo,
          vy: Math.sin(richtung) * tempo - 6,
          groesse: 6 + Math.random() * 6,
          farbe: FARBEN[Math.floor(Math.random() * FARBEN.length)],
          winkel: Math.random() * Math.PI,
          dreh: (Math.random() - 0.5) * 0.3,
          leben: 180 + Math.random() * 60,
        });
      }
      if (!frame) frame = requestAnimationFrame(zeichnen);
    };

    const zeichnen = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      teilchen = teilchen.filter((t) => t.leben > 0 && t.y < canvas.height + 20);
      for (const t of teilchen) {
        t.vy += 0.25; // Schwerkraft
        t.vx *= 0.99; // Luftwiderstand
        t.x += t.vx;
        t.y += t.vy;
        t.winkel += t.dreh;
        t.leben -= 1;
        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.rotate(t.winkel);
        ctx.fillStyle = t.farbe;
        ctx.fillRect(-t.groesse / 2, -t.groesse / 4, t.groesse, t.groesse / 2);
        ctx.restore();
      }
      frame = teilchen.length ? requestAnimationFrame(zeichnen) : 0;
    };

    const beimKlick = (e: MouseEvent) => explosion(e.clientX, e.clientY, 80);

    // Beim Laden: Konfetti aus der Bildschirmmitte, leicht oberhalb
    explosion(window.innerWidth / 2, window.innerHeight / 3);

    window.addEventListener("resize", groesseAnpassen);
    window.addEventListener("click", beimKlick);
    return () => {
      window.removeEventListener("resize", groesseAnpassen);
      window.removeEventListener("click", beimKlick);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}

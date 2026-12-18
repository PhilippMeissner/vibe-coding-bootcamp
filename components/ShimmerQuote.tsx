"use client";

import { useEffect, useState } from "react";

const TIPP_TEMPO_MS = 70;
const START_VERZOEGERUNG_MS = 400;

export default function ShimmerQuote({ text }: { text: string }) {
  const zeichen = Array.from(text);
  const [sichtbar, setSichtbar] = useState(0);

  useEffect(() => {
    // Wer reduzierte Bewegung eingestellt hat, sieht das Motto sofort komplett.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSichtbar(zeichen.length);
      return;
    }

    setSichtbar(0);
    let intervall: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      intervall = setInterval(() => {
        setSichtbar((n) => {
          if (n >= zeichen.length) {
            clearInterval(intervall);
            return n;
          }
          return n + 1;
        });
      }, TIPP_TEMPO_MS);
    }, START_VERZOEGERUNG_MS);

    return () => {
      clearTimeout(start);
      clearInterval(intervall);
    };
  }, [text, zeichen.length]);

  const getippt = zeichen.slice(0, sichtbar).join("");
  const rest = zeichen.slice(sichtbar).join("");
  const fertig = sichtbar >= zeichen.length;

  return (
    <div className="text-center max-w-4xl">
      <div className="accent-bar mx-auto mb-8" />
      <p
        className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight"
        aria-label={`„${text}“`}
      >
        <span aria-hidden="true">
          <span className="shimmer-text">
            &bdquo;{getippt}
            {fertig && <>&ldquo;</>}
          </span>
          <span className="tipp-cursor" />
          {/* Unsichtbarer Rest hält den Platz frei, damit nichts springt */}
          <span className="invisible">
            {rest}
            {!fertig && <>&ldquo;</>}
          </span>
        </span>
      </p>
      <div className="accent-bar mx-auto mt-8" />
    </div>
  );
}

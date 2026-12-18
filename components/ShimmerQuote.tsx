"use client";

import { useState } from "react";

const COLORS = ["#FFFFFF", "#FFF3E0", "#E3F2FD", "#E8F5E9", "#F3E5F5", "#FFEBEE"];

export default function ShimmerQuote({ text }: { text: string }) {
  const [index, setIndex] = useState(0);

  const changeBackground = () => {
    const next = (index + 1) % COLORS.length;
    setIndex(next);
    document.body.style.background = COLORS[next];
  };

  return (
    <div className="text-center max-w-4xl">
      <div className="accent-bar mx-auto mb-8" />
      <p className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight shimmer-text">
        &bdquo;{text}&ldquo;
      </p>
      <div className="accent-bar mx-auto mt-8" />
      <button
        type="button"
        onClick={changeBackground}
        className="mt-8 rounded-lg px-6 py-3 font-semibold text-white bg-[var(--color-accent)] hover:opacity-90 transition"
      >
        Змінити колір фону
      </button>
    </div>
  );
}

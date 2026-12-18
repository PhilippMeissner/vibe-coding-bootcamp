"use client";

import { useState } from "react";

// Helle Farben, damit das Zitat immer gut lesbar bleibt
const COLORS = ["#FFFFFF", "#FDECEA", "#E8F4FD", "#EAF7EE", "#FFF8E1", "#F3E8FD"];

export default function BackgroundButton() {
  const [index, setIndex] = useState(0);

  function nextColor() {
    const next = (index + 1) % COLORS.length;
    setIndex(next);
    document.body.style.backgroundColor = COLORS[next];
  }

  return (
    <button
      type="button"
      onClick={nextColor}
      className="mt-10 rounded-full bg-[#E8503E] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d0402f] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8503E] focus-visible:ring-offset-2"
    >
      Hintergrund wechseln
    </button>
  );
}

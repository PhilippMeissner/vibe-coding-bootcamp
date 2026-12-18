"use client";

import { useState } from "react";

const COLORS = ["#FFFFFF", "#FFF4E6", "#E8F4FD", "#EAF7EE", "#F3EEFB"];

export default function BackgroundColorButton() {
  const [index, setIndex] = useState(0);

  function changeColor() {
    const next = (index + 1) % COLORS.length;
    setIndex(next);
    document.body.style.background = COLORS[next];
  }

  return (
    <button
      type="button"
      onClick={changeColor}
      className="mt-10 rounded-full bg-[#E8503E] px-6 py-3 text-base font-semibold text-white shadow-md transition hover:bg-[#d43f2e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8503E] focus-visible:ring-offset-2"
    >
      Hintergrundfarbe wechseln
    </button>
  );
}

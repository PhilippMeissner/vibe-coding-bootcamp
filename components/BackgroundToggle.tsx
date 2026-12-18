"use client";

import { useEffect, useState } from "react";

const COLORS = ["#FFFFFF", "#FFF4E6", "#E8F4FD", "#EEF9F0", "#F5EEFC"];

export default function BackgroundToggle() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    document.body.style.backgroundColor = COLORS[index];
  }, [index]);

  return (
    <button
      type="button"
      onClick={() => setIndex((i) => (i + 1) % COLORS.length)}
      className="mt-10 rounded-full border-2 border-[#E8503E] px-6 py-3 text-base font-semibold text-[#E8503E] transition-colors hover:bg-[#E8503E] hover:text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-[#E8503E]/30"
    >
      Hintergrundfarbe wechseln
    </button>
  );
}

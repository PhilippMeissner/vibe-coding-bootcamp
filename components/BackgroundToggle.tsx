"use client";

import { useEffect, useState } from "react";

export default function BackgroundToggle() {
  const [beige, setBeige] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("bg-beige", beige);
  }, [beige]);

  return (
    <button
      type="button"
      onClick={() => setBeige((b) => !b)}
      aria-pressed={beige}
      className="mt-10 px-5 py-2.5 rounded-full border border-gray-300 bg-white/70 text-sm font-medium text-[#1A1A2E] shadow-sm transition hover:border-[#E8503E] hover:text-[#E8503E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8503E] focus-visible:ring-offset-2"
    >
      {beige ? "⚪ Weißer Hintergrund" : "🟤 Beiger Hintergrund"}
    </button>
  );
}

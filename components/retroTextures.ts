// Alle Texturen des 80er-Zimmers werden hier per Canvas gezeichnet:
// Tapete, Boden, Poster und der Bildschirm der Spielkonsole.

function makeCanvas(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return { canvas, ctx };
}

// Kleiner Zufallsgenerator mit festem Startwert, damit die Muster
// bei jedem Laden gleich aussehen.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/* ── Tapete im Memphis-Stil ── */

export function makeWallpaper() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const rnd = seeded(1985);
  ctx.fillStyle = "#3a2a6b";
  ctx.fillRect(0, 0, 512, 512);

  const colors = ["#ff4fa3", "#27e0d0", "#ffd84a", "#ff8a3c", "#f4ecff"];
  // Raster mit etwas Versatz, damit sich nichts überlappt und die Kachel
  // nahtlos wiederholt werden kann.
  const cells = 5;
  const size = 512 / cells;
  for (let gx = 0; gx < cells; gx++) {
    for (let gy = 0; gy < cells; gy++) {
      const x = gx * size + size / 2 + (rnd() - 0.5) * 30;
      const y = gy * size + size / 2 + (rnd() - 0.5) * 30;
      const color = colors[Math.floor(rnd() * colors.length)];
      const kind = Math.floor(rnd() * 5);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rnd() * Math.PI * 2);
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      if (kind === 0) {
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(17, 13);
        ctx.lineTo(-17, 13);
        ctx.closePath();
        ctx.fill();
      } else if (kind === 1) {
        ctx.beginPath();
        for (let i = 0; i <= 4; i++) {
          const px = -24 + i * 12;
          const py = i % 2 === 0 ? -8 : 8;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      } else if (kind === 2) {
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.stroke();
      } else if (kind === 3) {
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.arc(i * 13, 0, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillRect(-13, -13, 26, 26);
        ctx.fillStyle = "#3a2a6b";
        ctx.fillRect(-6, -6, 12, 12);
      }
      ctx.restore();
    }
  }
  return canvas;
}

/* ── Holzboden ── */

export function makeFloor() {
  const { canvas, ctx } = makeCanvas(512, 512);
  const rnd = seeded(42);
  const plankH = 64;
  for (let row = 0; row < 512 / plankH; row++) {
    const offset = row % 2 === 0 ? 0 : 128;
    for (let col = -1; col < 3; col++) {
      const x = col * 256 + offset;
      const shade = 0.82 + rnd() * 0.3;
      ctx.fillStyle = `rgb(${Math.round(150 * shade)}, ${Math.round(
        96 * shade
      )}, ${Math.round(58 * shade)})`;
      ctx.fillRect(x, row * plankH, 256, plankH);
      ctx.strokeStyle = "rgba(40, 20, 10, 0.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, row * plankH, 256, plankH);
      // Maserung
      ctx.strokeStyle = "rgba(60, 30, 15, 0.18)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const y = row * plankH + 8 + rnd() * (plankH - 16);
        ctx.beginPath();
        ctx.moveTo(x + 6, y);
        ctx.lineTo(x + 250, y + (rnd() - 0.5) * 6);
        ctx.stroke();
      }
    }
  }
  return canvas;
}

/* ── Poster mit dem Namen ── */

export function makeNamePoster(name: string, pixelFont: string) {
  const W = 768;
  const H = 1024;
  const { canvas, ctx } = makeCanvas(W, H);

  // Himmel
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, "#12063a");
  sky.addColorStop(0.55, "#7a1fa0");
  sky.addColorStop(1, "#ff5fa2");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Sterne
  const rnd = seeded(7);
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 90; i++) {
    const r = rnd() * 1.8 + 0.4;
    ctx.globalAlpha = 0.4 + rnd() * 0.6;
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * H * 0.4, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Sonne mit Streifen
  const horizon = H * 0.62;
  const sunR = 210;
  const sunY = horizon - 70;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, W, horizon);
  ctx.clip();
  const sun = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
  sun.addColorStop(0, "#fff36b");
  sun.addColorStop(0.5, "#ff9a3c");
  sun.addColorStop(1, "#ff2f8e");
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(W / 2, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#a22a9c";
  for (let i = 0; i < 6; i++) {
    const y = sunY + 10 + i * 34;
    ctx.fillRect(W / 2 - sunR, y, sunR * 2, 6 + i * 3);
  }
  ctx.restore();

  // Boden mit Neon-Gitter
  ctx.fillStyle = "#0d0326";
  ctx.fillRect(0, horizon, W, H - horizon);
  ctx.strokeStyle = "#27e0d0";
  ctx.lineWidth = 2.5;
  ctx.shadowColor = "#27e0d0";
  ctx.shadowBlur = 8;
  for (let i = -14; i <= 14; i++) {
    ctx.beginPath();
    ctx.moveTo(W / 2 + i * 22, horizon);
    ctx.lineTo(W / 2 + i * 170, H);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const y = horizon + Math.pow(i / 8, 2.2) * (H - horizon);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // Name – große, schräge Chrom-Schrift
  const lines = name.toUpperCase().split(/\s+/).filter(Boolean);
  const fontFor = (px: number) =>
    `italic 900 ${px}px "Arial Black", Impact, "Helvetica Neue", sans-serif`;
  let size = 190;
  ctx.font = fontFor(size);
  while (
    size > 40 &&
    Math.max(...lines.map((l) => ctx.measureText(l).width)) > W - 110
  ) {
    size -= 4;
    ctx.font = fontFor(size);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lineH = size * 1.02;
  const blockTop = 190 - ((lines.length - 1) * lineH) / 2 + (lines.length > 1 ? 60 : 0);
  lines.forEach((line, i) => {
    const y = blockTop + i * lineH;
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.transform(1, -0.08, 0, 1, 0, 0);
    // Schatten
    ctx.fillStyle = "#1b0440";
    ctx.fillText(line, 8, 10);
    // Neon-Rand
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#ff2f8e";
    ctx.lineWidth = 16;
    ctx.shadowColor = "#ff2f8e";
    ctx.shadowBlur = 24;
    ctx.strokeText(line, 0, 0);
    ctx.shadowBlur = 0;
    // Chrom-Füllung
    const chrome = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
    chrome.addColorStop(0, "#ffffff");
    chrome.addColorStop(0.45, "#8fe9ff");
    chrome.addColorStop(0.5, "#2b2f8f");
    chrome.addColorStop(0.56, "#ffb3e2");
    chrome.addColorStop(1, "#ffffff");
    ctx.fillStyle = chrome;
    ctx.fillText(line, 0, 0);
    ctx.restore();
  });

  // Unterzeile
  ctx.font = `26px ${pixelFont}`;
  ctx.fillStyle = "#ffd84a";
  ctx.shadowColor = "#ff8a3c";
  ctx.shadowBlur = 12;
  ctx.fillText("VIBE CODING", W / 2, H - 120);
  ctx.fillText("BOOTCAMP", W / 2, H - 76);
  ctx.shadowBlur = 0;

  // Weißer Posterrand
  ctx.strokeStyle = "#f4ecff";
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, W - 18, H - 18);
  return canvas;
}

/* ── Bildschirm der Spielkonsole (wird laufend neu gezeichnet) ── */

export function makeConsoleScreen(motto: string, pixelFont: string) {
  const W = 512;
  const H = 400;
  const { canvas, ctx } = makeCanvas(W, H);
  const rnd = seeded(99);
  const stars = Array.from({ length: 40 }, () => ({
    x: rnd() * W,
    y: rnd() * H,
    speed: 10 + rnd() * 50,
  }));

  // Schriftgröße so wählen, dass das Motto in den Bildschirm passt.
  let layout: { size: number; lines: string[] } | null = null;
  const computeLayout = () => {
    for (let size = 40; size >= 12; size -= 2) {
      ctx.font = `${size}px ${pixelFont}`;
      const lines = wrapLines(ctx, motto, W - 70);
      const fits =
        lines.length * size * 1.5 <= 190 &&
        lines.every((l) => ctx.measureText(l).width <= W - 60);
      if (fits || size === 12) return { size, lines };
    }
    return { size: 12, lines: [motto] };
  };

  const draw = (time: number) => {
    if (!layout) layout = computeLayout();

    ctx.shadowBlur = 0;
    ctx.fillStyle = "#040818";
    ctx.fillRect(0, 0, W, H);

    // Sternenfeld
    ctx.fillStyle = "#8fe9ff";
    for (const s of stars) {
      const x = (s.x + time * s.speed) % W;
      ctx.fillRect(x, s.y, 3, 3);
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Kopfzeile
    ctx.font = `18px ${pixelFont}`;
    ctx.fillStyle = "#27e0d0";
    ctx.shadowColor = "#27e0d0";
    ctx.shadowBlur = 10;
    ctx.fillText("1UP  MOTTO  HI-SCORE", W / 2, 44);

    // Motto
    const { size, lines } = layout;
    ctx.font = `${size}px ${pixelFont}`;
    const lineH = size * 1.5;
    const top = H / 2 - ((lines.length - 1) * lineH) / 2;
    lines.forEach((line, i) => {
      const y = top + i * lineH + Math.sin(time * 2 + i) * 3;
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ff2f8e";
      ctx.fillText(line, W / 2 + 3, y + 3);
      ctx.fillStyle = "#ffe14a";
      ctx.shadowColor = "#ffb03c";
      ctx.shadowBlur = 14;
      ctx.fillText(line, W / 2, y);
    });

    // Blinkende Fußzeile
    if (Math.floor(time * 1.6) % 2 === 0) {
      ctx.font = `20px ${pixelFont}`;
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 8;
      ctx.fillText("PRESS START", W / 2, H - 48);
    }
    ctx.shadowBlur = 0;

    // Scanlines und Rahmen
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);
    ctx.strokeStyle = "#ff2f8e";
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, W - 20, H - 20);
  };

  return { canvas, draw };
}

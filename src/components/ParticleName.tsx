import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

type Dot = { x: number; y: number; tx: number; ty: number; vx: number; vy: number; c: string };

/** Draws each line of text as particles that assemble, then scatter away from the pointer. */
const ParticleName = ({ lines }: { lines: string[] }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const text = lines.join("\n");

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;
    const words = text.split("\n");
    const css = getComputedStyle(document.documentElement);
    const colors = [css.getPropertyValue("--ink").trim(), css.getPropertyValue("--cobalt").trim()];
    const font = (s: number) => `800 ${s}px 'Bricolage Grotesque', sans-serif`;
    let dots: Dot[] = [];
    let w = 0, h = 0, size = 2, frame = 0, visible = true, alive = true;
    const mouse = { x: -999, y: -999 };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        if (!reduce) {
          const dx = d.x - mouse.x, dy = d.y - mouse.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 70) {
            const force = (70 - dist) / 70;
            d.vx += (dx / dist) * force * 4;
            d.vy += (dy / dist) * force * 4;
          }
          d.vx = (d.vx + (d.tx - d.x) * 0.04) * 0.84;
          d.vy = (d.vy + (d.ty - d.y) * 0.04) * 0.84;
          d.x += d.vx;
          d.y += d.vy;
        }
        ctx.fillStyle = d.c;
        ctx.fillRect(d.x, d.y, size, size);
      }
    };

    const loop = () => {
      draw();
      frame = visible ? requestAnimationFrame(loop) : 0;
    };

    const build = () => {
      if (!alive) return;
      w = canvas.clientWidth;
      if (!w) return;
      ctx.font = font(100);
      const widest = Math.max(...words.map((t) => ctx.measureText(t).width));
      const fs = Math.min((100 * (w - 8)) / widest, 144);
      h = Math.ceil(fs * words.length + fs * 0.25);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.height = `${h}px`;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = font(fs * dpr);
      ctx.textBaseline = "top";
      words.forEach((t, i) => {
        ctx.fillStyle = i ? "#00f" : "#000";
        ctx.fillText(t, 0, i * fs * dpr);
      });
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const gap = fs < 80 ? 3 : 4;
      size = gap - 1.2;
      dots = [];
      for (let y = 0; y < h; y += gap) {
        for (let x = 0; x < w; x += gap) {
          const i = (Math.floor(y * dpr) * canvas.width + Math.floor(x * dpr)) * 4;
          if (data[i + 3] < 128) continue;
          dots.push({
            x: reduce ? x : Math.random() * w,
            y: reduce ? y : Math.random() * h,
            tx: x, ty: y, vx: 0, vy: 0,
            c: colors[data[i + 2] > 128 ? 1 : 0],
          });
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => { mouse.x = mouse.y = -999; };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !reduce && !frame) loop();
    });
    let lastWidth = 0;
    const ro = new ResizeObserver(() => {
      if (canvas.clientWidth !== lastWidth) {
        lastWidth = canvas.clientWidth;
        build();
      }
    });

    document.fonts.load(font(100)).catch(() => undefined).then(() => {
      if (!alive) return;
      build();
      ro.observe(canvas);
      lastWidth = canvas.clientWidth;
      io.observe(canvas);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    };
  }, [text, reduce]);

  return <canvas ref={ref} aria-hidden className="block w-full" style={{ touchAction: "pan-y" }} />;
};

export default ParticleName;

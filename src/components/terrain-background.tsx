"use client";

import { useEffect, useRef } from "react";

const SPACING = 0.32;
const ROWS = 150;
const Z_NEAR = 9;
const CAM_HEIGHT = 9;
const AMPLITUDE = 2.4;
const PEAK = 0.62;
const TRAVEL_SPEED = 1.1;
const MAX_POINTS = 60000;
const MAX_DPR = 1.5;

/** Normalised height in roughly [-1, 1]. */
function terrainHeight(x: number, z: number, t: number) {
  return (
    0.5 * Math.sin(x * 0.11 + z * 0.085 + t * 0.35) +
    0.32 * Math.sin(x * 0.045 - z * 0.13 + t * 0.22) +
    0.18 * Math.sin((x + z) * 0.22 - t * 0.5)
  );
}

/**
 * A field of points laid over a slowly rolling 3D landscape, projected with
 * a simple pinhole camera. The camera drifts forward, peaks catch the accent
 * colour.
 */
export function TerrainBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const fg = styles.getPropertyValue("--fg").trim() || "#eef0f5";
    const accent = styles.getPropertyValue("--accent").trim() || "#c6ff3d";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let frame = 0;
    const xs = new Float32Array(MAX_POINTS);
    const ys = new Float32Array(MAX_POINTS);
    const sizes = new Float32Array(MAX_POINTS);
    const alphas = new Float32Array(MAX_POINTS);
    const peaks = new Uint8Array(MAX_POINTS);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (time: number) => {
      const t = time / 1000;
      const travel = reduceMotion ? 0 : t * TRAVEL_SPEED;
      const offset = travel % SPACING;
      const firstRow = Math.floor(travel / SPACING);
      const focal = height * 0.85;
      const horizon = height * 0.2 - Math.min(window.scrollY, height) * 0.15;
      const cx = width / 2;
      const fade = Math.max(0.4, 1 - window.scrollY / (height * 1.4));

      ctx.clearRect(0, 0, width, height);

      let n = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        const z = Z_NEAR + r * SPACING - offset;
        const worldZ = (r + firstRow) * SPACING;
        const scale = focal / z;
        const depth = 1 - (z - Z_NEAR) / (ROWS * SPACING);
        const halfCols = Math.ceil((cx + 20) / scale / SPACING);
        for (let c = -halfCols; c <= halfCols && n < MAX_POINTS; c++) {
          const x = c * SPACING;
          const sx = cx + x * scale;
          const h = terrainHeight(x, worldZ, reduceMotion ? 0 : t);
          const sy = horizon + (CAM_HEIGHT - h * AMPLITUDE) * scale;
          if (sy < -20 || sy > height + 20) continue;

          xs[n] = sx;
          ys[n] = sy;
          sizes[n] = Math.min(2.4, Math.max(0.8, scale * 0.02));
          alphas[n] = depth * depth * 0.7 * fade;
          peaks[n] = h > PEAK ? 1 : 0;
          n++;
        }
      }

      for (const pass of [0, 1] as const) {
        ctx.fillStyle = pass ? accent : fg;
        for (let i = 0; i < n; i++) {
          if (peaks[i] !== pass) continue;
          ctx.globalAlpha = pass ? Math.min(1, alphas[i] * 1.6) : alphas[i];
          const s = sizes[i];
          ctx.fillRect(xs[i] - s / 2, ys[i] - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      if (reduceMotion) draw(0);
      else frame = requestAnimationFrame(loop);
    };

    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else start();
    };
    const onResize = () => {
      resize();
      if (reduceMotion) draw(0);
    };

    resize();
    start();
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    if (reduceMotion) window.addEventListener("scroll", onResize, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onResize);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <canvas ref={canvasRef} className="size-full" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--bg)_8%,transparent_45%,transparent_80%,rgb(7_8_11/0.5))]" />
    </div>
  );
}

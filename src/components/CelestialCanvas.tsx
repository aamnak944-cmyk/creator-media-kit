"use client";

import { useEffect, useRef } from "react";

interface Star3D {
  x: number;
  y: number;
  z: number;
  size: number;
  alpha: number;
  spriteIndex: number;
  twinkleOffset: number;
  isStreamStar: boolean;
}

interface Cloud3D {
  x: number;
  y: number;
  z: number;
  radius: number;
  alpha: number;
  spriteIndex: number;
  isDark: boolean;
  camZ: number;
}

function gaussianRandom(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function createStarSprite(hexColor: string): HTMLCanvasElement {
  const size = 32;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.25, hexToRgba(hexColor, 0.96));
  grad.addColorStop(0.54, hexToRgba(hexColor, 0.34));
  grad.addColorStop(1, hexToRgba(hexColor, 0));

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

function createCloudSprite(hexColor: string, isDarkDust = false): HTMLCanvasElement {
  const size = 160;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  if (isDarkDust) {
    grad.addColorStop(0, hexToRgba(hexColor, 0.95));
    grad.addColorStop(0.45, hexToRgba(hexColor, 0.58));
    grad.addColorStop(1, hexToRgba(hexColor, 0));
  } else {
    grad.addColorStop(0, hexToRgba(hexColor, 0.64));
    grad.addColorStop(0.38, hexToRgba(hexColor, 0.28));
    grad.addColorStop(0.72, hexToRgba(hexColor, 0.08));
    grad.addColorStop(1, hexToRgba(hexColor, 0));
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

export default function CelestialCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const starPalette = [
      "#F4F6FA", // 0: Snow-white Limitless core starlight
      "#B8D4F0", // 1: Muted Six Eyes glacial ice star
      "#A88BEB", // 2: Hollow Purple lavender star
      "#FFFFFF", // 3: Pure pinpoint star
      "#8C2346", // 4: Cursed Technique Reversal crimson star
    ];
    const starSprites = starPalette.map((hex) => createStarSprite(hex));

    const cloudDefinitions: Array<{ hex: string; dark: boolean }> = [
      { hex: "#321659", dark: false }, // 0: Deep Hollow Purple galactic body
      { hex: "#4B2382", dark: false }, // 1: Rich Hollow Purple spiral arm
      { hex: "#8C2346", dark: false }, // 2: Reversal Red inner-arm emission
      { hex: "#B8D4F0", dark: false }, // 3: Six Eyes glacial mist wisps
      { hex: "#F4F6FA", dark: false }, // 4: Snow-white Limitless core radiance
      { hex: "#050508", dark: true },  // 5: Unlimited Void dark dust rift
      { hex: "#0A0812", dark: true },  // 6: Deep shadow dust lane
    ];
    const cloudSprites = cloudDefinitions.map((c) => createCloudSprite(c.hex, c.dark));

    const stars: Star3D[] = [];
    const numArms = 4;
    const maxRadius = 1120;

    // 1. 3D Galactic Barred Bulge + 4 Spiral Arms (3,150 stars)
    for (let i = 0; i < 3150; i++) {
      const isBulge = i < 740;
      let r: number;
      let theta: number;
      let ySpread: number;
      let spriteIndex: number;

      if (isBulge) {
        r = Math.abs(gaussianRandom()) * 150;
        theta = Math.random() * Math.PI * 2;
        ySpread = gaussianRandom() * 66 * Math.exp(-r / 205);
        spriteIndex = Math.random() < 0.72 ? 0 : 1;
      } else {
        const isMajorArm = Math.random() < 0.68;
        const arm = isMajorArm ? (i % 2) * 2 : (i % 2) * 2 + 1;

        r = 65 + Math.pow(Math.random(), 0.74) * (maxRadius - 65);
        const spiralTwist = 2.55 * Math.log(1 + r / 115);
        const armSpread = gaussianRandom() * (0.19 + (r / maxRadius) * 0.24);
        theta = (arm * Math.PI * 2) / numArms + spiralTwist + armSpread;

        const diskThickness = 24 + (r / maxRadius) * 30;
        ySpread = gaussianRandom() * diskThickness;

        if (r < 250) {
          spriteIndex = Math.random() < 0.58 ? 0 : 4;
        } else if (Math.abs(armSpread) < 0.13) {
          const pick = Math.random();
          spriteIndex = pick < 0.36 ? 1 : pick < 0.7 ? 2 : pick < 0.9 ? 3 : 4;
        } else {
          spriteIndex = Math.random() < 0.55 ? 2 : 0;
        }
      }

      const barStretch = isBulge ? 1.32 : 1.08;

      stars.push({
        x: Math.cos(theta) * r * barStretch,
        y: ySpread,
        z: Math.sin(theta) * r,
        size: isBulge ? Math.random() * 2.1 + 0.9 : Math.random() * 2.3 + 0.75,
        alpha: isBulge ? Math.random() * 0.62 + 0.3 : Math.random() * 0.7 + 0.24,
        spriteIndex,
        twinkleOffset: Math.random() * Math.PI * 2,
        isStreamStar: false,
      });
    }

    // 2. Foreground 3D Fly-Through Zoom Stars (350 stars)
    for (let i = 0; i < 350; i++) {
      stars.push({
        x: (Math.random() - 0.5) * 1750,
        y: (Math.random() - 0.5) * 1050,
        z: Math.random() * 1550 - 380,
        size: Math.random() * 2.4 + 0.95,
        alpha: Math.random() * 0.58 + 0.22,
        spriteIndex: Math.floor(Math.random() * starSprites.length),
        twinkleOffset: Math.random() * Math.PI * 2,
        isStreamStar: true,
      });
    }

    // 3. 3D Volumetric Hollow Purple, Six Eyes Ice & Reversal Crimson Clouds (360 puffs)
    const clouds: Cloud3D[] = [];

    for (let i = 0; i < 46; i++) {
      const r = Math.abs(gaussianRandom()) * 125;
      const theta = Math.random() * Math.PI * 2;
      clouds.push({
        x: Math.cos(theta) * r * 1.28,
        y: gaussianRandom() * 32,
        z: Math.sin(theta) * r,
        radius: 170 + Math.random() * 130,
        alpha: 0.3 + Math.random() * 0.18,
        spriteIndex: i % 3 === 0 ? 1 : 4,
        isDark: false,
        camZ: 0,
      });
    }

    for (let i = 0; i < 314; i++) {
      const isMajorArm = i % 3 !== 0;
      const arm = isMajorArm ? (i % 2) * 2 : (i % 2) * 2 + 1;
      const r = 95 + Math.random() * 920;
      const spiralTwist = 2.55 * Math.log(1 + r / 115);
      const isDarkDust = i % 3 === 0;

      const armOffset = isDarkDust ? -0.13 + gaussianRandom() * 0.07 : gaussianRandom() * 0.17;
      const theta = (arm * Math.PI * 2) / numArms + spiralTwist + armOffset;

      let spriteIndex = 0;
      if (isDarkDust) {
        spriteIndex = Math.random() < 0.65 ? 5 : 6;
      } else if (r < 360) {
        spriteIndex = Math.random() < 0.65 ? 1 : 2;
      } else if (r < 740) {
        spriteIndex = Math.random() < 0.72 ? 1 : 3;
      } else {
        spriteIndex = Math.random() < 0.78 ? 0 : 3;
      }

      clouds.push({
        x: Math.cos(theta) * r * 1.08,
        y: gaussianRandom() * (isDarkDust ? 16 : 34),
        z: Math.sin(theta) * r,
        radius: isDarkDust ? 135 + Math.random() * 105 : 210 + Math.random() * 175,
        alpha: isDarkDust ? 0.58 + Math.random() * 0.24 : 0.34 + Math.random() * 0.18,
        spriteIndex,
        isDark: isDarkDust,
        camZ: 0,
      });
    }

    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };
    let targetScrollZoom = 0;
    let currentScrollZoom = 0;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      targetMouse.x = (e.clientX / width - 0.5) * 0.18;
      targetMouse.y = (e.clientY / height - 0.5) * 0.14;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      targetScrollZoom = progress * 380;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    let time = 0;

    const render = () => {
      time += 0.016;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.04;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.04;
      currentScrollZoom += (targetScrollZoom - currentScrollZoom) * 0.05;

      const continuousZoom = (time * 28) % 380;
      const cameraDistance = 900 - continuousZoom * 0.5 - currentScrollZoom;
      const fov = Math.min(width, height) * 0.96;

      const spinY = time * 0.05 + currentMouse.x;
      const tiltX = 0.64 + currentMouse.y;
      const rollZ = -0.42;

      const cosSpin = Math.cos(spinY);
      const sinSpin = Math.sin(spinY);
      const cosTilt = Math.cos(tiltX);
      const sinTilt = Math.sin(tiltX);
      const cosRoll = Math.cos(rollZ);
      const sinRoll = Math.sin(rollZ);

      const centerX = width * 0.5;
      const centerY = height * 0.47;

      const projectPoint = (px: number, py: number, pz: number) => {
        const x1 = px * cosSpin - pz * sinSpin;
        const z1 = px * sinSpin + pz * cosSpin;
        const y1 = py;

        const y2 = y1 * cosTilt - z1 * sinTilt;
        const z2 = y1 * sinTilt + z1 * cosTilt;
        const x2 = x1;

        const x3 = x2 * cosRoll - y2 * sinRoll;
        const y3 = x2 * sinRoll + y2 * cosRoll;

        const camZ = z2 + cameraDistance;
        return { x: x3, y: y3, camZ };
      };

      const visibleClouds: Cloud3D[] = [];
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        const p = projectPoint(c.x, c.y, c.z);
        if (p.camZ > 85 && p.camZ < 2350) {
          c.camZ = p.camZ;
          visibleClouds.push(c);
        }
      }

      visibleClouds.sort((a, b) => b.camZ - a.camZ);

      for (let i = 0; i < visibleClouds.length; i++) {
        const c = visibleClouds[i];
        const p = projectPoint(c.x, c.y, c.z);
        const scale = fov / p.camZ;
        const screenX = centerX + p.x * scale;
        const screenY = centerY + p.y * scale;
        const drawRadius = c.radius * scale;

        if (
          screenX + drawRadius < 0 ||
          screenX - drawRadius > width ||
          screenY + drawRadius < 0 ||
          screenY - drawRadius > height
        ) {
          continue;
        }

        const nearFade = Math.min(1, (p.camZ - 85) / 210);
        const farFade = Math.min(1, (2350 - p.camZ) / 480);

        ctx.globalCompositeOperation = c.isDark ? "source-over" : "screen";
        ctx.globalAlpha = c.alpha * nearFade * farFade;

        const sprite = cloudSprites[c.spriteIndex];
        ctx.drawImage(
          sprite,
          screenX - drawRadius,
          screenY - drawRadius,
          drawRadius * 2,
          drawRadius * 2
        );
      }

      ctx.globalCompositeOperation = "lighter";

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        let sx: number;
        let sy: number;
        let camZ: number;

        if (s.isStreamStar) {
          s.z -= 3.4 + currentScrollZoom * 0.009;
          if (s.z < -360) {
            s.z = 1200;
            s.x = (Math.random() - 0.5) * 1750;
            s.y = (Math.random() - 0.5) * 1050;
          }
          sx = s.x + currentMouse.x * 260;
          sy = s.y + currentMouse.y * 200;
          camZ = s.z + 400;
        } else {
          const p = projectPoint(s.x, s.y, s.z);
          sx = p.x;
          sy = p.y;
          camZ = p.camZ;
        }

        if (camZ <= 35 || camZ >= 2400) continue;

        const scale = fov / camZ;
        const screenX = centerX + sx * scale;
        const screenY = centerY + sy * scale;

        if (screenX < -20 || screenX > width + 20 || screenY < -20 || screenY > height + 20) {
          continue;
        }

        const closeBoost = camZ < 240 ? 1 + ((240 - camZ) / 240) * 1.45 : 1;
        const drawSize = Math.max(1.6, s.size * scale * 5.8 * closeBoost);

        const nearFade = Math.min(1, (camZ - 35) / 105);
        const farFade = Math.min(1, (2400 - camZ) / 450);
        const twinkle = 0.85 + 0.15 * Math.sin(time * 2.2 + s.twinkleOffset);

        ctx.globalAlpha = Math.min(1, s.alpha * nearFade * farFade * twinkle);
        const sprite = starSprites[s.spriteIndex];
        ctx.drawImage(
          sprite,
          screenX - drawSize * 0.5,
          screenY - drawSize * 0.5,
          drawSize,
          drawSize
        );
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050508]">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 47%, rgba(75, 35, 130, 0.34) 0%, rgba(24, 14, 46, 0.62) 50%, rgba(5, 5, 8, 0.97) 100%)",
        }}
      />
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
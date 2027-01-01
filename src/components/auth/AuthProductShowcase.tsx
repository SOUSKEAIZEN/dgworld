"use client";

import { useEffect, useRef, useState } from "react";
import {
  m,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { SmartProductImage } from "@/components/ui/SmartProductImage";

interface AuthProductShowcaseProps {
  mode: "login" | "signup";
}

interface ShowcaseItem {
  id: string;
  title: string;
  meta: string;
  family: string;
  src: string;
  floatClass: string;
  sheenDelay: string;
}

const SHOWCASE_ITEMS: readonly ShowcaseItem[] = [
  {
    id: "windows-11-pro",
    title: "Windows 11 Pro",
    meta: "Retail FPP",
    family: "Windows",
    src: "/images/products/windows-11-pro-fpp/windows-11-pro-fpp-01.webp",
    floatClass: "auth-float-a",
    sheenDelay: "0s",
  },
  {
    id: "office-home-business-2024",
    title: "Office H&B 2024",
    meta: "PC & Mac",
    family: "Microsoft Office",
    src: "/images/products/office-home-business-2024-fpp/office-home-business-2024-fpp-01.webp",
    floatClass: "auth-float-b",
    sheenDelay: "2.4s",
  },
  {
    id: "windows-server-2025",
    title: "Windows Server 2025",
    meta: "Datacenter",
    family: "Windows Server",
    src: "/images/products/windows-server-2025-datacenter-digital/windows-server-2025-datacenter-digital-01.webp",
    floatClass: "auth-float-c",
    sheenDelay: "4.6s",
  },
];

interface CardPose {
  x: number;
  y: number;
  scale: number;
  rotateY: number;
  rotateZ: number;
  zIndex: number;
  opacity: number;
  isPrimary: boolean;
}

const POSE_BY_MODE: Record<"login" | "signup", Record<string, CardPose>> = {
  login: {
    "windows-11-pro": {
      x: 0,
      y: -6,
      scale: 1,
      rotateY: 0,
      rotateZ: 0,
      zIndex: 30,
      opacity: 1,
      isPrimary: true,
    },
    "office-home-business-2024": {
      x: -126,
      y: 14,
      scale: 0.8,
      rotateY: 18,
      rotateZ: -9,
      zIndex: 20,
      opacity: 0.94,
      isPrimary: false,
    },
    "windows-server-2025": {
      x: 126,
      y: 16,
      scale: 0.78,
      rotateY: -18,
      rotateZ: 9,
      zIndex: 10,
      opacity: 0.92,
      isPrimary: false,
    },
  },
  signup: {
    "office-home-business-2024": {
      x: 0,
      y: -6,
      scale: 1,
      rotateY: 0,
      rotateZ: 0,
      zIndex: 30,
      opacity: 1,
      isPrimary: true,
    },
    "windows-11-pro": {
      x: 126,
      y: 14,
      scale: 0.8,
      rotateY: -17,
      rotateZ: 9,
      zIndex: 20,
      opacity: 0.94,
      isPrimary: false,
    },
    "windows-server-2025": {
      x: -126,
      y: 16,
      scale: 0.78,
      rotateY: 17,
      rotateZ: -9,
      zIndex: 10,
      opacity: 0.92,
      isPrimary: false,
    },
  },
};

const POSE_SPRING = {
  type: "spring" as const,
  stiffness: 250,
  damping: 26,
  mass: 0.85,
};

export function AuthProductShowcase({ mode }: AuthProductShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [finePointer, setFinePointer] = useState(false);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 150, damping: 24, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 150, damping: 24, mass: 0.6 });

  const stageRotateY = useTransform(smoothX, [-1, 1], [-6, 6]);
  const stageRotateX = useTransform(smoothY, [-1, 1], [4.5, -4.5]);
  const haloShiftX = useTransform(smoothX, [-1, 1], [-12, 12]);
  const haloShiftY = useTransform(smoothY, [-1, 1], [-9, 9]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  const interactiveParallax = finePointer && !prefersReducedMotion;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactiveParallax || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerX.set(Math.max(-1, Math.min(1, nx)));
    pointerY.set(Math.max(-1, Math.min(1, ny)));
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const poses = POSE_BY_MODE[mode];

  return (
    <>
      {/* Desktop Showcase: 3D layered floating showroom inside the emerald wing */}
      <div
        ref={stageRef}
        onPointerMove={interactiveParallax ? handlePointerMove : undefined}
        onPointerLeave={interactiveParallax ? handlePointerLeave : undefined}
        data-testid="auth-product-showcase"
        className="relative hidden lg:flex h-[248px] w-full items-center justify-center select-none"
        style={{ perspective: 1100 }}
      >
        {/* Soft depth halo tracking pointer smoothly */}
        <m.div
          aria-hidden="true"
          style={
            interactiveParallax
              ? { x: haloShiftX, y: haloShiftY }
              : undefined
          }
          className="pointer-events-none absolute h-44 w-56 rounded-full bg-[#97CFB8]/20 blur-3xl"
        />

        {/* Floor contact shadow under focal trio */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 h-5 w-60 rounded-full bg-[#05150E]/55 blur-md"
        />

        <m.div
          style={
            interactiveParallax
              ? {
                  rotateX: stageRotateX,
                  rotateY: stageRotateY,
                  transformStyle: "preserve-3d",
                }
              : { transformStyle: "preserve-3d" }
          }
          className="relative grid h-full w-full place-items-center"
        >
          {SHOWCASE_ITEMS.map((item) => {
            const pose = poses[item.id]!;
            return (
              <m.div
                key={item.id}
                initial={false}
                animate={{
                  x: pose.x,
                  y: pose.y,
                  scale: pose.scale,
                  rotateY: pose.rotateY,
                  rotateZ: pose.rotateZ,
                  opacity: pose.opacity,
                }}
                transition={
                  prefersReducedMotion ? { duration: 0.01 } : POSE_SPRING
                }
                style={{
                  gridArea: "1 / 1",
                  zIndex: pose.zIndex,
                }}
                className="will-change-transform"
              >
                <div
                  className={`${
                    prefersReducedMotion ? "" : item.floatClass
                  } auth-glass-card relative w-[196px] rounded-[20px] p-2.5`}
                >
                  {/* Specular top rim & animated light reflection sweep */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 top-0 h-[1px] rounded-full bg-gradient-to-r from-transparent via-white/75 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    style={{ animationDelay: item.sheenDelay }}
                    className="auth-glass-sheen pointer-events-none absolute inset-0 rounded-[20px]"
                  />

                  {/* Crisp Warm Ivory Artwork Frame (object-contain prevents cropping/stretching) */}
                  <div className="relative h-[142px] w-full overflow-hidden rounded-[13px] bg-[#FFFEFA] border border-[#0D2C1F]/8 shadow-[inset_0_1px_2px_rgba(13,44,31,0.04)]">
                    <SmartProductImage
                      src={item.src}
                      alt={`${item.title} (${item.meta}) software box`}
                      productName={item.title}
                      family={item.family}
                      edition={item.meta}
                      sizes="210px"
                      priority
                      className="!p-1.5"
                    />
                  </div>

                  {/* Restrained Primary Card Caption (hidden on behind cards so no overlapping labels) */}
                  <div
                    className={`mt-2 flex items-center justify-between gap-2 rounded-[9px] px-2 py-1 transition-opacity duration-200 ${
                      pose.isPrimary
                        ? "bg-[#092017]/84 opacity-100"
                        : "opacity-0 select-none"
                    }`}
                  >
                    <span className="truncate font-sans text-[11.5px] font-semibold tracking-[-0.01em] text-[#FFF9EB]">
                      {item.title}
                    </span>
                    <span className="shrink-0 font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#97CFB8]">
                      {item.meta}
                    </span>
                  </div>
                </div>
              </m.div>
            );
          })}
        </m.div>
      </div>

      {/* Compact Mobile/Tablet Showcase (< lg): mini layered trio without adding vertical overflow on 360x800 */}
      <div
        aria-hidden="true"
        className="relative flex lg:hidden h-[54px] w-[86px] shrink-0 items-center justify-center select-none"
      >
        <div className="absolute -translate-x-5 -rotate-6 scale-[0.82] rounded-[10px] border border-[#FFF9EB]/30 bg-[#FFF9EB]/12 p-1 shadow-md">
          <div className="relative h-9 w-9 overflow-hidden rounded-[6px] bg-[#FFFEFA]">
            <SmartProductImage
              src={
                mode === "login"
                  ? SHOWCASE_ITEMS[1]!.src
                  : SHOWCASE_ITEMS[2]!.src
              }
              alt=""
              productName="Microsoft software box"
              family="Software"
              sizes="44px"
              priority
              className="!p-0.5"
            />
          </div>
        </div>
        <div className="absolute translate-x-5 rotate-6 scale-[0.82] rounded-[10px] border border-[#FFF9EB]/30 bg-[#FFF9EB]/12 p-1 shadow-md">
          <div className="relative h-9 w-9 overflow-hidden rounded-[6px] bg-[#FFFEFA]">
            <SmartProductImage
              src={
                mode === "login"
                  ? SHOWCASE_ITEMS[2]!.src
                  : SHOWCASE_ITEMS[0]!.src
              }
              alt=""
              productName="Windows Server software box"
              family="Windows Server"
              sizes="44px"
              priority
              className="!p-0.5"
            />
          </div>
        </div>
        <div className="relative z-10 rounded-[11px] border border-white/45 bg-gradient-to-br from-white/25 to-white/10 p-1 shadow-[0_8px_18px_rgba(5,21,14,0.45)] backdrop-blur-sm">
          <div className="relative h-10 w-10 overflow-hidden rounded-[7px] bg-[#FFFEFA]">
            <SmartProductImage
              src={
                mode === "login"
                  ? SHOWCASE_ITEMS[0]!.src
                  : SHOWCASE_ITEMS[1]!.src
              }
              alt=""
              productName="Primary featured software box"
              family="Windows"
              sizes="48px"
              priority
              className="!p-0.5"
            />
          </div>
        </div>
      </div>
    </>
  );
}

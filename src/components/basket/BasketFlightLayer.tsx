"use client";

import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useBasketStore, type FlyingThumbnailEvent } from "@/stores/basket-store";
import { EDITORIAL_EASE } from "@/components/motion/MotionPrimitives";

function FlyingThumb({
  event,
  onDone,
}: {
  event: FlyingThumbnailEvent;
  onDone: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDone, 620);
    return () => clearTimeout(timer);
  }, [onDone]);

  const dx = event.targetX - event.startX;
  const dy = event.targetY - event.startY;
  // Curved arc control point lifted above the straight line
  const arcX = dx * 0.48;
  const arcY = Math.min(dy * 0.35, -48) - 42;

  return (
    <motion.div
      aria-hidden="true"
      initial={{
        x: event.startX,
        y: event.startY,
        scale: 1,
        opacity: 0.95,
      }}
      animate={{
        x: [event.startX, event.startX + arcX, event.targetX],
        y: [event.startY, event.startY + arcY, event.targetY],
        scale: [1, 0.72, 0.24],
        opacity: [0.95, 0.9, 0.12],
      }}
      transition={{
        duration: 0.56,
        times: [0, 0.45, 1],
        ease: EDITORIAL_EASE,
      }}
      style={{
        width: event.startWidth,
        height: event.startHeight,
      }}
      className="pointer-events-none fixed top-0 left-0 z-[300] overflow-hidden rounded-[14px] bg-[#FFFDF6] border border-[#227351]/30 shadow-lg"
    >
      {event.imageSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.imageSrc}
          alt=""
          className="h-full w-full object-contain p-1.5"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#DDE9DF] font-serif text-[12px] text-[#0D2C1F]">
          DG
        </div>
      )}
    </motion.div>
  );
}

export function BasketFlightLayer() {
  const prefersReducedMotion = useReducedMotion();
  const flyingEvents = useBasketStore((s) => s.flyingEvents);
  const dismissFlightEvent = useBasketStore((s) => s.dismissFlightEvent);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <>
      {flyingEvents.map((ev) => (
        <FlyingThumb
          key={ev.id}
          event={ev}
          onDone={() => dismissFlightEvent(ev.id)}
        />
      ))}
    </>
  );
}

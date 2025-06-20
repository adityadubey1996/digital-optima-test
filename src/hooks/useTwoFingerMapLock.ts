// src/hooks/useTwoFingerMapLock.ts
import { useEffect, useRef } from "react";
import { useMap } from "react-leaflet";

/**
 * Locks single-finger drags. Two fingers zoom/pan.
 * Works on iOS because we intercept touchmove in the CAPTURE phase.
 */
export function useTwoFingerMapLock(active = true) {
  const map = useMap();
  const overlayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!active) return;

    const container = map.getContainer();

    /* ------------ overlay helper ------------ */
    const showOverlay = () => {
      if (overlayRef.current) return;
      const div = document.createElement("div");
      div.className = "leaflet-twofinger-hint";
      div.textContent = "Use two fingers to move the map";
      container.appendChild(div);
      overlayRef.current = div;
      setTimeout(() => div.classList.add("fade"), 2500); // fades after 2.5 s
    };

    /* ------------ handlers ------------ */
    const handleStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        map.dragging.disable();
        map.touchZoom.disable();
        showOverlay();
      } else if (e.touches.length >= 2) {
        map.dragging.disable();   // keep pure drag off
        map.touchZoom.enable();   // Leaflet will pan a little while pinching
      }
    };

    const handleMove = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        // cancel browser scrolling *before* it scrolls
        e.preventDefault();
      }
    };

    const handleEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        map.dragging.disable();
        map.touchZoom.disable();
      }
    };

    /* -- REGISTER in CAPTURE phase, passive:false -- */
    container.addEventListener("touchstart", handleStart, {
      passive: false,
      capture: true,
    });
    container.addEventListener("touchmove", handleMove, {
      passive: false,
      capture: true,
    });
    container.addEventListener("touchend", handleEnd, { capture: true });
    container.addEventListener("touchcancel", handleEnd, { capture: true });

    // Lock immediately on mount
    map.dragging.disable();
    map.touchZoom.disable();

    return () => {
      container.removeEventListener("touchstart", handleStart, { capture: true });
      container.removeEventListener("touchmove", handleMove, { capture: true });
      container.removeEventListener("touchend", handleEnd, { capture: true });
      container.removeEventListener("touchcancel", handleEnd, { capture: true });
      map.dragging.enable();
      map.touchZoom.enable();
    };
  }, [active, map]);
}
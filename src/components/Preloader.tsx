"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

export default function Preloader() {
  const [count, setCount] = useState(0);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const duration = 1500;
    const startTime = performance.now();

    const frame = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = Math.round(progress * 100);
      setCount(eased);

      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        setTimeout(() => {
          setFading(true);
          setTimeout(() => {
            setVisible(false);
          }, 500);
        }, 150);
      }
    };

    const animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="loader"
      id="loader"
      style={{
        opacity: fading ? 0 : 1,
        transition: "opacity 0.5s ease",
        pointerEvents: fading ? "none" : "auto",
      }}
    >
      <div className="loader__inner">
        <div className="loader__logo-wrap">
          <Image
            src="/Logo.jpeg"
            alt="Artz Logo"
            width={84}
            height={84}
            className="loader__logo-img"
            priority
          />
        </div>
        <div className="loader__meta">
          <span className="loader__label">ARTZ · ATELIER</span>
          <span className="loader__count" id="loaderCount">
            {String(count).padStart(3, "0")}
          </span>
        </div>
        <div className="loader__bar">
          <span
            id="loaderBar"
            style={{ width: `${count}%`, transition: "width 0.05s linear" }}
          ></span>
        </div>
      </div>
      <div className="loader__curtain"></div>
    </div>
  );
}

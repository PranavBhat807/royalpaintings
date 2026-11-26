"use client";

import { useEffect, useState } from "react";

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
        <svg className="loader__mark" viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F1D9A3" />
              <stop offset="100%" stopColor="#D4AF6A" />
            </linearGradient>
          </defs>
          <circle
            className="loader__ring"
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="url(#goldGrad)"
            strokeWidth=".6"
            opacity=".4"
          />
          <path
            className="loader__leaf"
            d="M50 14c-14 14-20 26-20 38s6 24 20 34c14-10 20-22 20-34s-6-24-20-38z"
            fill="none"
            stroke="url(#goldGrad)"
            strokeWidth="1.2"
            style={{
              strokeDashoffset: Math.max(0, 200 - count * 2),
              transition: "stroke-dashoffset 0.05s linear",
            }}
          />
          <path
            className="loader__stem"
            d="M50 22v56"
            stroke="url(#goldGrad)"
            strokeWidth="1.2"
            style={{
              strokeDashoffset: Math.max(0, 60 - count * 0.6),
              transition: "stroke-dashoffset 0.05s linear",
            }}
          />
        </svg>
        <div className="loader__meta">
          <span className="loader__label">AURALEAF · ATELIER</span>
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

"use client";

import { useEffect, useState } from "react";

interface MetricItem {
  target: number;
  suffix?: string;
  label: string;
}

const METRICS: MetricItem[] = [
  { target: 42, label: "Originals\navailable" },
  { target: 2400, suffix: "+", label: "Works\nplaced" },
  { target: 7, label: "Years\nof practice" },
];

export default function HeroMetrics() {
  const [counts, setCounts] = useState<number[]>([0, 0, 0]);

  useEffect(() => {
    const duration = 1800;
    const start = performance.now();

    const frame = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setCounts(METRICS.map((m) => Math.round(m.target * ease)));

      if (progress < 1) {
        requestAnimationFrame(frame);
      }
    };

    const animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="hero__metrics">
      {METRICS.map((m, idx) => (
        <div key={idx} className="metric">
          <span className="metric__value">
            {counts[idx].toLocaleString("en-IN")}
            {m.suffix}
          </span>
          <span
            className="metric__label"
            dangerouslySetInnerHTML={{
              __html: m.label.replace("\n", "<br />"),
            }}
          />
        </div>
      ))}
    </div>
  );
}

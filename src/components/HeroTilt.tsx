"use client";

import { useRef, useState } from "react";
import Image from "next/image";

export default function HeroTilt() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ rotX: 0, rotY: 0, x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!sceneRef.current) return;
    const rect = sceneRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2); // -1 .. 1
    const dy = (e.clientY - cy) / (rect.height / 2); // -1 .. 1

    setTransform({
      rotY: dx * 10,
      rotX: -dy * 8,
      x: dx * 12,
      y: dy * 12,
    });
  };

  const handleMouseLeave = () => {
    setTransform({ rotX: 0, rotY: 0, x: 0, y: 0 });
  };

  return (
    <div
      ref={sceneRef}
      className="hero__right"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-tilt-scene
    >
      <div
        className="canvas-stack"
        style={{
          transform: `perspective(1200px) rotateX(${transform.rotX}deg) rotateY(${transform.rotY}deg) translate3d(${transform.x}px, ${transform.y}px, 0)`,
          transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div className="canvas-glow"></div>
        <figure className="canvas-frame">
          <Image
            src="/paint1.png"
            alt="Handmade abstract painting with ochre and rust tones in a studio"
            width={480}
            height={480}
            priority
          />
          <figcaption className="canvas-frame__caption">
            <span className="canvas-frame__num">N°&nbsp;014</span>
            <span className="canvas-frame__title">Amber Constellation</span>
          </figcaption>
        </figure>
      </div>

      <div className="hero__badge">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <defs>
            <path
              id="badgePath"
              d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0"
            />
          </defs>
          <text
            fontSize="7.5"
            fontWeight="600"
            letterSpacing="3.4"
            fill="currentColor"
          >
            <textPath href="#badgePath">
              ORIGINAL · HANDMADE · SIGNED · ONE OF ONE ·{" "}
            </textPath>
          </text>
        </svg>
        <span className="hero__badge-star">✦</span>
      </div>

      <span className="hero__orbit hero__orbit--a" aria-hidden="true"></span>
      <span className="hero__orbit hero__orbit--b" aria-hidden="true"></span>
    </div>
  );
}

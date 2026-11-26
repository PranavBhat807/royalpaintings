"use client";

import { useState } from "react";

interface HeartButtonProps {
  title: string;
  className?: string;
}

export default function HeartButton({
  title,
  className = "artwork__heart",
}: HeartButtonProps) {
  const [active, setActive] = useState(false);

  return (
    <button
      className={`${className} ${active ? "is-active" : ""}`}
      aria-label={`Add ${title} to wishlist`}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setActive((prev) => !prev);
      }}
      data-cursor="link"
    >
      <svg
        viewBox="0 0 24 24"
        fill={active ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
      </svg>
    </button>
  );
}

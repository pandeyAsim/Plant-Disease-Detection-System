import React from "react";

/**
 * LeafCheck's signature mark: a single leaf built from the same vein
 * pattern used as a background texture site-wide, so the logo reads
 * as an extension of the page rather than a separate sticker.
 */
export default function Logo({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M20 4C11 4 4 12 5 21c.6 5.6 4.8 10.4 10 12.5V38h2v-4.5c1.2-.1 2.4-.4 3.5-.8C29 30.6 35 24 35 15c0-6.1-6.7-11-15-11z"
        fill="currentColor"
      />
      <path
        d="M20 34V10M20 15l-6 5M20 15l6 5M20 22l-7 6M20 22l7 6"
        stroke="white"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}

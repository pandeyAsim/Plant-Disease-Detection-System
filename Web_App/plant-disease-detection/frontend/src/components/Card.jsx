import React from "react";

/** A consistent white surface with border/shadow, used across cards site-wide. */
export default function Card({ children, className = "", ...props }) {
  return (
    <div className={`card p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}

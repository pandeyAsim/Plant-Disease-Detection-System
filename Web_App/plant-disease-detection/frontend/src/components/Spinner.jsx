import React from "react";

/**
 * A simple spinning-leaf-ring loader.
 * size: "sm" | "md" | "lg"
 */
export default function Spinner({ size = "md", label }) {
  const sizes = { sm: "h-5 w-5 border-2", md: "h-10 w-10 border-4", lg: "h-16 w-16 border-4" };

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        className={`${sizes[size]} animate-spin rounded-full border-canopy-200 border-t-canopy-600`}
        role="status"
        aria-label={label || "Loading"}
      />
      {label && <p className="text-sm text-canopy-900/60">{label}</p>}
    </div>
  );
}

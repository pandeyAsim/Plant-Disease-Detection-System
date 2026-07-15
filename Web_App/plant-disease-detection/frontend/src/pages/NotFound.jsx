import React from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft } from "react-icons/fi";
import Logo from "../components/Logo.jsx";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <Logo className="h-12 w-12 text-canopy-300" />
      <h1 className="mt-6 font-display text-3xl font-semibold text-canopy-900">Page not found</h1>
      <p className="mt-2 text-canopy-900/60">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        <FiArrowLeft className="h-4 w-4" /> Back to home
      </Link>
    </div>
  );
}

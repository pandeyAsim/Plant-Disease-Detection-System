import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FiMenu, FiX, FiLogOut } from "react-icons/fi";
import toast from "react-hot-toast";

import Logo from "./Logo.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const navLinkClasses = ({ isActive }) =>
  `text-sm font-medium transition-colors ${
    isActive ? "text-canopy-700" : "text-canopy-900/70 hover:text-canopy-700"
  }`;

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/");
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-canopy-100 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 text-canopy-700" onClick={() => setMenuOpen(false)}>
          <Logo className="h-8 w-8" />
          <span className="font-display text-xl font-semibold tracking-tight">LeafCheck</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-8 md:flex">
          <NavLink to="/" className={navLinkClasses} end>Home</NavLink>
          {isAuthenticated && (
            <>
              <NavLink to="/predict" className={navLinkClasses}>Diagnose</NavLink>
              <NavLink to="/history" className={navLinkClasses}>History</NavLink>
              <NavLink to="/dashboard" className={navLinkClasses}>Dashboard</NavLink>
            </>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-sm text-canopy-900/70">
                Hi, {user?.full_name?.split(" ")[0]}
              </span>
              <button onClick={handleLogout} className="btn-secondary !px-4 !py-2">
                <FiLogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-secondary !px-4 !py-2">Log in</Link>
              <Link to="/register" className="btn-primary !px-4 !py-2">Get started</Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="p-2 text-canopy-700 md:hidden"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-canopy-100 bg-cream px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-4">
            <NavLink to="/" className={navLinkClasses} end onClick={() => setMenuOpen(false)}>Home</NavLink>
            {isAuthenticated && (
              <>
                <NavLink to="/predict" className={navLinkClasses} onClick={() => setMenuOpen(false)}>Diagnose</NavLink>
                <NavLink to="/history" className={navLinkClasses} onClick={() => setMenuOpen(false)}>History</NavLink>
                <NavLink to="/dashboard" className={navLinkClasses} onClick={() => setMenuOpen(false)}>Dashboard</NavLink>
              </>
            )}
            {isAuthenticated ? (
              <button onClick={handleLogout} className="btn-secondary w-full justify-center">
                <FiLogOut className="h-4 w-4" /> Logout
              </button>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link to="/login" className="btn-secondary w-full justify-center" onClick={() => setMenuOpen(false)}>Log in</Link>
                <Link to="/register" className="btn-primary w-full justify-center" onClick={() => setMenuOpen(false)}>Get started</Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

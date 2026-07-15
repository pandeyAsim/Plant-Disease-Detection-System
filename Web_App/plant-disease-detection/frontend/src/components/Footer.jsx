import React from "react";
import { Link } from "react-router-dom";
import { FiMail, FiGithub } from "react-icons/fi";
import Logo from "./Logo.jsx";

export default function Footer() {
  return (
    <footer className="border-t border-canopy-100 bg-canopy-900 text-canopy-50">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 text-white">
              <Logo className="h-7 w-7" />
              <span className="font-display text-lg font-semibold">LeafCheck</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-canopy-100/70">
              An academic project applying a convolutional neural network to
              diagnose plant leaf diseases from a single photo.
            </p>
          </div>

          <div>
            <h4 className="section-eyebrow text-canopy-200">Navigate</h4>
            <ul className="mt-3 space-y-2 text-sm text-canopy-100/80">
              <li><Link to="/" className="hover:text-white">Home</Link></li>
              <li><Link to="/predict" className="hover:text-white">Diagnose a leaf</Link></li>
              <li><Link to="/register" className="hover:text-white">Create an account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="section-eyebrow text-canopy-200">Project</h4>
            <p className="mt-3 text-sm text-canopy-100/80">
              Built as a minor project demonstrating a full-stack ML application:
              React, FastAPI, PostgreSQL, and a trained Keras CNN.
            </p>
            <div className="mt-4 flex gap-4 text-canopy-100/80">
              <a href="mailto:contact@leafcheck.app" aria-label="Email" className="hover:text-white">
                <FiMail className="h-5 w-5" />
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-white">
                <FiGithub className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-canopy-800 pt-6 text-xs text-canopy-100/50">
          © {new Date().getFullYear()} LeafCheck. Built for academic purposes.
        </div>
      </div>
    </footer>
  );
}

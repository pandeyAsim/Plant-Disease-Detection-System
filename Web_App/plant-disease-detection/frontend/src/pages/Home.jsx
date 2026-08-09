import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiUploadCloud,
  FiCpu,
  FiFileText,
  FiClock,
  FiShield,
  FiArrowRight,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";
import { getRandomGalleryImage } from "../services/predictionService";
import { resolveImageUrl } from "../utils/imageUrl";
import Card from "../components/Card.jsx";

const FEATURES = [
  {
    icon: FiCpu,
    title: "CNN-powered diagnosis",
    body: "A convolutional neural network trained on thousands of leaf images identifies the plant and disease from a single photo.",
  },
  {
    icon: FiFileText,
    title: "Actionable guidance",
    body: "Every result includes symptoms, likely causes, a treatment plan, and prevention steps — not just a label.",
  },
  {
    icon: FiClock,
    title: "Instant results",
    body: "Upload a photo and get a confidence-scored diagnosis in seconds, no lab equipment required.",
  },
  {
    icon: FiShield,
    title: "Your own record",
    body: "Every diagnosis is saved to your private history, so you can track a plant's condition over time.",
  },
];

const STEPS = [
  { stage: "Capture", detail: "Take a clear, well-lit photo of the affected leaf, top-down and in focus." },
  { stage: "Upload", detail: "Drop the photo into LeafCheck — JPG or PNG, up to 5MB." },
  { stage: "Diagnose", detail: "The model analyzes the leaf and returns the plant, disease, and confidence score." },
  { stage: "Act", detail: "Follow the treatment and prevention guidance to protect the rest of the crop." },
];

const DEFAULT_HERO = {
  filename: "leaf_sample.jpg",
  label: "Tomato — Early blight",
  confidence: 93,
};

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [heroImage, setHeroImage] = useState(null);
  const [heroLabel, setHeroLabel] = useState(null); // { label, confidence } once loaded

  // Pull one random uploaded leaf photo + its diagnosis for the hero
  // preview. Runs once per page load/refresh, so a different one shows
  // each time. Silently keeps the default placeholder text/gradient if
  // there are no predictions yet (e.g. a brand-new deployment) rather than
  // showing a broken image or blank label.
  useEffect(() => {
    let cancelled = false;
    getRandomGalleryImage()
      .then((data) => {
        if (cancelled) return;
        setHeroImage(resolveImageUrl(data.image_path));
        setHeroLabel({
          label: `${data.plant_name} — ${data.disease_name}`,
          confidence: Math.round(data.confidence),
        });
      })
      .catch(() => {
        /* no predictions yet -- keep the default placeholder */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const heroText = heroLabel ?? { label: DEFAULT_HERO.label, confidence: DEFAULT_HERO.confidence };

  return (
    <div>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden bg-canopy-900 text-white">
        <div className="absolute inset-0 bg-leaf-vein bg-repeat opacity-40" style={{ backgroundSize: "220px" }} />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-6 py-24 md:grid-cols-2 md:items-center md:py-32">
          <div className="animate-fade-up">
            <span className="section-eyebrow text-canopy-200">Plant disease detection, in one photo</span>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.1] tracking-tight md:text-5xl">
              Know what's wrong with your plant before it spreads.
            </h1>
            <p className="mt-5 max-w-md text-canopy-100/80">
              LeafCheck reads a leaf photo the way a plant pathologist would —
              trained on real disease data, returning a diagnosis with
              treatment and prevention steps in seconds.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to={isAuthenticated ? "/predict" : "/register"} className="btn-primary">
                {isAuthenticated ? "Diagnose a leaf" : "Get started free"} <FiArrowRight />
              </Link>
              <a href="#how-it-works" className="btn-secondary !border-white/30 !bg-transparent !text-white hover:!bg-white/10">
                See how it works
              </a>
            </div>
          </div>

          <div className="relative animate-fade-up [animation-delay:150ms]">
            <div className="mx-auto max-w-sm rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <div className="flex items-center gap-2 text-sm text-canopy-100/70">
                <FiUploadCloud className="h-4 w-4" /> {DEFAULT_HERO.filename}
              </div>
              <div className="mt-4 aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-canopy-700 to-canopy-500">
                {heroImage && (
                  <img
                    src={heroImage}
                    alt="Sample leaf diagnosis"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-canopy-100/70">Diagnosis</span>
                  <span className="font-semibold text-white">{heroText.label}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full origin-left animate-grow-in rounded-full bg-canopy-300"
                    style={{ width: `${heroText.confidence}%` }}
                  />
                </div>
                <div className="text-right text-xs text-canopy-100/60">{heroText.confidence}% confidence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-xl">
          <span className="section-eyebrow">What you get</span>
          <h2 className="mt-3 text-3xl font-semibold text-canopy-900">
            Everything past the diagnosis, too
          </h2>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="transition-shadow hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy-100 text-canopy-700">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg font-semibold text-canopy-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-canopy-900/65">{body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section id="how-it-works" className="bg-sage-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <span className="section-eyebrow">The process</span>
          <h2 className="mt-3 text-3xl font-semibold text-canopy-900">From leaf to diagnosis in four steps</h2>

          <div className="relative mt-14 grid gap-10 md:grid-cols-4">
            <div className="absolute left-0 right-0 top-6 hidden h-px bg-canopy-200 md:block" />
            {STEPS.map(({ stage, detail }, i) => (
              <div key={stage} className="relative">
                <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-4 border-sage-50 bg-canopy-600 font-display text-lg font-semibold text-white">
                  {i + 1}
                </div>
                <h3 className="mt-4 font-semibold text-canopy-900">{stage}</h3>
                <p className="mt-1 text-sm leading-relaxed text-canopy-900/65">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- About ---------------- */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <div>
            <span className="section-eyebrow">About this project</span>
            <h2 className="mt-3 text-3xl font-semibold text-canopy-900">
              A full-stack application built around a trained CNN
            </h2>
            <p className="mt-4 leading-relaxed text-canopy-900/70">
              LeafCheck was built as an academic minor project pairing a
              TensorFlow/Keras convolutional neural network with a production-style
              full-stack application: a FastAPI backend, PostgreSQL database, and a
              React frontend. The goal is to demonstrate a complete, working
              machine learning product, from a trained model to an authenticated
              user experience with saved history.
            </p>
          </div>
          <Card className="bg-canopy-900 text-white">
            <h3 className="font-display text-xl font-semibold">Tech stack</h3>
            <ul className="mt-4 space-y-2 text-sm text-canopy-100/80">
              <li>React (Vite) + Tailwind CSS on the frontend</li>
              <li>FastAPI + SQLAlchemy + JWT auth on the backend</li>
              <li>TensorFlow/Keras CNN for inference</li>
              <li>PostgreSQL for persistent storage</li>
            </ul>
          </Card>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="mx-auto max-w-6xl px-6 pb-20">
        <div className="rounded-3xl bg-canopy-600 px-8 py-14 text-center text-white">
          <h2 className="font-display text-3xl font-semibold">Ready to check a leaf?</h2>
          <p className="mx-auto mt-3 max-w-md text-canopy-50/85">
            Create a free account and get your first diagnosis in under a minute.
          </p>
          <Link
            to={isAuthenticated ? "/predict" : "/register"}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-canopy-700 transition-transform hover:scale-[1.02]"
          >
            {isAuthenticated ? "Diagnose a leaf" : "Create your account"} <FiArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
}

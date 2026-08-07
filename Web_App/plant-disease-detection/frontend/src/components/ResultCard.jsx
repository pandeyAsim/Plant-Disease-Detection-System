import React from "react";
import { FiActivity, FiAlertTriangle, FiHelpCircle, FiCheckCircle, FiShield } from "react-icons/fi";
import Card from "./Card.jsx";

const SECTIONS = [
  { key: "symptoms", label: "Symptoms", icon: FiAlertTriangle },
  { key: "causes", label: "Causes", icon: FiHelpCircle },
  { key: "treatment", label: "Treatment", icon: FiCheckCircle },
  { key: "prevention", label: "Prevention", icon: FiShield },
];

const FIELD_FALLBACKS = {
  description: "No description is currently available for this result.",
  symptoms: "No specific symptom information is currently available.",
  causes: "No specific cause information is currently available.",
  treatment: "No specific treatment information is currently available. Consider consulting a local agricultural specialist.",
  prevention: "No specific prevention information is currently available. Consider consulting a local agricultural specialist.",
};

/** Backend always sends real text now, but fall back gracefully rather than
 *  rendering a blank section if a field is ever empty/missing. */
function fieldText(disease, key) {
  const value = disease?.[key];
  return value && String(value).trim() ? value : FIELD_FALLBACKS[key];
}

/** Confidence color ramps from amber (low) to canopy green (high). */
function confidenceColor(confidence) {
  if (confidence >= 85) return "bg-canopy-600";
  if (confidence >= 60) return "bg-soil-400";
  return "bg-red-400";
}

export default function ResultCard({ result, imageUrl }) {
  const { disease, confidence } = result;
  const isHealthy = disease.disease_name.toLowerCase() === "healthy";

  return (
    <Card className="animate-fade-up !p-0 overflow-hidden">
      {imageUrl && (
        <img
          src={imageUrl}
          alt="Uploaded leaf"
          className="max-h-80 w-full object-contain bg-canopy-50"
        />
      )}
      <div className="p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-canopy-100 pb-5">
        <div>
          <span className="section-eyebrow">{disease.plant_name}</span>
          <h3 className="mt-1 font-display text-2xl font-semibold text-canopy-900">
            {isHealthy ? "Healthy leaf" : disease.disease_name}
          </h3>
        </div>
        <div className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white ${confidenceColor(confidence)}`}>
          <FiActivity className="h-4 w-4" /> {confidence}% confidence
        </div>
      </div>

      <p className="mt-5 leading-relaxed text-canopy-900/75">{fieldText(disease, "description")}</p>

      {!isHealthy && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {SECTIONS.map(({ key, label, icon: Icon }) => (
            <div key={key} className="rounded-xl bg-sage-50 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-canopy-800">
                <Icon className="h-4 w-4" /> {label}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-canopy-900/70">{fieldText(disease, key)}</p>
            </div>
          ))}
        </div>
      )}
      </div>
    </Card>
  );
}

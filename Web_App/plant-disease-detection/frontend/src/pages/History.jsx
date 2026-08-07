import React, { useEffect, useState } from "react";
import { FiTrash2, FiInbox } from "react-icons/fi";
import toast from "react-hot-toast";

import { getHistory, deletePrediction } from "../services/predictionService";
import { resolveImageUrl } from "../utils/imageUrl";
import Spinner from "../components/Spinner.jsx";
import Card from "../components/Card.jsx";

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function confidenceColor(confidence) {
  if (confidence >= 85) return "text-canopy-700 bg-canopy-100";
  if (confidence >= 60) return "text-soil-500 bg-soil-400/10";
  return "text-red-600 bg-red-50";
}

export default function History() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const data = await getHistory();
      setItems(data);
    } catch {
      toast.error("Couldn't load your history. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await deletePrediction(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast.success("Prediction deleted");
    } catch {
      toast.error("Couldn't delete this prediction. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div>
        <span className="section-eyebrow">Your records</span>
        <h1 className="mt-3 font-display text-3xl font-semibold text-canopy-900">Prediction history</h1>
        <p className="mt-2 text-canopy-900/60">Every diagnosis you've run, saved for reference.</p>
      </div>

      <div className="mt-10">
        {isLoading ? (
          <div className="py-16">
            <Spinner size="lg" label="Loading your history..." />
          </div>
        ) : items.length === 0 ? (
          <Card className="flex flex-col items-center gap-3 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-canopy-100 text-canopy-700">
              <FiInbox className="h-6 w-6" />
            </div>
            <p className="font-medium text-canopy-900">No predictions yet</p>
            <p className="max-w-xs text-sm text-canopy-900/60">
              Diagnose your first leaf to see it show up here.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <Card key={item.id} className="!p-0 overflow-hidden">
                {resolveImageUrl(item.image_path) && (
                  <img
                    src={resolveImageUrl(item.image_path)}
                    alt={item.disease_name}
                    className="h-40 w-full object-cover bg-canopy-50"
                  />
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-canopy-500">
                        {item.plant_name}
                      </p>
                      <h3 className="font-display text-base font-semibold text-canopy-900">
                        {item.disease_name}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                      aria-label="Delete prediction"
                      className="rounded-full p-2 text-canopy-400 transition-colors hover:bg-red-50 hover:text-red-500 disabled:opacity-50"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className={`rounded-full px-2.5 py-1 font-semibold ${confidenceColor(item.confidence)}`}>
                      {item.confidence}% confidence
                    </span>
                    <span className="text-canopy-900/50">{formatDate(item.prediction_date)}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

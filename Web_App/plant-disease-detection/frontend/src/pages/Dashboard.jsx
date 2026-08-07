import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiActivity, FiUser, FiMail, FiCalendar, FiArrowRight, FiPlusCircle } from "react-icons/fi";
import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext.jsx";
import { getHistory } from "../services/predictionService";
import { resolveImageUrl } from "../utils/imageUrl";
import Card from "../components/Card.jsx";
import Spinner from "../components/Spinner.jsx";

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Dashboard() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getHistory();
        setHistory(data);
      } catch {
        toast.error("Couldn't load your dashboard data.");
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const totalPredictions = history.length;
  const healthyCount = history.filter((h) => h.disease_name.toLowerCase() === "healthy").length;
  const recent = history.slice(0, 5);

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="section-eyebrow">Dashboard</span>
          <h1 className="mt-3 font-display text-3xl font-semibold text-canopy-900">
            Welcome back, {user?.full_name?.split(" ")[0]}
          </h1>
          <p className="mt-2 text-canopy-900/60">Here's a snapshot of your diagnosis activity.</p>
        </div>
        <Link to="/predict" className="btn-primary">
          <FiPlusCircle className="h-4 w-4" /> New diagnosis
        </Link>
      </div>

      {isLoading ? (
        <div className="py-16">
          <Spinner size="lg" label="Loading your dashboard..." />
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            <Card>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy-100 text-canopy-700">
                <FiActivity className="h-5 w-5" />
              </div>
              <p className="mt-4 text-3xl font-semibold text-canopy-900">{totalPredictions}</p>
              <p className="mt-1 text-sm text-canopy-900/60">Total predictions</p>
            </Card>
            <Card>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy-100 text-canopy-700">
                <FiActivity className="h-5 w-5" />
              </div>
              <p className="mt-4 text-3xl font-semibold text-canopy-900">{healthyCount}</p>
              <p className="mt-1 text-sm text-canopy-900/60">Healthy results</p>
            </Card>
            <Card>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy-100 text-canopy-700">
                <FiActivity className="h-5 w-5" />
              </div>
              <p className="mt-4 text-3xl font-semibold text-canopy-900">
                {totalPredictions - healthyCount}
              </p>
              <p className="mt-1 text-sm text-canopy-900/60">Diseases detected</p>
            </Card>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-canopy-900">Recent predictions</h2>
                <Link to="/history" className="flex items-center gap-1 text-sm font-semibold text-canopy-700 hover:underline">
                  View all <FiArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {recent.length === 0 ? (
                <Card className="mt-4 py-10 text-center text-sm text-canopy-900/60">
                  No predictions yet — <Link to="/predict" className="font-semibold text-canopy-700 hover:underline">diagnose your first leaf</Link>.
                </Card>
              ) : (
                <div className="mt-4 space-y-3">
                  {recent.map((item) => (
                    <Card key={item.id} className="flex items-center gap-4 !p-3">
                      {resolveImageUrl(item.image_path) && (
                        <img
                          src={resolveImageUrl(item.image_path)}
                          alt={item.disease_name}
                          className="h-14 w-14 shrink-0 rounded-lg object-cover bg-canopy-50"
                        />
                      )}
                      <div className="flex-1">
                        <p className="text-xs font-medium uppercase tracking-wide text-canopy-500">
                          {item.plant_name}
                        </p>
                        <p className="font-semibold text-canopy-900">{item.disease_name}</p>
                      </div>
                      <div className="text-right text-sm">
                        <p className="font-semibold text-canopy-700">{item.confidence}%</p>
                        <p className="text-xs text-canopy-900/50">{formatDate(item.prediction_date)}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h2 className="font-display text-xl font-semibold text-canopy-900">Profile</h2>
              <Card className="mt-4">
                <div className="space-y-4 text-sm">
                  <div className="flex items-center gap-3">
                    <FiUser className="h-4 w-4 text-canopy-500" />
                    <div>
                      <p className="text-canopy-900/50">Full name</p>
                      <p className="font-medium text-canopy-900">{user?.full_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <FiMail className="h-4 w-4 text-canopy-500" />
                    <div>
                      <p className="text-canopy-900/50">Email</p>
                      <p className="font-medium text-canopy-900">{user?.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <FiCalendar className="h-4 w-4 text-canopy-500" />
                    <div>
                      <p className="text-canopy-900/50">Member since</p>
                      <p className="font-medium text-canopy-900">
                        {user?.created_at ? formatDate(user.created_at) : "—"}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

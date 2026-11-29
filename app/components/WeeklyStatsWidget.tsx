"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

import WeeklyChart from "./WeeklyChart";

interface DayData {
  date: string;
  day: string;
  minutes: number;
}

export default function WeeklyStatsWidget({
  refreshTrigger,
}: {
  refreshTrigger: number;
}) {
  const [data, setData] = useState<DayData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/sessions/stats");
      if (res.ok) {
        const json = await res.json();
        setData(json.dailyData || []);
      }
    } catch (error) {
      console.error("Failed to fetch stats", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  return (
    <div className="flex h-full flex-col rounded-panel border border-line bg-surface p-6 shadow-card">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-title font-semibold text-text">Weekly progress</h3>
        <button
          type="button"
          aria-label="Refresh weekly progress"
          onClick={fetchStats}
          className={`inline-flex size-8 items-center justify-center rounded-card text-text-3 transition-colors hover:bg-surface-2 hover:text-text focus-visible:outline-none focus-visible:shadow-focus ${
            loading ? "animate-spin" : ""
          }`}
        >
          <RefreshCw className="size-4" />
        </button>
      </div>

      <div className="flex-1">
        {loading && data.length === 0 ? (
          <div className="flex h-full items-center justify-center text-body text-text-3">
            Loading…
          </div>
        ) : (
          <WeeklyChart data={data} bare />
        )}
      </div>
    </div>
  );
}

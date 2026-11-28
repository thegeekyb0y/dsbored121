"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface DayActivity {
  date: string;
  minutes: number;
}

interface ActivityInsights {
  currentStreak: number;
  longestStreak: number;
  longestStreakDate: string;
  mostActiveDay: string;
  mostActiveTime: string;
  mostStudiedSubject: string;
}

interface ActivityHeatmapProps {
  data: DayActivity[];
  insights: ActivityInsights;
}

export default function ActivityHeatmap({
  data,
  insights,
}: ActivityHeatmapProps) {
  const [hoveredDay, setHoveredDay] = useState<DayActivity | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Create a map for quick lookup
  const activityMap = new Map(data.map((d) => [d.date, d.minutes]));

  // Intensity is rendered with the brand ramp so the heatmap works in both
  // themes; level 0 is an empty day.
  const levelClasses = [
    "bg-surface-2",
    "bg-accent-brand/20",
    "bg-accent-brand/40",
    "bg-accent-brand/60",
    "bg-accent-brand/80",
    "bg-accent-brand",
  ];

  const getLevel = (minutes: number): number => {
    if (minutes <= 0) return 0;
    if (minutes < 60) return 1;
    if (minutes < 120) return 2;
    if (minutes < 180) return 3;
    if (minutes < 240) return 4;
    return 5;
  };

  const generateDays = () => {
    const days: { date: string; day: number; month: string }[] = [];
    const today = new Date();

    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      days.push({
        date: date.toISOString().split("T")[0],
        day: date.getDay(),
        month: date.toLocaleDateString("en-US", { month: "short" }),
      });
    }
    return days;
  };

  const days = generateDays();

  const weeks: (typeof days)[] = [];
  let currentWeek: typeof days = [];

  days.forEach((day, index) => {
    if (index === 0 && day.day !== 0) {
      for (let i = 0; i < day.day; i++) {
        currentWeek.push({ date: "", day: i, month: "" });
      }
    }

    currentWeek.push(day);

    if (day.day === 6 || index === days.length - 1) {
      weeks.push([...currentWeek]);
      currentWeek = [];
    }
  });

  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const monthMarkers: { month: string; weekIndex: number }[] = [];
  let lastMonth = "";
  weeks.forEach((week, weekIndex) => {
    const firstDay = week.find((d) => d.date !== "");
    if (firstDay && firstDay.month !== lastMonth) {
      monthMarkers.push({ month: firstDay.month, weekIndex });
      lastMonth = firstDay.month;
    }
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
      {/* Activity Timeline */}
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle className="text-title font-semibold text-text">
            Activity timeline
          </CardTitle>
          <CardDescription className="text-label text-text-3">
            Detailed view of study activity
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <div className="relative min-w-[600px]">
            {/* Month labels */}
            <div className="flex mb-3 ml-12 gap-4">
              {monthMarkers.map((marker, idx) => (
                <div
                  key={marker.month + idx}
                  className="text-mono font-medium text-text-3"
                >
                  {marker.month}
                </div>
              ))}
            </div>

            <div className="flex">
              {/* Day labels */}
              <div className="mr-3 flex flex-col gap-1.5 text-mono text-text-3">
                {dayLabels.map((label) => (
                  <div key={label} className="h-7 leading-7 w-10 text-left">
                    {label}
                  </div>
                ))}
              </div>

              {/* Heatmap grid */}
              <div className="flex gap-1.5">
                {weeks.map((week, weekIndex) => (
                  <div key={weekIndex} className="flex flex-col gap-1.5">
                    {week.map((day, dayIndex) => {
                      if (!day.date) {
                        return (
                          <div
                            key={dayIndex}
                            className="w-7 h-7 rounded-md bg-transparent"
                          />
                        );
                      }

                      const minutes = activityMap.get(day.date) || 0;

                      return (
                        <div
                          key={day.date}
                          role="img"
                          tabIndex={0}
                          aria-label={`${day.date}: ${minutes} minutes studied`}
                          className={`size-7 cursor-pointer rounded-[6px] transition-transform hover:scale-110 focus-visible:outline-none focus-visible:shadow-focus ${levelClasses[getLevel(minutes)]}`}
                          onMouseEnter={(e) => {
                            setHoveredDay({ date: day.date, minutes });
                            setMousePosition({ x: e.clientX, y: e.clientY });
                          }}
                          onMouseMove={(e) =>
                            setMousePosition({ x: e.clientX, y: e.clientY })
                          }
                          onMouseLeave={() => setHoveredDay(null)}
                          onFocus={() => setHoveredDay({ date: day.date, minutes })}
                          onBlur={() => setHoveredDay(null)}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap items-center gap-2 text-mono text-text-3 sm:gap-3">
              <span className="whitespace-nowrap">Less activity</span>

              <div className="flex gap-1.5">
                {levelClasses.map((className, index) => (
                  <div
                    key={index}
                    className={`size-4 rounded-[5px] border border-line ${className}`}
                  />
                ))}
              </div>

              <span className="whitespace-nowrap">More activity</span>
            </div>
          </div>

          {/* Tooltip */}
          {hoveredDay && (
            <div
              className="pointer-events-none fixed z-50 rounded-card border border-line bg-surface-3 px-3 py-2 text-mono text-text shadow-lift"
              style={{
                left: mousePosition.x + 10,
                top: mousePosition.y + 10,
              }}
            >
              <div className="font-semibold">
                {new Date(hoveredDay.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
              <div className="text-text-2 mt-1">
                {hoveredDay.minutes === 0
                  ? "No activity"
                  : `${Math.floor(hoveredDay.minutes / 60)}h ${
                      hoveredDay.minutes % 60
                    }m studied`}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Activity Insights */}
      <Card className="col-span-1 lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-title font-semibold text-text">
            Activity insights
          </CardTitle>
          <CardDescription className="text-label text-text-3">
            Patterns and trends in your studying
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Most Active Time */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">🕐</div>
              <div>
                <div className="text-sm text-text-3">Most Active Time</div>
                <div className="text-lg font-semibold text-text">
                  {insights.mostActiveTime || "Not enough data"}
                </div>
              </div>
            </div>
          </div>

          {/* Most Active Day */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">📅</div>
              <div>
                <div className="text-sm text-text-3">Most Active Day</div>
                <div className="text-xl font-semibold text-text ">
                  {insights.mostActiveDay || "Not enough data"}
                </div>
              </div>
            </div>
          </div>

          {/* Current Streak */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">⚡</div>
              <div className="flex-1">
                <div className="text-sm text-text-3">Current Streak</div>
                <div className="text-xl font-bold text-text">
                  {insights.currentStreak} days
                </div>
                {insights.currentStreak > 0 && (
                  <div className="text-xs text-warning">
                    Keep the momentum going!
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Longest Streak */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">🔥</div>
              <div className="flex-1">
                <div className="text-sm text-text-3">Longest Streak</div>
                <div className="text-xl font-bold text-text">
                  {insights.longestStreak} days
                </div>
                {insights.longestStreakDate && (
                  <div className="text-sm text-text-3 ">
                    Achieved on {insights.longestStreakDate}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Most Studied Subject */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="text-2xl">📚</div>
              <div>
                <div className="text-sm text-text-3">
                  Most Studied Subject
                </div>
                <div className="text-lg font-semibold text-text">
                  {insights.mostStudiedSubject || "Not enough data"}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

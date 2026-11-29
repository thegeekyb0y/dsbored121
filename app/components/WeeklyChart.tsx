"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

interface DayData {
  date: string;
  day: string;
  minutes: number;
}

interface WeeklyChartProps {
  data: DayData[];
  /** Render without the card shell, for use inside another surface. */
  bare?: boolean;
}

export default function WeeklyChart({ data, bare = false }: WeeklyChartProps) {
  const chartConfig = {
    minutes: {
      label: "Minutes",
      color: "var(--color-accent-brand)",
    },
  } satisfies ChartConfig;

  const chart = (
    <ChartContainer config={chartConfig} className={bare ? "h-56 w-full" : undefined}>
      <BarChart accessibilityLayer data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} tickMargin={10} axisLine={false} />
        <YAxis
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `${Math.floor(value / 60)}h`}
        />
        <ChartTooltip
          cursor={{ fill: "var(--surface-2)" }}
          content={
            <ChartTooltipContent
              formatter={(value) => {
                const hours = Math.floor(Number(value) / 60);
                const mins = Number(value) % 60;
                return `${hours}h ${mins}m`;
              }}
            />
          }
        />
        <Bar dataKey="minutes" fill="var(--color-minutes)" radius={0} />
      </BarChart>
    </ChartContainer>
  );

  if (bare) {
    return <div className="h-full w-full">{chart}</div>;
  }

  return (
    <Card className="bg-surface transition-colors duration-[var(--duration-ui)] hover:bg-surface-2">
      <CardHeader>
        <CardTitle>Weekly overview</CardTitle>
        <CardDescription>Last 7 days</CardDescription>
      </CardHeader>
      <CardContent>{chart}</CardContent>
    </Card>
  );
}

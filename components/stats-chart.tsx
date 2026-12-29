"use client";

import { Bar, BarChart, LabelList, XAxis, YAxis } from "recharts";
import { ChartContainer } from "@/components/ui/chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// Height of one bar row, in pixels. The skeleton uses it too.
export const CHART_ROW_HEIGHT = 38;

export function StatsChart({
  title,
  description,
  data,
  emptyMessage,
}: {
  title: string;
  description: string;
  data: { name: string; count: number; fill: string }[];
  emptyMessage: string;
}) {
  const isEmpty = data.every((item) => item.count === 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-semibold">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        ) : (
          <ChartContainer
            config={{}}
            role="img"
            aria-label={`${title}: ${data
              .map((item) => `${item.name} ${item.count}`)
              .join(", ")}`}
            // Redraws after the sidebar (200ms) stops moving, not while it moves.
            // Until then, overflow-hidden keeps the old width inside the card.
            debounce={250}
            className="aspect-auto w-full overflow-hidden text-sm"
            style={{ height: data.length * CHART_ROW_HEIGHT }}
          >
            {/* Nothing to select: every name and number is already shown */}
            <BarChart
              accessibilityLayer={false}
              data={data}
              layout="vertical"
              margin={{ top: 0, right: 32, bottom: 0, left: 0 }}
            >
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="name"
                width={76}
                // Lines the names up with the card title
                tick={{ textAnchor: "start", x: 0 }}
                tickLine={false}
                axisLine={false}
              />
              <Bar
                dataKey="count"
                barSize={24}
                // Without a tiny width, a bar with 0 gets no number
                minPointSize={0.01}
                radius={6}
                isAnimationActive={false}
              >
                <LabelList
                  dataKey="count"
                  position="right"
                  className="fill-foreground font-semibold"
                />
              </Bar>
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}

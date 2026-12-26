
import { useMemo, useState } from "react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface RevenueData {
  year: number;
  month: number;
  totalRevenue: number;
}

interface RevenueChartProps {
  data: RevenueData[];
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
];

export default function RevenueChart({ data }: RevenueChartProps) {

  const [selectedYear, setSelectedYear] = useState("2018");

  const years = useMemo(
    () => [...new Set(data.map(item => item.year))].sort(),
    [data]
  );

  const chartData = useMemo(() => {
    return data
      .filter(item => item.year === Number(selectedYear))
      .sort((a, b) => a.month - b.month)
      .map(item => ({
        month: MONTHS[item.month - 1],
        revenue: Number(item.totalRevenue),
      }));
  }, [data, selectedYear]);

  const formatRevenue = (value: number) =>
    `R$ ${(value / 1000000).toFixed(2)}M`;

  return (
    <div className="chart-card">

      <div className="chart-header">
        <div>
          <h3>Monthly Revenue</h3>
          <p>Revenue performance throughout the year</p>
        </div>

        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
        >
          {years.map(year => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={chartData}>

          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
          />

          <YAxis
            tickFormatter={formatRevenue}
            axisLine={false}
            tickLine={false}
          />

          <Tooltip
            formatter={(value) => [
              `R$ ${Number(value).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}`,
              "Revenue",
            ]}
          />

          <Line
            type="monotone"
            dataKey="revenue"
            stroke="#B0DB9C"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />

        </LineChart>
      </ResponsiveContainer>

    </div>
  );
}

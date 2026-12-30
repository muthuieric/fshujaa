"use client"

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { Card } from "@/components/ui/card";

const Chart = ({ data }: { data: { name: string; total: number }[] }) => {
  return (
    <Card className="p-4">
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data}>
          <XAxis
            dataKey="name"
            stroke="#4b5b6b"
            fontSize={12}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#4b5b6b"
            fontSize={12}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value) => `Ksh ${value}`}
          />
          <Tooltip />
          <Bar dataKey="total" fill="#f97316" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};

export default Chart;

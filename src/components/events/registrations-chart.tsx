"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

/** Registrations per day (bonus chart). */
export function RegistrationsChart({ data }: { data: { day: string; count: number }[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="regFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#f4f4f5" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#71717a" }} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#71717a" }} tickLine={false} axisLine={false} />
          <Tooltip formatter={(v) => [v, "Registrations"]} contentStyle={{ borderRadius: 10, border: "1px solid #e4e4e7", fontSize: 13, boxShadow: "0 8px 24px -12px rgb(0 0 0 / 0.2)" }} />
          <Area type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} fill="url(#regFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

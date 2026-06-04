import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppContext } from "@/context/AppContext";
import { entryDayKey, localDayKey } from "@/lib/date";

const CaloriesChart = () => {
  const { allActivityLogs, allFoodLogs } = useAppContext();

  const data = (() => {
    const out: Array<{ name: string; Intake: number; Burn: number }> = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const ds = localDayKey(d);
      const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
      const intake = allFoodLogs
        .filter((l) => entryDayKey(l.createdAt ?? l.date) === ds)
        .reduce((s, x) => s + x.calories, 0);
      const burn = allActivityLogs
        .filter((l) => entryDayKey(l.createdAt ?? l.date) === ds)
        .reduce((s, x) => s + (x.calories || 0), 0);
      out.push({ name: dayName, Intake: intake, Burn: burn });
    }
    return out;
  })();

  return (
    <div className="w-full h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12, fontWeight: 600 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: "hsl(var(--secondary))", opacity: 0.5 }}
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: 12,
              color: "hsl(var(--foreground))",
            }}
          />
          <Legend iconType="circle" wrapperStyle={{ paddingTop: 8, fontSize: 12 }} />
          <Bar dataKey="Intake" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} barSize={14} />
          <Bar dataKey="Burn" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} barSize={14} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CaloriesChart;

import { Layout } from "@/components/layout/Layout";
import {
  useGetDashboardStats,
  useGetWeeklyProgress,
  useGetSubjectBreakdown,
} from "@workspace/api-client-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, BarChart3, PieChart as PieIcon, Activity } from "lucide-react";

const COLORS = [
  "hsl(var(--primary))",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#06b6d4",
  "#ec4899",
];

const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

export default function Analytics() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: weekly, isLoading: weeklyLoading } = useGetWeeklyProgress();
  const { data: subjects, isLoading: subjectsLoading } = useGetSubjectBreakdown();

  const pieData = [
    { name: "Resolved", value: stats?.resolvedConfusions ?? 0, color: "#10b981" },
    { name: "Reviewing", value: stats?.reviewingConfusions ?? 0, color: "#f59e0b" },
    { name: "Unresolved", value: stats?.unresolvedConfusions ?? 0, color: "hsl(var(--primary))" },
  ].filter((d) => d.value > 0);

  return (
    <Layout title="Analytics" description="Deep insights into your learning patterns">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-6"
      >
        {/* Summary row */}
        <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Resolution Rate", value: `${stats?.resolutionRate ?? 0}%`, icon: TrendingUp, color: "text-emerald-400" },
            { label: "Weekly Added", value: stats?.weeklyAdded ?? 0, icon: BarChart3, color: "text-primary" },
            { label: "Weekly Resolved", value: stats?.weeklyResolved ?? 0, icon: Activity, color: "text-emerald-400" },
            { label: "Productivity Score", value: `${stats?.productivityScore ?? 0}/100`, icon: PieIcon, color: "text-amber-400" },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="rounded-xl border border-border bg-card p-5">
              {statsLoading ? (
                <Skeleton className="h-16" />
              ) : (
                <>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</span>
                    <Icon className={`w-4 h-4 ${color}`} />
                  </div>
                  <div className="text-2xl font-bold text-foreground tabular-nums">{value}</div>
                </>
              )}
            </div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly line chart */}
          <motion.div variants={item} className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-semibold text-foreground mb-1">Weekly Trend</h3>
            <p className="text-xs text-muted-foreground mb-5">Confusions added vs resolved over the week</p>
            {weeklyLoading ? (
              <Skeleton className="h-48 rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={weekly ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Line type="monotone" dataKey="added" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3, fill: "hsl(var(--primary))" }} name="Added" />
                  <Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} dot={{ r: 3, fill: "#10b981" }} name="Resolved" />
                  <Legend iconType="circle" iconSize={8} formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </motion.div>

          {/* Status pie */}
          <motion.div variants={item} className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-semibold text-foreground mb-1">Status Distribution</h3>
            <p className="text-xs text-muted-foreground mb-5">Breakdown by confusion status</p>
            {statsLoading ? (
              <Skeleton className="h-48 rounded-lg" />
            ) : pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Legend iconType="circle" iconSize={8} formatter={(value) => <span className="text-xs text-muted-foreground">{value}</span>} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
                No data yet
              </div>
            )}
          </motion.div>

          {/* Subject bar chart */}
          <motion.div variants={item} className="lg:col-span-2 rounded-xl border border-border bg-card p-6">
            <h3 className="font-semibold text-foreground mb-1">Subject Breakdown</h3>
            <p className="text-xs text-muted-foreground mb-5">Confusions per subject — resolved vs unresolved</p>
            {subjectsLoading ? (
              <Skeleton className="h-56 rounded-lg" />
            ) : subjects && subjects.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={subjects} barSize={18}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="subject" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "hsl(var(--foreground))",
                    }}
                  />
                  <Legend iconType="circle" iconSize={8} formatter={(value) => <span className="text-xs text-muted-foreground capitalize">{value}</span>} />
                  <Bar dataKey="resolved" fill="#10b981" name="Resolved" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="unresolved" fill="hsl(var(--primary))" name="Unresolved" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
                No subject data yet
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </Layout>
  );
}

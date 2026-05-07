import { useUser } from "@clerk/react";
import { Layout } from "@/components/layout/Layout";
import {
  useGetDashboardStats,
  useGetWeeklyProgress,
  useGetRecentActivity,
  useGetSubjectBreakdown,
} from "@workspace/api-client-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";
import {
  Brain,
  CheckCircle2,
  CircleDot,
  Flame,
  Zap,
  TrendingUp,
  AlertTriangle,
  Clock,
  Plus,
} from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } };

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  testId,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
  testId: string;
}) {
  return (
    <motion.div
      variants={item}
      data-testid={testId}
      className="relative rounded-xl border border-border bg-card p-5 overflow-hidden group hover:border-primary/30 transition-colors"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-100 transition-opacity`} />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
          <div className="p-1.5 rounded-lg bg-primary/10">
            <Icon className="w-4 h-4 text-primary" />
          </div>
        </div>
        <div className="text-3xl font-bold text-foreground tabular-nums">{value}</div>
        {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
      </div>
    </motion.div>
  );
}

function ActivityBadge({ type }: { type: string }) {
  if (type === "resolved") return <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/20 text-xs">Resolved</Badge>;
  if (type === "reviewing") return <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/20 text-xs">Reviewing</Badge>;
  return <Badge className="bg-primary/15 text-primary border-primary/20 text-xs">Added</Badge>;
}

// Safe coercion helpers — prevent crashes if API returns unexpected shapes
function toArray<T>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

export default function Dashboard() {
  const { user } = useUser();
  const { data: statsRaw, isLoading: statsLoading } = useGetDashboardStats();
  const { data: weeklyRaw, isLoading: weeklyLoading } = useGetWeeklyProgress();
  const { data: activityRaw, isLoading: activityLoading } = useGetRecentActivity();
  const { data: subjectsRaw, isLoading: subjectsLoading } = useGetSubjectBreakdown();

  // Coerce to safe types — guards against unexpected API response shapes
  const stats = statsRaw && typeof statsRaw === "object" && !Array.isArray(statsRaw) ? statsRaw : null;
  const weekly = toArray<{ day: string; added: number; resolved: number }>(weeklyRaw);
  const activity = toArray<{ id: number; type: string; confusionTitle: string; subject: string; timestamp: string }>(activityRaw);
  const subjects = toArray<{ subject: string; total: number; resolved: number; unresolved: number }>(subjectsRaw);

  const firstName = user?.firstName ?? user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] ?? "Student";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between"
        >
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {greeting}, {firstName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {statsLoading ? "Loading your study stats..." : (
                stats?.studyStreak
                  ? `You're on a ${stats.studyStreak}-day streak — keep it up!`
                  : "Start logging confusions to track your progress."
              )}
            </p>
          </div>
          <Link href="/confusions">
            <button
              data-testid="button-add-confusion"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Confusion
            </button>
          </Link>
        </motion.div>

        {/* Stats grid */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))
          ) : (
            <>
              <StatCard
                icon={Brain}
                label="Total Confusions"
                value={stats?.totalConfusions ?? 0}
                sub="All time"
                color="from-primary/5 to-transparent"
                testId="stat-total"
              />
              <StatCard
                icon={CheckCircle2}
                label="Resolved"
                value={stats?.resolvedConfusions ?? 0}
                sub={`${stats?.resolutionRate ?? 0}% resolution rate`}
                color="from-emerald-500/5 to-transparent"
                testId="stat-resolved"
              />
              <StatCard
                icon={CircleDot}
                label="Unresolved"
                value={stats?.unresolvedConfusions ?? 0}
                sub="Need attention"
                color="from-amber-500/5 to-transparent"
                testId="stat-unresolved"
              />
              <StatCard
                icon={Flame}
                label="Study Streak"
                value={`${stats?.studyStreak ?? 0}d`}
                sub={`${stats?.productivityScore ?? 0}% productivity`}
                color="from-orange-500/5 to-transparent"
                testId="stat-streak"
              />
            </>
          )}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weekly chart */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2 rounded-xl border border-border bg-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-semibold text-foreground">Weekly Progress</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Confusions added vs resolved</p>
              </div>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </div>
            {weeklyLoading ? (
              <Skeleton className="h-40 w-full rounded-lg" />
            ) : (
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={weekly}>
                  <defs>
                    <linearGradient id="gradAdded" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradResolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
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
                  <Area type="monotone" dataKey="added" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#gradAdded)" name="Added" />
                  <Area type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} fill="url(#gradResolved)" name="Resolved" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </motion.div>

          {/* Weak subjects */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="rounded-xl border border-border bg-card p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-semibold text-foreground">Weak Areas</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Subjects needing attention</p>
              </div>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            {subjectsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 rounded-lg" />)}
              </div>
            ) : subjects.filter((s) => s.unresolved > 0).length > 0 ? (
              <div className="space-y-3">
                {subjects
                  .filter((s) => s.unresolved > 0)
                  .sort((a, b) => b.unresolved - a.unresolved)
                  .slice(0, 5)
                  .map((s) => {
                    const pct = s.total > 0 ? Math.round((s.resolved / s.total) * 100) : 0;
                    return (
                      <div key={s.subject}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-foreground">{s.subject}</span>
                          <span className="text-xs text-muted-foreground">{s.unresolved} open</span>
                        </div>
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-32 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mb-2" />
                <p className="text-sm text-muted-foreground">No weak areas — keep it up!</p>
              </div>
            )}
          </motion.div>
        </div>

        {/* Recent activity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-xl border border-border bg-card p-6"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-foreground">Recent Activity</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Your latest updates</p>
            </div>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </div>
          {activityLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-lg" />)}
            </div>
          ) : activity.length > 0 ? (
            <div className="divide-y divide-border">
              {activity.slice(0, 6).map((a) => (
                <div key={`${a.id}-${a.timestamp}`} className="py-3 flex items-center gap-4">
                  <ActivityBadge type={a.type} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate font-medium">{a.confusionTitle}</p>
                    <p className="text-xs text-muted-foreground">{a.subject}</p>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(a.timestamp).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-24 text-center">
              <Zap className="w-6 h-6 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No activity yet. Start adding confusions!</p>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}

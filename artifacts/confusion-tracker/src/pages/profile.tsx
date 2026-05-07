import { Layout } from "@/components/layout/Layout";
import { useGetProfile, useUpdateProfile, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useUser } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Flame, CheckCircle2, Star, Award, Target, BookOpen, Zap, Calendar } from "lucide-react";
import { toast } from "sonner";

const BADGE_ICONS: Record<string, React.ElementType> = {
  first_confusion: BookOpen,
  resolver_5: CheckCircle2,
  resolver_25: Award,
  streak_7: Flame,
  logger_10: Target,
};

function StatBadge({ icon: Icon, label, value, color }: { icon: React.ElementType; label: string; value: string | number; color: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 flex flex-col items-center text-center gap-2">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-2xl font-bold text-foreground tabular-nums">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

export default function Profile() {
  const { user } = useUser();
  const { data: profile, isLoading } = useGetProfile();
  const queryClient = useQueryClient();
  const updateProfile = useUpdateProfile();

  const initials = (user?.firstName?.[0] ?? user?.emailAddresses?.[0]?.emailAddress?.[0] ?? "U").toUpperCase();

  return (
    <Layout title="Profile" description="Your learning identity and achievements">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card p-8"
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
            <div className="relative">
              <Avatar className="w-20 h-20 ring-4 ring-primary/20">
                <AvatarImage src={user?.imageUrl} />
                <AvatarFallback className="text-2xl font-bold bg-primary/20 text-primary">{initials}</AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center ring-2 ring-background">
                <Star className="w-3 h-3 text-white fill-white" />
              </div>
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-xl font-bold text-foreground">
                {isLoading ? <Skeleton className="h-6 w-32 mx-auto sm:mx-0" /> : (
                  profile?.displayName || user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "Student"
                )}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {isLoading ? <Skeleton className="h-4 w-48 mx-auto sm:mx-0 mt-1" /> : profile?.email}
              </p>
              <div className="flex items-center gap-2 mt-3 justify-center sm:justify-start">
                <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">
                  {isLoading ? "..." : `Joined ${new Date(profile?.joinedAt ?? "").toLocaleDateString("en-US", { month: "long", year: "numeric" })}`}
                </span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4"
        >
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
          ) : (
            <>
              <StatBadge icon={CheckCircle2} label="Total Resolved" value={profile?.totalResolved ?? 0} color="bg-emerald-500/15 text-emerald-400" />
              <StatBadge icon={Flame} label="Study Streak" value={`${profile?.studyStreak ?? 0}d`} color="bg-orange-500/15 text-orange-400" />
              <StatBadge icon={Zap} label="Productivity" value={`${profile?.productivityScore ?? 0}%`} color="bg-primary/15 text-primary" />
            </>
          )}
        </motion.div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-border bg-card p-6"
        >
          <h3 className="font-semibold text-foreground mb-4">Achievements</h3>
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-lg" />)}
            </div>
          ) : profile?.badges && profile.badges.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {profile.badges.map((badge) => {
                const Icon = BADGE_ICONS[badge.id] ?? Award;
                return (
                  <div key={badge.id} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30">
                    <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{badge.name}</p>
                      <p className="text-xs text-muted-foreground">{badge.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Award className="w-10 h-10 text-muted-foreground/50 mb-2" />
              <p className="text-sm font-medium text-muted-foreground">No badges yet</p>
              <p className="text-xs text-muted-foreground mt-1">Start logging and resolving confusions to earn badges!</p>
            </div>
          )}
        </motion.div>
      </div>
    </Layout>
  );
}

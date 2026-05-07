import { Layout } from "@/components/layout/Layout";
import { useUser, useClerk } from "@clerk/react";
import { useGetProfile, useUpdateProfile, getGetProfileQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Moon, Sun, Shield, Trash2, LogOut } from "lucide-react";

export default function Settings() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const { data: profile, isLoading } = useGetProfile();
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();

  const [displayName, setDisplayName] = useState("");
  const [darkMode, setDarkMode] = useState(
    document.documentElement.classList.contains("dark")
  );

  function toggleDark() {
    const isDark = document.documentElement.classList.toggle("dark");
    setDarkMode(isDark);
    localStorage.setItem("theme", isDark ? "dark" : "light");
  }

  async function handleSaveProfile() {
    if (!displayName.trim()) {
      toast.error("Display name cannot be empty");
      return;
    }
    updateProfile.mutate(
      { data: { displayName: displayName.trim() } },
      {
        onSuccess: () => {
          toast.success("Profile updated");
          queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() });
          setDisplayName("");
        },
        onError: () => toast.error("Failed to update profile"),
      }
    );
  }

  return (
    <Layout title="Settings" description="Manage your account and preferences">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Account */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card p-6"
        >
          <h3 className="font-semibold text-foreground mb-4">Account</h3>
          <div className="space-y-4">
            <div>
              <Label className="text-sm text-muted-foreground">Email</Label>
              <p className="mt-1 text-sm font-medium text-foreground">
                {isLoading ? <Skeleton className="h-4 w-48" /> : (profile?.email ?? user?.emailAddresses?.[0]?.emailAddress)}
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="display-name" className="text-sm text-muted-foreground">
                Display Name
              </Label>
              <div className="flex gap-3">
                <Input
                  id="display-name"
                  data-testid="input-display-name"
                  placeholder={profile?.displayName ?? user?.firstName ?? "Enter display name"}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="flex-1"
                />
                <button
                  data-testid="button-save-profile"
                  onClick={handleSaveProfile}
                  disabled={updateProfile.isPending || !displayName.trim()}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
                >
                  {updateProfile.isPending ? "Saving..." : "Save"}
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Appearance */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border border-border bg-card p-6"
        >
          <h3 className="font-semibold text-foreground mb-4">Appearance</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="w-4 h-4 text-primary" /> : <Sun className="w-4 h-4 text-amber-400" />}
              <div>
                <p className="text-sm font-medium text-foreground">{darkMode ? "Dark mode" : "Light mode"}</p>
                <p className="text-xs text-muted-foreground">Toggle interface theme</p>
              </div>
            </div>
            <button
              data-testid="button-toggle-theme"
              onClick={toggleDark}
              className={`relative w-11 h-6 rounded-full transition-colors ${darkMode ? "bg-primary" : "bg-muted"}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  darkMode ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </motion.div>

        {/* Privacy */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border border-border bg-card p-6"
        >
          <h3 className="font-semibold text-foreground mb-4">Privacy &amp; Security</h3>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 border border-border">
            <Shield className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-foreground">Your data is private</p>
              <p className="text-xs text-muted-foreground">Only you can see your confusions and study data</p>
            </div>
          </div>
        </motion.div>

        {/* Danger */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl border border-destructive/20 bg-card p-6"
        >
          <h3 className="font-semibold text-destructive mb-4">Danger Zone</h3>
          <div className="space-y-3">
            <button
              data-testid="button-sign-out"
              onClick={() => signOut()}
              className="flex items-center gap-2 w-full px-4 py-2.5 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </motion.div>
      </div>
    </Layout>
  );
}

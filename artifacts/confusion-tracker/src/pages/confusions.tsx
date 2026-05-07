import { Layout } from "@/components/layout/Layout";
import {
  useListConfusions,
  useCreateConfusion,
  useUpdateConfusion,
  useDeleteConfusion,
  useResolveConfusion,
  getListConfusionsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Search,
  CheckCircle2,
  Pencil,
  Trash2,
  Filter,
  BookOpen,
  Clock,
  AlertCircle,
  SortDesc,
} from "lucide-react";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  subject: z.string().min(1, "Subject is required"),
  topic: z.string().optional(),
  description: z.string().optional(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  status: z.enum(["unresolved", "resolved", "reviewing"]),
  notes: z.string().optional(),
  tags: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

function DifficultyBadge({ d }: { d: string }) {
  const map: Record<string, string> = {
    easy: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
    medium: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    hard: "bg-red-500/15 text-red-400 border-red-500/20",
  };
  return <Badge className={`${map[d] ?? ""} text-xs capitalize`}>{d}</Badge>;
}

function StatusBadge({ s }: { s: string }) {
  const map: Record<string, string> = {
    unresolved: "bg-primary/15 text-primary border-primary/20",
    reviewing: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    resolved: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20",
  };
  const icons: Record<string, React.ElementType> = {
    unresolved: AlertCircle,
    reviewing: Clock,
    resolved: CheckCircle2,
  };
  const Icon = icons[s] ?? AlertCircle;
  return (
    <Badge className={`${map[s] ?? ""} text-xs capitalize flex items-center gap-1`}>
      <Icon className="w-3 h-3" />
      {s}
    </Badge>
  );
}

function ConfusionForm({
  defaultValues,
  onSubmit,
  isPending,
  submitLabel,
}: {
  defaultValues?: Partial<FormValues>;
  onSubmit: (values: FormValues) => void;
  isPending: boolean;
  submitLabel: string;
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      subject: "",
      topic: "",
      description: "",
      difficulty: "medium",
      status: "unresolved",
      notes: "",
      tags: "",
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            data-testid="input-title"
            placeholder="What are you confused about?"
            {...form.register("title")}
          />
          {form.formState.errors.title && (
            <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="subject">Subject *</Label>
          <Input
            id="subject"
            data-testid="input-subject"
            placeholder="e.g. Mathematics, React"
            {...form.register("subject")}
          />
          {form.formState.errors.subject && (
            <p className="text-xs text-destructive">{form.formState.errors.subject.message}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="topic">Topic</Label>
          <Input
            id="topic"
            data-testid="input-topic"
            placeholder="Specific topic"
            {...form.register("topic")}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Difficulty</Label>
          <Select
            defaultValue={form.getValues("difficulty")}
            onValueChange={(v) => form.setValue("difficulty", v as "easy" | "medium" | "hard")}
          >
            <SelectTrigger data-testid="select-difficulty">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select
            defaultValue={form.getValues("status")}
            onValueChange={(v) => form.setValue("status", v as "unresolved" | "resolved" | "reviewing")}
          >
            <SelectTrigger data-testid="select-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="unresolved">Unresolved</SelectItem>
              <SelectItem value="reviewing">Reviewing</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <textarea
            id="description"
            data-testid="input-description"
            placeholder="Describe your confusion in detail..."
            rows={3}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            {...form.register("description")}
          />
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="notes">Notes / Solution</Label>
          <textarea
            id="notes"
            data-testid="input-notes"
            placeholder="Add your notes or the solution once resolved..."
            rows={2}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            {...form.register("notes")}
          />
        </div>
        <div className="col-span-2 space-y-1.5">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input
            id="tags"
            data-testid="input-tags"
            placeholder="e.g. hooks, async, interview"
            {...form.register("tags")}
          />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="submit"
          data-testid="button-submit-form"
          disabled={isPending}
          className="px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
        >
          {isPending ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default function Confusions() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [difficulty, setDifficulty] = useState<string>("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const params = {
    ...(search ? { search } : {}),
    ...(subject ? { subject } : {}),
    ...(status ? { status: status as "unresolved" | "resolved" | "reviewing" } : {}),
    ...(difficulty ? { difficulty: difficulty as "easy" | "medium" | "hard" } : {}),
    sort,
  };

  const { data: confusions, isLoading } = useListConfusions(params);
  const createMutation = useCreateConfusion();
  const updateMutation = useUpdateConfusion();
  const deleteMutation = useDeleteConfusion();
  const resolveMutation = useResolveConfusion();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListConfusionsQueryKey() });

  const editingConfusion = confusions?.find((c) => c.id === editingId);

  function handleCreate(values: FormValues) {
    const tags = values.tags ? values.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
    createMutation.mutate(
      {
        data: {
          title: values.title,
          subject: values.subject,
          topic: values.topic || null,
          description: values.description || null,
          difficulty: values.difficulty,
          status: values.status,
          notes: values.notes || null,
          tags,
        },
      },
      {
        onSuccess: () => {
          toast.success("Confusion added");
          setCreateOpen(false);
          invalidate();
        },
        onError: () => toast.error("Failed to add confusion"),
      }
    );
  }

  function handleEdit(values: FormValues) {
    if (!editingId) return;
    const tags = values.tags ? values.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];
    updateMutation.mutate(
      {
        id: editingId,
        data: {
          title: values.title,
          subject: values.subject,
          topic: values.topic || null,
          description: values.description || null,
          difficulty: values.difficulty,
          status: values.status,
          notes: values.notes || null,
          tags,
        },
      },
      {
        onSuccess: () => {
          toast.success("Confusion updated");
          setEditingId(null);
          invalidate();
        },
        onError: () => toast.error("Failed to update confusion"),
      }
    );
  }

  function handleDelete() {
    if (!deletingId) return;
    deleteMutation.mutate(
      { id: deletingId },
      {
        onSuccess: () => {
          toast.success("Confusion deleted");
          setDeletingId(null);
          invalidate();
        },
        onError: () => toast.error("Failed to delete confusion"),
      }
    );
  }

  function handleResolve(id: number) {
    resolveMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast.success("Marked as resolved!");
          invalidate();
        },
        onError: () => toast.error("Failed to resolve"),
      }
    );
  }

  // Get unique subjects for filter
  const allSubjects = [...new Set((confusions ?? []).map((c) => c.subject))];

  return (
    <Layout
      title="Confusions"
      description="Track and resolve your learning doubts"
      action={
        <button
          data-testid="button-add-confusion"
          onClick={() => setCreateOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Confusion
        </button>
      }
    >
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-testid="input-search"
            placeholder="Search confusions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={subject || "all-subjects"} onValueChange={(v) => setSubject(v === "all-subjects" ? "" : v)}>
          <SelectTrigger data-testid="select-filter-subject" className="w-40">
            <Filter className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue placeholder="Subject" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-subjects">All subjects</SelectItem>
            {allSubjects.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status || "all-status"} onValueChange={(v) => setStatus(v === "all-status" ? "" : v)}>
          <SelectTrigger data-testid="select-filter-status" className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-status">All status</SelectItem>
            <SelectItem value="unresolved">Unresolved</SelectItem>
            <SelectItem value="reviewing">Reviewing</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
        <Select value={difficulty || "all-difficulty"} onValueChange={(v) => setDifficulty(v === "all-difficulty" ? "" : v)}>
          <SelectTrigger data-testid="select-filter-difficulty" className="w-36">
            <SelectValue placeholder="Difficulty" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all-difficulty">All levels</SelectItem>
            <SelectItem value="easy">Easy</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="hard">Hard</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort(v as "newest" | "oldest")}>
          <SelectTrigger data-testid="select-sort" className="w-32">
            <SortDesc className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="oldest">Oldest</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : confusions && confusions.length > 0 ? (
        <AnimatePresence mode="popLayout">
          <div className="space-y-3">
            {confusions.map((c) => (
              <motion.div
                key={c.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                data-testid={`card-confusion-${c.id}`}
                className="group rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-all"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <StatusBadge s={c.status} />
                      <DifficultyBadge d={c.difficulty} />
                      <span className="text-xs text-muted-foreground font-medium bg-muted/50 px-2 py-0.5 rounded-md">{c.subject}</span>
                      {c.topic && (
                        <span className="text-xs text-muted-foreground">/ {c.topic}</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-foreground text-sm leading-snug mb-1">{c.title}</h3>
                    {c.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">{c.description}</p>
                    )}
                    {c.tags && c.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {c.tags.map((tag) => (
                          <span key={tag} className="text-xs text-primary/70 bg-primary/8 px-1.5 py-0.5 rounded-md">#{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    {c.status !== "resolved" && (
                      <button
                        data-testid={`button-resolve-${c.id}`}
                        onClick={() => handleResolve(c.id)}
                        className="p-2 rounded-lg text-muted-foreground hover:text-emerald-400 hover:bg-emerald-400/10 transition-colors"
                        title="Mark as resolved"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      data-testid={`button-edit-${c.id}`}
                      onClick={() => setEditingId(c.id)}
                      className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      data-testid={`button-delete-${c.id}`}
                      onClick={() => setDeletingId(c.id)}
                      className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
                  {c.notes ? (
                    <p className="text-xs text-muted-foreground truncate flex-1 mr-4">
                      <span className="text-muted-foreground/60 mr-1">Note:</span> {c.notes}
                    </p>
                  ) : (
                    <span className="text-xs text-muted-foreground/40 italic">No notes yet</span>
                  )}
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
            <BookOpen className="w-8 h-8 text-muted-foreground/50" />
          </div>
          <h3 className="font-semibold text-foreground mb-1">
            {search || subject || status || difficulty ? "No confusions match your filters" : "No confusions yet"}
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            {search || subject || status || difficulty
              ? "Try adjusting your search or filters"
              : "Start logging your doubts to track your learning journey"}
          </p>
          {!search && !subject && !status && !difficulty && (
            <button
              onClick={() => setCreateOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add your first confusion
            </button>
          )}
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Confusion</DialogTitle>
          </DialogHeader>
          <ConfusionForm
            onSubmit={handleCreate}
            isPending={createMutation.isPending}
            submitLabel="Add Confusion"
          />
        </DialogContent>
      </Dialog>

      {/* Edit dialog */}
      <Dialog open={!!editingId} onOpenChange={(open) => !open && setEditingId(null)}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Confusion</DialogTitle>
          </DialogHeader>
          {editingConfusion && (
            <ConfusionForm
              defaultValues={{
                title: editingConfusion.title,
                subject: editingConfusion.subject,
                topic: editingConfusion.topic ?? "",
                description: editingConfusion.description ?? "",
                difficulty: editingConfusion.difficulty,
                status: editingConfusion.status,
                notes: editingConfusion.notes ?? "",
                tags: editingConfusion.tags?.join(", ") ?? "",
              }}
              onSubmit={handleEdit}
              isPending={updateMutation.isPending}
              submitLabel="Save Changes"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete dialog */}
      <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Confusion</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this confusion.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              data-testid="button-confirm-delete"
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}

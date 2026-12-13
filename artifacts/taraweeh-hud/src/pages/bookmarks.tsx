import { useState } from "react";
import { Link } from "wouter";
import { useListBookmarks, getListBookmarksQueryKey, useDeleteBookmark } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { format } from "date-fns";
import { ArrowUpRight, RotateCcw, Trash2 } from "lucide-react";
import { Shell } from "@/components/shell";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

export default function Bookmarks() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const q = useListBookmarks();
  const del = useDeleteBookmark({
    mutation: {
      onSettled: () => qc.invalidateQueries({ queryKey: getListBookmarksQueryKey() }),
      onError: (error) => {
        if (error.status !== 404) {
          toast({ title: "Could not remove bookmark", description: "Please try again." });
        }
      },
    },
  });
  const [pending, setPending] = useState<number | null>(null);

  const confirm = () => {
    if (pending == null) return;
    del.mutate({ id: pending });
    setPending(null);
  };

  return (
    <Shell>
      <div className="mx-auto max-w-4xl px-4 md:px-8 py-12">
        <p className="font-mono text-[11px] tracking-[0.3em] uppercase text-accent">Saved verses</p>
        <h1 className="font-display text-4xl md:text-5xl font-light mt-3">What the night left with you.</h1>

        <div className="mt-12 space-y-5">
          {q.isLoading ? [0, 1, 2].map((i) => <div key={i} className="h-40 rounded-2xl bg-muted/60 animate-pulse" />) :
            q.isError ? (
              <div className="text-center py-12">
                <p className="font-display text-xl">Your saved ayahs could not load.</p>
                <button data-testid="button-retry-bookmarks" onClick={() => q.refetch()} className="mt-4 inline-flex items-center gap-2 text-primary text-sm"><RotateCcw className="h-4 w-4" /> Retry</button>
              </div>
            ) : !q.data?.length ? (
              <div className="arch border border-dashed border-border px-6 pt-20 pb-12 text-center max-w-lg mx-auto">
                <p dir="rtl" className="font-arabic text-3xl text-primary/70">وَذَكِّرْ</p>
                <p className="font-display text-2xl mt-4">Nothing saved yet.</p>
                <p className="text-sm text-muted-foreground mt-2">During prayer, tap "Save ayah" on a verse that moves you. Return here after taslim.</p>
                <Link href="/" data-testid="link-empty-hud" className="inline-block mt-6 rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm font-semibold">Open the Live HUD</Link>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {q.data.map((b, i) => (
                  <motion.article key={b.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }} exit={{ opacity: 0, x: -20 }}
                    data-testid={`card-bookmark-${b.id}`} className="group rounded-2xl border border-border/70 bg-card/50 p-6 md:p-8">
                    <div className="flex items-center gap-3 text-xs font-mono text-muted-foreground">
                      <span className="text-primary">{b.chapterName} · {b.verseKey}</span>
                      <span>{format(new Date(b.createdAt), "d MMM, h:mm a")}</span>
                      <div className="ml-auto flex gap-1">
                        <Link href={`/?verse=${b.verseKey}`} data-testid={`link-jump-${b.id}`} className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 hover:text-primary hover:border-primary/50 transition-colors">
                          Open in HUD <ArrowUpRight className="h-3 w-3" />
                        </Link>
                        <button data-testid={`button-delete-bookmark-${b.id}`} disabled={del.isPending} onClick={() => setPending(b.id)} className="rounded-full border border-border p-1.5 hover:text-destructive hover:border-destructive/50 transition-colors disabled:opacity-40" aria-label="Remove">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <p dir="rtl" lang="ar" className="font-arabic text-2xl md:text-3xl mt-5">{b.textUthmani}</p>
                    <p className="font-display text-lg text-foreground/80 mt-4 leading-relaxed">{b.translation}</p>
                    {b.note && <p className="mt-4 border-l-2 border-accent/50 pl-4 text-sm text-muted-foreground italic">{b.note}</p>}
                  </motion.article>
                ))}
              </AnimatePresence>
            )}
        </div>
      </div>

      <AlertDialog open={pending != null} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent className="bg-card rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display font-light text-2xl">Let this ayah go?</AlertDialogTitle>
            <AlertDialogDescription>It will be removed from your saved verses.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Keep</AlertDialogCancel>
            <AlertDialogAction data-testid="button-confirm-delete" onClick={confirm} className="bg-destructive text-destructive-foreground">Remove</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Shell>
  );
}

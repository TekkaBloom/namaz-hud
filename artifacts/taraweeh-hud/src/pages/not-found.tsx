import { Link } from "wouter";
import { Shell } from "@/components/shell";

export default function NotFound() {
  return (
    <Shell>
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <div className="arch border border-border/60 bg-card/40 pt-20 pb-12 px-6">
          <p dir="rtl" className="font-arabic text-4xl text-primary/80 lantern-glow">ٱهْدِنَا ٱلصِّرَٰطَ</p>
          <p className="font-display italic text-muted-foreground mt-2">Guide us to the straight path.</p>
          <h1 className="font-display text-3xl mt-8">This page is not in the masjid.</h1>
          <Link href="/" data-testid="link-404-home" className="inline-block mt-6 rounded-full bg-primary text-primary-foreground px-5 py-2 text-sm font-semibold">Return to the Live HUD</Link>
        </div>
      </div>
    </Shell>
  );
}

import { useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { useListRooms, getListRoomsQueryKey, useCreateRoom, useListChapters } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Globe,
  HeartHandshake,
  Plus,
  Radio,
  RotateCcw,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { Shell } from "@/components/shell";
import { POSTURES } from "@/lib/prayer";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const field =
  "w-full rounded-xl border border-input bg-background/60 px-4 py-2.5 text-sm outline-none focus:border-primary/60 transition-colors";

export default function Rooms() {
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const rooms = useListRooms({ query: { refetchInterval: 10000, queryKey: getListRoomsQueryKey() } });
  const chapters = useListChapters();
  const createRoom = useCreateRoom();
  const [code, setCode] = useState("");
  const [scope, setScope] = useState<"all" | "local" | "international">("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    masjidLocation: "",
    country: "United Kingdom",
    imamName: "",
    officialDonationUrl: "",
    charityAuthority: "",
    charityRegistrationNumber: "",
    officialRegistryUrl: "",
    audioSharingEnabled: true,
    totalRakats: "8",
    chapterId: "1",
  });

  const filteredRooms = useMemo(() => {
    if (!rooms.data) return [];
    if (scope === "local") {
      return rooms.data.filter((r) => r.country.toLowerCase().includes("united kingdom") || r.country.toLowerCase() === "uk");
    }
    if (scope === "international") {
      return rooms.data.filter((r) => !r.country.toLowerCase().includes("united kingdom") && r.country.toLowerCase() !== "uk");
    }
    return rooms.data;
  }, [rooms.data, scope]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2 || form.masjidLocation.trim().length < 2) {
      toast({ title: "A name and location, please" });
      return;
    }
    createRoom.mutate(
      {
        data: {
          name: form.name.trim(),
          masjidLocation: form.masjidLocation.trim(),
          country: form.country.trim() || "United Kingdom",
          imamName: form.imamName.trim() || undefined,
          officialDonationUrl: form.officialDonationUrl.trim() || null,
          charityAuthority: form.charityAuthority.trim() || null,
          charityRegistrationNumber: form.charityRegistrationNumber.trim() || null,
          officialRegistryUrl: form.officialRegistryUrl.trim() || null,
          audioSharingEnabled: form.audioSharingEnabled,
          totalRakats: Number(form.totalRakats) as 8 | 20,
          chapterId: Number(form.chapterId),
        },
      },
      {
        onSuccess: (room) => {
          qc.invalidateQueries({ queryKey: getListRoomsQueryKey() });
          setOpen(false);
          setLocation(`/rooms/${room.code}?leader=1`);
        },
        onError: (err: unknown) => {
          const msg =
            (err as { data?: { error?: string } })?.data?.error ??
            "Please check your details and try again.";
          toast({ title: "Room could not be opened", description: msg });
        },
      },
    );
  };

  return (
    <Shell>
      <div className="mx-auto max-w-6xl px-4 md:px-8 py-12">
        <div className="grid md:grid-cols-[1.3fr_1fr] gap-10 items-end">
          <div>
            <p className="font-mono text-[11px] tracking-[0.3em] uppercase text-accent">
              Local &amp; International Jamaats
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-light mt-3 leading-[1.05]">
              Follow your imam,
              <br />
              <span className="text-primary italic">ayah by ayah.</span>
            </h1>
            <p className="text-muted-foreground mt-4 max-w-md">
              Share strictly prayer recitation audio and live ayah sync with friends, local masjids, and international jamaats — protected by active community safety filters.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/10 px-3 py-1 text-xs text-accent">
              <ShieldCheck className="h-3.5 w-3.5" />
              Prayer-Audio-Only · Hate Speech &amp; Harm Filter Active
            </div>
          </div>
          <div className="space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (code.trim()) setLocation(`/rooms/${code.trim().toUpperCase()}`);
              }}
              className="flex gap-2"
            >
              <input
                data-testid="input-room-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Room code"
                className={`${field} font-mono uppercase tracking-[0.2em]`}
              />
              <button
                data-testid="button-join-room"
                className="rounded-xl border border-primary/50 text-primary px-4 text-sm hover:bg-primary/10 transition-colors"
              >
                Join
              </button>
            </form>
            <button
              data-testid="button-open-create-room"
              onClick={() => setOpen(true)}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold active:scale-[0.98] transition-transform"
            >
              <Plus className="h-4 w-4" /> Open a room for your masjid
            </button>
          </div>
        </div>

        {/* Local / International filter */}
        <div className="mt-10 flex flex-wrap items-center gap-2">
          {[
            { id: "all" as const, label: "All Jamaats" },
            { id: "local" as const, label: "Local (UK)" },
            { id: "international" as const, label: "International" },
          ].map((tab) => (
            <button
              key={tab.id}
              data-testid={`button-scope-${tab.id}`}
              onClick={() => setScope(tab.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium border transition-colors ${
                scope === tab.id
                  ? "border-primary bg-primary/15 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {rooms.isLoading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-36 rounded-2xl bg-muted/60 animate-pulse" />
              ))}
            </div>
          ) : rooms.isError ? (
            <div className="rounded-2xl border border-border p-10 text-center">
              <p className="font-display text-xl">The room list went quiet.</p>
              <button
                data-testid="button-retry-rooms"
                onClick={() => rooms.refetch()}
                className="mt-4 inline-flex items-center gap-2 text-primary text-sm"
              >
                <RotateCcw className="h-4 w-4" /> Retry
              </button>
            </div>
          ) : !filteredRooms.length ? (
            <div className="arch border border-dashed border-border px-6 pt-20 pb-12 text-center max-w-lg mx-auto">
              <p dir="rtl" className="font-arabic text-3xl text-primary/70">
                بِسْمِ ٱللَّهِ
              </p>
              <p className="font-display text-2xl mt-4">No masjid is live in this filter yet.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Open a room for your masjid or switch to All Jamaats.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {filteredRooms.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.7 }}
                >
                  <Link
                    href={`/rooms/${r.code}`}
                    data-testid={`card-room-${r.code}`}
                    className="group block rounded-2xl border border-border/70 bg-card/50 p-6 transition-all duration-500 hover:border-primary/40 hover:-translate-y-0.5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-2xl">{r.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {r.masjidLocation}, {r.country}
                          {r.imamName ? ` · Imam ${r.imamName}` : ""}
                        </p>
                      </div>
                      <span className="font-mono text-xs tracking-[0.2em] text-primary border border-primary/30 rounded-full px-2.5 py-1">
                        {r.code}
                      </span>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 rounded-full border border-border/70 px-2.5 py-0.5 text-muted-foreground">
                        <Globe className="h-3 w-3 text-accent" /> {r.country}
                      </span>
                      {r.audioSharingEnabled && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-primary">
                          <Volume2 className="h-3 w-3" /> Prayer Audio Only
                        </span>
                      )}
                      {r.officialDonationUrl && r.charityAuthority && r.charityRegistrationNumber && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-accent/35 bg-accent/10 px-2.5 py-0.5 text-accent">
                          <HeartHandshake className="h-3 w-3" /> Registered #{r.charityRegistrationNumber}
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-muted-foreground">
                      <span className="flex items-center gap-1.5 text-accent">
                        <Radio className="h-3.5 w-3.5 breathe" /> {r.activeListeners} following
                      </span>
                      <span>Ayah {r.verseKey}</span>
                      <span>
                        Rakat {r.rakat}/{r.totalRakats}
                      </span>
                      <span>{POSTURES[r.posture]?.label}</span>
                      <ArrowRight className="h-4 w-4 ml-auto text-primary opacity-0 -translate-x-2 transition-all duration-500 group-hover:opacity-100 group-hover:translate-x-0" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border rounded-2xl max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-light">Open a Masjid Live Room</DialogTitle>
            <DialogDescription>
              Share strictly prayer audio and live ayah sync locally or internationally. All fields are checked by the Community Safety Filter.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} className="space-y-3">
            <input
              data-testid="input-room-name"
              className={field}
              placeholder="Room name — e.g. Night 23 Taraweeh, Main Hall"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                data-testid="input-room-location"
                className={field}
                placeholder="Masjid & city"
                value={form.masjidLocation}
                onChange={(e) => setForm({ ...form, masjidLocation: e.target.value })}
              />
              <input
                data-testid="input-room-country"
                className={field}
                placeholder="Country (e.g. UK, Malaysia)"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>
            <input
              data-testid="input-room-imam"
              className={field}
              placeholder="Imam / Qari name (optional)"
              value={form.imamName}
              onChange={(e) => setForm({ ...form, imamName: e.target.value })}
            />
            <div className="rounded-xl border border-border/70 bg-background/35 p-3 space-y-2.5">
              <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-accent flex items-center gap-1.5">
                <HeartHandshake className="h-3.5 w-3.5" /> Official Masjid / Registered Charity Donations (Optional)
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Only official masjids registered with their country&apos;s finance, charity, or religious authority may attach a donation link. Personal payment &amp; crowdfunding links are blocked.
              </p>
              <input
                data-testid="input-room-donation"
                type="url"
                className={field}
                placeholder="Official masjid / registered charity donation URL (https://...)"
                value={form.officialDonationUrl}
                onChange={(e) => setForm({ ...form, officialDonationUrl: e.target.value })}
              />
              {form.officialDonationUrl.trim().length > 0 && (
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      data-testid="input-charity-authority"
                      className={field}
                      placeholder="Regulatory body (e.g. Charity Commission UK, IRS 501(c)(3), JAKIM)"
                      value={form.charityAuthority}
                      onChange={(e) => setForm({ ...form, charityAuthority: e.target.value })}
                    />
                    <input
                      data-testid="input-charity-reg"
                      className={field}
                      placeholder="Official Registration / Charity #"
                      value={form.charityRegistrationNumber}
                      onChange={(e) => setForm({ ...form, charityRegistrationNumber: e.target.value })}
                    />
                  </div>
                  <input
                    data-testid="input-registry-url"
                    type="url"
                    className={field}
                    placeholder="Public registry lookup URL (optional https://...)"
                    value={form.officialRegistryUrl}
                    onChange={(e) => setForm({ ...form, officialRegistryUrl: e.target.value })}
                  />
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Select value={form.totalRakats} onValueChange={(v) => setForm({ ...form, totalRakats: v })}>
                <SelectTrigger data-testid="select-room-rakats" className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="8">8 rakats</SelectItem>
                  <SelectItem value="20">20 rakats</SelectItem>
                </SelectContent>
              </Select>
              <Select value={form.chapterId} onValueChange={(v) => setForm({ ...form, chapterId: v })}>
                <SelectTrigger data-testid="select-room-chapter" className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-72">
                  {chapters.data?.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.id}. {c.nameSimple}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <label className="flex items-center justify-between rounded-xl border border-border/70 bg-background/40 px-3.5 py-2.5 text-xs">
              <span>Enable Prayer-Audio-Only Sharing (no open voice chat)</span>
              <input
                type="checkbox"
                checked={form.audioSharingEnabled}
                onChange={(e) => setForm({ ...form, audioSharingEnabled: e.target.checked })}
                className="accent-[hsl(var(--primary))] h-4 w-4"
              />
            </label>
            <button
              data-testid="button-create-room"
              disabled={createRoom.isPending}
              className="w-full rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {createRoom.isPending ? "Opening…" : "Open room and lead"}
            </button>
          </form>
        </DialogContent>
      </Dialog>
    </Shell>
  );
}

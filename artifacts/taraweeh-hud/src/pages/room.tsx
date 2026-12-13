import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearch } from "wouter";
import QRCode from "qrcode";
import {
  useGetRoom, getGetRoomQueryKey, useUpdateRoomState, useListReflections, getListReflectionsQueryKey,
  useCreateReflection, useAppreciateReflection, useReportReflection, useListChapters,
  useGetPaygoodStatus, useCreatePaygoodDonation,
} from "@workspace/api-client-react";
import type { PaygoodDonationInputCurrency, PrayerPosture, ReflectionTag, RoomStateUpdate } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Flag,
  Hand,
  HeartHandshake,
  QrCode,
  Radio,
  Send,
  Share2,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Shell } from "@/components/shell";
import { VerseDisplay, PosturePanel } from "@/components/verse-display";
import { PostureCornerAvatar } from "@/components/posture-avatar";
import { POSTURE_ORDER, POSTURES, TAG_STYLES } from "@/lib/prayer";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const TAGS: ReflectionTag[] = ["gratitude", "dua", "takeaway", "question"];
const btn = "inline-flex items-center justify-center gap-2 rounded-full border border-border px-3 py-2 text-sm transition-colors duration-500 hover:border-primary/50 hover:text-primary disabled:opacity-40";

export default function Room() {
  const { code = "" } = useParams<{ code: string }>();
  return <RoomContent key={code} code={code} />;
}

function RoomContent({ code }: { code: string }) {
  const search = useSearch();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [leader, setLeader] = useState(new URLSearchParams(search).get("leader") === "1");
  const roomQ = useGetRoom(code, { query: { enabled: !!code, refetchInterval: 3000, queryKey: getGetRoomQueryKey(code) } });
  const reflections = useListReflections(code, { query: { enabled: !!code, refetchInterval: 6000, queryKey: getListReflectionsQueryKey(code) } });
  const chapters = useListChapters();
  const update = useUpdateRoomState({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetRoomQueryKey(code) }),
      onError: () =>
        toast({
          title: "Sync failed",
          description: "The congregation did not receive that change.",
        }),
    },
  });
  const createRef = useCreateReflection();
  const ameen = useAppreciateReflection({
    mutation: {
      onError: () => toast({ title: "Could not send Ameen", description: "Please try again." }),
    },
  });
  const reportRef = useReportReflection({
    mutation: {
      onError: () => toast({ title: "Report not submitted", description: "Please try again." }),
    },
  });
  const paygoodStatus = useGetPaygoodStatus();
  const paygoodDonate = useCreatePaygoodDonation();
  const [name, setName] = useState(() => localStorage.getItem("noor-name") ?? "");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState<ReflectionTag>("takeaway");
  const [showQr, setShowQr] = useState(false);
  const [showDonate, setShowDonate] = useState(false);
  const [donateAmount, setDonateAmount] = useState<number>(25);
  const [donateCurrency, setDonateCurrency] = useState<PaygoodDonationInputCurrency>("USD");
  const [donorFirstName, setDonorFirstName] = useState("");
  const [donorLastName, setDonorLastName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [paygoodCheckoutUrl, setPaygoodCheckoutUrl] = useState<string | null>(null);
  const [paygoodInvoiceNumber, setPaygoodInvoiceNumber] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrl = roomQ.data?.currentVerse?.audioUrl;
  const verseKey = roomQ.data?.room.verseKey;
  const sharing = roomQ.data?.room.audioSharingEnabled;

  useEffect(() => {
    const a = audioRef.current;
    if (!a || !audioEnabled || !sharing || !audioUrl) return;
    let active = true;
    a.src = audioUrl;
    a.play().catch(() => {
      if (active) {
        setAudioEnabled(false);
        toast({ title: "Tap again to allow audio playback" });
      }
    });
    return () => {
      active = false;
      a.pause();
    };
  }, [audioEnabled, sharing, audioUrl, verseKey, toast]);

  const joinUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, "")}/rooms/${code.toUpperCase()}`
      : "";

  useEffect(() => {
    if (!showQr || !joinUrl) return;
    QRCode.toDataURL(joinUrl, {
      width: 240,
      margin: 2,
      color: { dark: "#170e1c", light: "#f7efe1" },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(null));
  }, [showQr, joinUrl]);

  const send = (data: RoomStateUpdate) => {
    if (update.isPending) return;
    update.mutate({ code, data });
  };

  if (roomQ.isLoading) return <Shell><div className="mx-auto max-w-6xl px-4 md:px-8 py-12 space-y-6"><div className="h-10 w-64 bg-muted rounded animate-pulse" /><div className="h-80 arch bg-muted/50 animate-pulse" /></div></Shell>;
  if (!roomQ.data) return (
    <Shell>
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="font-mono text-xs tracking-[0.3em] text-muted-foreground">{code}</p>
        <h1 className="font-display text-3xl mt-3">This room is not open.</h1>
        <p className="text-muted-foreground mt-2">Check the code with your masjid, or browse rooms live tonight.</p>
        <div className="flex gap-3 justify-center mt-6">
          <button data-testid="button-retry-room" onClick={() => roomQ.refetch()} className={btn}>Try again</button>
          <Link href="/rooms" className={btn} data-testid="link-back-rooms">All rooms</Link>
        </div>
      </div>
    </Shell>
  );

  const { room, currentVerse } = roomQ.data;
  const list = reflections.data ?? roomQ.data.reflections;
  const lastVerse = chapters.data?.find((c) => c.id === room.chapterId)?.versesCount;

  const togglePrayerAudio = () => {
    if (audioEnabled) {
      setAudioEnabled(false);
      return;
    }
    if (!audioUrl) {
      toast({ title: "Prayer audio unavailable for this ayah" });
      return;
    }
    setAudioEnabled(true);
  };

  const copyText = async (text: string, title: string, description: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title, description });
    } catch {
      toast({ title: "Could not copy automatically", description: text });
    }
  };

  const sharePrayerAudio = async () => {
    const shareText = `Join ${room.name} (${room.masjidLocation}, ${room.country}) on NoorHUD — live synced prayer audio only (Ayah ${room.verseKey}, Rakat ${room.rakat}/${room.totalRakats}).`;
    if (navigator.share) {
      try {
        await navigator.share({ title: room.name, text: shareText, url: joinUrl });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    await copyText(
      `${shareText} ${joinUrl}`,
      "Prayer audio invite copied",
      "Share with friends or your local/international community.",
    );
  };

  const donationHost = (() => {
    if (!room.officialDonationUrl) return null;
    try {
      return new URL(room.officialDonationUrl).hostname.replace(/^www\./, "");
    } catch {
      return null;
    }
  })();

  const submitReflection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || body.trim().length < 2) { toast({ title: "Add your name and a few words" }); return; }
    localStorage.setItem("noor-name", name.trim());
    createRef.mutate({ code, data: { authorName: name.trim(), verseKey: room.verseKey, body: body.trim(), tag } }, {
      onSuccess: () => { setBody(""); qc.invalidateQueries({ queryKey: getListReflectionsQueryKey(code) }); },
      onError: (err: unknown) => {
        const msg =
          (err as { data?: { error?: string } })?.data?.error ??
          "Please keep reflections respectful and try again.";
        toast({ title: "Reflection blocked", description: msg });
      },
    });
  };

  const roomArActions = (
    <>
      {sharing && (
        <button
          type="button"
          data-testid="button-prayer-audio"
          onClick={togglePrayerAudio}
          className="ar-action"
          title="Listen to synced Quran prayer recitation audio only"
        >
          {audioEnabled ? <VolumeX /> : <Volume2 />}
          {audioEnabled ? "Mute audio" : "Prayer audio"}
        </button>
      )}
      {leader && (
        <>
          <button
            type="button"
            data-testid="button-leader-prev-verse"
            className="ar-action"
            disabled={update.isPending || room.verseNumber <= 1}
            onClick={() => send({ verseNumber: room.verseNumber - 1 })}
            aria-label="Previous ayah"
          >
            <ChevronLeft /> Previous
          </button>
          <button
            type="button"
            data-testid="button-leader-next-verse"
            className="ar-action"
            disabled={update.isPending || !lastVerse || room.verseNumber >= lastVerse}
            onClick={() => send({ verseNumber: room.verseNumber + 1 })}
            aria-label="Next ayah"
          >
            <ChevronRight /> Next
          </button>
        </>
      )}
    </>
  );

  return (
    <Shell
      media={<audio ref={audioRef} />}
      ar={{
        verse: currentVerse,
        avatar: <PostureCornerAvatar ar posture={room.posture} rakat={room.rakat} total={room.totalRakats} />,
        status: roomQ.isError ? "Sync interrupted…" : !currentVerse ? "Waiting for imam…" : undefined,
        activeLabel: audioEnabled && sharing && audioUrl ? "Prayer audio playing" : undefined,
        actions: roomArActions,
      }}
    >
      <div className="mx-auto max-w-6xl px-4 md:px-8 py-8">
        <div className="room-header room-overlay flex flex-wrap items-center gap-3 rounded-2xl mb-6">
          <Link href="/rooms" data-testid="link-rooms" className="text-muted-foreground hover:text-foreground"><ArrowLeft className="h-5 w-5" /></Link>
          <div>
            <h1 data-testid="text-room-name" className="font-display text-2xl md:text-3xl">{room.name}</h1>
            <p className="text-sm text-muted-foreground">{room.masjidLocation}, {room.country}{room.imamName ? ` · Imam ${room.imamName}` : ""}</p>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-mono text-accent" data-testid="text-listeners"><Radio className="h-3.5 w-3.5 breathe" /> {room.activeListeners}</span>
            <button data-testid="button-copy-code" className={btn} onClick={() => { void copyText(room.code, "Code copied", room.code); }}>
              <span className="font-mono tracking-[0.2em]">{room.code}</span><Copy className="h-3.5 w-3.5" />
            </button>
            <button data-testid="button-show-qr" onClick={() => setShowQr(true)} className={btn} title="Show scannable QR code for congregants">
              <QrCode className="h-3.5 w-3.5" /> QR
            </button>
            {room.audioSharingEnabled && (
              <>
                <button
                  data-testid="button-prayer-audio"
                  onClick={togglePrayerAudio}
                  className={`${btn} ${audioEnabled ? "border-accent text-accent" : ""}`}
                  title="Listen to synced Quran prayer recitation audio only"
                >
                  {audioEnabled ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {audioEnabled ? "Mute Audio" : "Prayer Audio"}
                </button>
                <button
                  data-testid="button-share-audio"
                  onClick={sharePrayerAudio}
                  className={btn}
                  title="Share prayer audio link with friends and community"
                >
                  <Share2 className="h-3.5 w-3.5" /> Share Audio
                </button>
              </>
            )}
            {room.officialDonationUrl &&
              donationHost &&
              room.charityAuthority &&
              room.charityRegistrationNumber && (
                <button
                  data-testid="button-official-donate"
                  onClick={() => setShowDonate(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-accent/50 bg-accent/10 px-3.5 py-2 text-xs font-semibold text-accent hover:bg-accent/20 transition-colors"
                  title={`Registered with ${room.charityAuthority} (#${room.charityRegistrationNumber})`}
                >
                  <HeartHandshake className="h-3.5 w-3.5" />
                  Donate (Registered #{room.charityRegistrationNumber})
                </button>
              )}
            <button data-testid="button-toggle-leader" onClick={() => setLeader(!leader)} className={`${btn} ${leader ? "border-primary text-primary" : ""}`}>
              {leader ? "Leading" : "Lead sync"}
            </button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-6">
            <section className="room-overlay relative arch border border-border/60 bg-card/40 px-5 md:px-12 pt-20 pb-10">
              <VerseDisplay verse={currentVerse} />
              {!currentVerse && <p className="text-center text-sm text-muted-foreground">Waiting for the imam to begin — ayah {room.verseKey}</p>}
              <p className="mt-8 text-center font-mono text-[10px] text-muted-foreground">synced {formatDistanceToNow(new Date(room.updatedAt), { addSuffix: true })}</p>
              {roomQ.isError && (
                <p className="mt-1 text-center font-mono text-[10px] text-accent" data-testid="text-room-sync-retrying">
                  Live sync interrupted — retrying…
                </p>
              )}
            </section>

            <AnimatePresence>
              {leader && (
                <motion.section initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <div className="room-overlay rounded-2xl border border-primary/30 bg-primary/5 p-5 space-y-4">
                    <div className="font-mono text-[11px] tracking-[0.2em] uppercase text-primary">Leader sync {update.isPending && <span className="breathe inline-block ml-2">sending</span>}</div>
                    <fieldset disabled={update.isPending} className="m-0 min-w-0 space-y-4 border-0 p-0">
                      <div className="flex flex-wrap gap-2 items-center">
                        <Select disabled={update.isPending} value={String(room.chapterId)} onValueChange={(v) => send({ chapterId: Number(v), verseNumber: 1 })}>
                          <SelectTrigger data-testid="select-leader-chapter" className="w-[200px] rounded-full"><SelectValue /></SelectTrigger>
                          <SelectContent className="max-h-72">{chapters.data?.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.id}. {c.nameSimple}</SelectItem>)}</SelectContent>
                        </Select>
                        <button data-testid="button-leader-prev-verse" className={btn} disabled={room.verseNumber <= 1} onClick={() => send({ verseNumber: room.verseNumber - 1 })}><ChevronLeft className="h-4 w-4" /></button>
                        <span className="font-mono text-sm">Ayah {room.verseNumber}</span>
                        <button data-testid="button-leader-next-verse" className={btn} disabled={!lastVerse || room.verseNumber >= lastVerse} onClick={() => send({ verseNumber: room.verseNumber + 1 })}><ChevronRight className="h-4 w-4" /></button>
                      </div>
                      <div className="flex flex-wrap gap-2 items-center">
                        <button data-testid="button-leader-prev-rakat" className={btn} disabled={room.rakat <= 1} onClick={() => send({ rakat: room.rakat - 1, posture: "qiyam" })}>Rakat −</button>
                        <span className="font-mono text-sm">{room.rakat} / {room.totalRakats}</span>
                        <button data-testid="button-leader-next-rakat" className={btn} disabled={room.rakat >= room.totalRakats} onClick={() => send({ rakat: room.rakat + 1, posture: "qiyam" })}>Rakat +</button>
                        <button data-testid="button-leader-toggle-total" className={btn} onClick={() => send({ totalRakats: room.totalRakats === 8 ? 20 : 8 })}>Switch to {room.totalRakats === 8 ? 20 : 8}</button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {POSTURE_ORDER.map((p: PrayerPosture) => (
                          <button key={p} data-testid={`button-posture-${p}`} onClick={() => send({ posture: p })}
                            className={`rounded-full px-3 py-1.5 text-xs transition-colors duration-500 ${room.posture === p ? "bg-primary text-primary-foreground" : "border border-border text-muted-foreground hover:text-foreground"}`}>
                            {POSTURES[p].label}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>
          </div>

          <aside className="space-y-5">
            <div className="room-posture"><PosturePanel posture={room.posture} rakat={room.rakat} total={room.totalRakats} /></div>

            <div className="room-overlay rounded-2xl border border-border/70 bg-card/50 p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="font-mono text-[11px] tracking-[0.2em] uppercase text-muted-foreground">Reflections · {room.verseKey}</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-accent" title="Hate speech, harassment, and calls for harm are automatically blocked">
                  <ShieldCheck className="h-3 w-3" /> Safety filter
                </span>
              </div>
              <form onSubmit={submitReflection} className="space-y-2">
                <input data-testid="input-reflection-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                  className="w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary/60" />
                <textarea data-testid="input-reflection-body" value={body} onChange={(e) => setBody(e.target.value)} rows={3} placeholder="What stayed with you in this ayah?"
                  className="w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm outline-none focus:border-primary/60 resize-none" />
                <div className="flex gap-1 flex-wrap">
                  {TAGS.map((t) => (
                    <button type="button" key={t} data-testid={`button-tag-${t}`} onClick={() => setTag(t)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] capitalize transition-opacity ${TAG_STYLES[t]} ${tag === t ? "opacity-100" : "opacity-40"}`}>{t}</button>
                  ))}
                  <button data-testid="button-submit-reflection" disabled={createRef.isPending} className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-3 py-1 text-xs font-semibold disabled:opacity-50">
                    <Send className="h-3 w-3" /> Share
                  </button>
                </div>
              </form>

              <div className="mt-5 space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {reflections.isLoading && !list.length ? [0, 1].map((i) => <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />) :
                  !list.length ? <p className="text-sm text-muted-foreground italic font-display py-4 text-center">Silence, for now. Share the first reflection.</p> :
                  <AnimatePresence initial={false}>
                    {list.map((r) => (
                      <motion.div key={r.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} data-testid={`card-reflection-${r.id}`}
                        className="rounded-xl border border-border/60 p-3">
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className={`rounded-full border px-2 py-0.5 capitalize ${TAG_STYLES[r.tag]}`}>{r.tag}</span>
                          <span className="font-mono text-muted-foreground">{r.verseKey}</span>
                          <span className="ml-auto text-muted-foreground">{formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</span>
                        </div>
                        <p className="text-sm mt-2 leading-relaxed">{r.body}</p>
                        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                          <span>{r.authorName}</span>
                          <div className="flex items-center gap-2">
                            <button data-testid={`button-ameen-${r.id}`} onClick={() => ameen.mutate({ id: r.id }, { onSuccess: () => qc.invalidateQueries({ queryKey: getListReflectionsQueryKey(code) }) })}
                              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 hover:text-primary transition-colors">
                              <Hand className="h-3 w-3" /> Ameen {r.ameenCount}
                            </button>
                            <button
                              data-testid={`button-report-${r.id}`}
                              onClick={() =>
                                reportRef.mutate(
                                  { id: r.id },
                                  {
                                    onSuccess: () => {
                                      qc.invalidateQueries({ queryKey: getListReflectionsQueryKey(code) });
                                      toast({ title: "Reported & hidden", description: "Thank you for helping keep this masjid room safe." });
                                    },
                                  },
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-muted-foreground/70 hover:text-destructive transition-colors"
                              title="Report inappropriate content"
                            >
                              <Flag className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>}
              </div>
            </div>
          </aside>
        </div>
      </div>
      <PostureCornerAvatar posture={room.posture} rakat={room.rakat} total={room.totalRakats} />

      <AnimatePresence>
        {showDonate &&
          room.officialDonationUrl &&
          donationHost &&
          room.charityAuthority &&
          room.charityRegistrationNumber && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDonate(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
            >
              <motion.div
                data-testid="modal-official-donate"
                initial={{ opacity: 0, scale: 0.94, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 8 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-2xl space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4" /> Registered Masjid Verification
                  </span>
                  <button
                    onClick={() => setShowDonate(false)}
                    className="rounded-full p-1 text-muted-foreground hover:text-foreground"
                    aria-label="Close donation verification modal"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <h2 className="font-display text-2xl">{room.name}</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {room.masjidLocation}, {room.country}
                  </p>
                </div>

                <div className="rounded-2xl border border-border/70 bg-background/50 p-4 space-y-2.5 text-xs">
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Regulatory Body</span>
                    <span className="font-medium text-right">{room.charityAuthority}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Registration Number</span>
                    <span className="font-mono font-semibold text-primary">#{room.charityRegistrationNumber}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Official Website</span>
                    <span className="font-mono text-accent">{donationHost}</span>
                  </div>
                </div>

                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Payments are processed via <strong className="text-foreground">PayGood API</strong> (PCI-compliant hosted checkout — card details never touch NoorHUD) for this officially registered masjid.
                </p>

                {paygoodCheckoutUrl ? (
                  <div className="rounded-2xl border border-accent/40 bg-accent/10 p-4 space-y-2.5 text-xs">
                    <div className="font-semibold text-accent">
                      PayGood Checkout Ready · Invoice {paygoodInvoiceNumber}
                    </div>
                    <p className="text-muted-foreground">
                      Complete your {donateCurrency} {donateAmount} sadaqah directly on PayGood&apos;s secure checkout page.
                    </p>
                    <a
                      data-testid="link-paygood-hosted-checkout"
                      href={paygoodCheckoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold"
                    >
                      Open PayGood Checkout <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!donorFirstName.trim() || !donorLastName.trim() || !donorEmail.trim()) {
                        toast({ title: "Donor name and email required", description: "PayGood uses these for your official receipt." });
                        return;
                      }
                      paygoodDonate.mutate(
                        {
                          code,
                          data: {
                            donorFirstName: donorFirstName.trim(),
                            donorLastName: donorLastName.trim(),
                            donorEmail: donorEmail.trim(),
                            amountCents: Math.max(100, Math.round(donateAmount * 100)),
                            currency: donateCurrency,
                          },
                        },
                        {
                          onSuccess: (res) => {
                            setPaygoodCheckoutUrl(res.checkoutUrl);
                            setPaygoodInvoiceNumber(res.invoiceNumber);
                            window.open(res.checkoutUrl, "_blank", "noopener,noreferrer");
                          },
                          onError: (err: unknown) => {
                            const msg =
                              (err as { data?: { error?: string } })?.data?.error ??
                              "Could not create PayGood checkout.";
                            toast({ title: "PayGood checkout unavailable", description: msg });
                          },
                        },
                      );
                    }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex gap-1.5">
                        {[10, 25, 50, 100].map((amt) => (
                          <button
                            type="button"
                            key={amt}
                            onClick={() => setDonateAmount(amt)}
                            className={`rounded-full px-3 py-1 text-xs font-mono border transition-colors ${
                              donateAmount === amt
                                ? "border-primary bg-primary/15 text-primary"
                                : "border-border text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {donateCurrency === "GBP" ? "£" : "$"}
                            {amt}
                          </button>
                        ))}
                      </div>
                      <select
                        value={donateCurrency}
                        onChange={(e) => setDonateCurrency(e.target.value as PaygoodDonationInputCurrency)}
                        className="rounded-lg border border-input bg-background/60 px-2 py-1 text-xs font-mono"
                      >
                        <option value="USD">USD</option>
                        <option value="CAD">CAD</option>
                        <option value="GBP">GBP</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        data-testid="input-donor-first"
                        value={donorFirstName}
                        onChange={(e) => setDonorFirstName(e.target.value)}
                        placeholder="First name"
                        className="w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-xs outline-none focus:border-primary/60"
                      />
                      <input
                        data-testid="input-donor-last"
                        value={donorLastName}
                        onChange={(e) => setDonorLastName(e.target.value)}
                        placeholder="Last name"
                        className="w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-xs outline-none focus:border-primary/60"
                      />
                    </div>
                    <input
                      data-testid="input-donor-email"
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="Receipt email (for PayGood invoice)"
                      className="w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-xs outline-none focus:border-primary/60"
                    />

                    {paygoodStatus.data && !paygoodStatus.data.configured && (
                      <div className="rounded-xl border border-primary/35 bg-primary/10 px-3 py-2 text-[11px] text-primary">
                        PayGood API integration is wired ({paygoodStatus.data.mode} mode) — add{" "}
                        <span className="font-mono">PAYGOOD_API_KEY</span> &amp;{" "}
                        <span className="font-mono">PAYGOOD_MERCHANT_ID</span> in Secrets to activate live checkout.
                      </div>
                    )}

                    <button
                      type="submit"
                      data-testid="button-paygood-checkout"
                      disabled={paygoodDonate.isPending || !paygoodStatus.data?.configured}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:opacity-95 transition-opacity disabled:opacity-50"
                    >
                      <HeartHandshake className="h-4 w-4" />
                      {paygoodDonate.isPending
                        ? "Creating PayGood Invoice…"
                        : `Pay via PayGood (${donateCurrency === "GBP" ? "£" : "$"}${donateAmount})`}
                    </button>
                  </form>
                )}

                <div className="flex flex-col gap-2 pt-1 border-t border-border/50">
                  <a
                    data-testid="link-proceed-official-donate"
                    href={room.officialDonationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-border py-2 text-xs text-foreground hover:border-primary/40 transition-colors"
                  >
                    Visit official masjid site ({donationHost})
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  {room.officialRegistryUrl && (
                    <a
                      data-testid="link-verify-registry"
                      href={room.officialRegistryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-border/60 py-2 text-xs text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
                    >
                      Verify on {room.charityAuthority} registry
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
      </AnimatePresence>

      <AnimatePresence>
        {showQr && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQr(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          >
            <motion.div
              data-testid="modal-room-qr"
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-border bg-card p-6 text-center shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                  Masjid Entrance QR
                </span>
                <button
                  onClick={() => setShowQr(false)}
                  className="rounded-full p-1 text-muted-foreground hover:text-foreground"
                  aria-label="Close QR modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h2 className="font-display text-xl">{room.name}</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Scan to join this live synced Taraweeh HUD — no login required
              </p>
              <div className="my-5 inline-flex items-center justify-center rounded-2xl border border-primary/30 bg-[#f7efe1] p-3">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt={`QR code to join room ${room.code}`} className="h-52 w-52 rounded-lg" />
                ) : (
                  <div className="h-52 w-52 animate-pulse rounded-lg bg-muted" />
                )}
              </div>
              <div className="font-mono text-lg tracking-[0.28em] text-primary">{room.code}</div>
              <button
                data-testid="button-copy-invite-link"
                onClick={() => {
                  void copyText(joinUrl, "Invite link copied", joinUrl);
                }}
                className={`${btn} mt-4 w-full`}
              >
                <Copy className="h-3.5 w-3.5" /> Copy room link
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Shell>
  );
}

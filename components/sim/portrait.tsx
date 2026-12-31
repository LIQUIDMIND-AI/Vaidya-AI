"use client";

// SIM-01: illustrated persona portraits and the spoken intro. The figures are drawn in SVG here
// (no image files). Narration uses the browser's own speech voice when there is one, and always
// shows the words as captions, so it works with the sound off.

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { SimPersona } from "@/data/sim";
import { cn } from "@/lib/utils";

interface Look {
  skin: string;
  shade: string;
  hair: string;
  style: "bun" | "short" | "cap" | "long";
  outfit: "coat" | "scrubs" | "shirt";
  noSteth?: boolean;
  accent: string;
  bg: [string, string];
  glasses?: boolean;
  stubble?: boolean;
  moustache?: boolean;
}

// Illustration colours are fixed (skin, hair, cloth), so they are plain values and not theme tokens.
const LOOKS: Record<string, Look> = {
  ananya: { skin: "#c98d63", shade: "#ad7350", hair: "#2a1c17", style: "bun", outfit: "coat", accent: "#1f8a84", bg: ["#dff3f0", "#b5dfd9"] },
  arjun: { skin: "#b97f57", shade: "#9c6845", hair: "#1e1b1b", style: "short", outfit: "coat", accent: "#3466b0", bg: ["#e2ecfa", "#bcd0ee"], glasses: true, stubble: true },
  vikram: { skin: "#a9714b", shade: "#8e5c3b", hair: "#9a9fa5", style: "cap", outfit: "scrubs", accent: "#2f8f6b", bg: ["#e1f3e9", "#b9dfca"], moustache: true },
  mary: { skin: "#c58a61", shade: "#a9714d", hair: "#241812", style: "bun", outfit: "scrubs", accent: "#7b5fb0", bg: ["#eee8f8", "#d3c6ed"] },
  farhan: { skin: "#b98561", shade: "#9c6c4b", hair: "#1c1a19", style: "short", outfit: "coat", accent: "#c27a1e", bg: ["#fbf1de", "#f0d9ae"], stubble: true, noSteth: true },
  suresh: { skin: "#a8734f", shade: "#8c5d3e", hair: "#2b2420", style: "short", outfit: "shirt", accent: "#4a6a8a", bg: ["#e7eef4", "#c8d6e2"], glasses: true, moustache: true, noSteth: true },
  meenal: { skin: "#d39b72", shade: "#b77f59", hair: "#3a2219", style: "long", outfit: "scrubs", accent: "#b0455a", bg: ["#fae6e6", "#efc4c8"] },
};
LOOKS.sameer = { skin: "#b47c55", shade: "#986544", hair: "#191717", style: "short", outfit: "scrubs", accent: "#2c6f9a", bg: ["#e0eff8", "#b9d8ea"], stubble: true };
LOOKS.kavita = { skin: "#cf9469", shade: "#b27a54", hair: "#2f2019", style: "bun", outfit: "coat", accent: "#8a4f9e", bg: ["#f3e8f7", "#dcc4e6"], glasses: true, noSteth: true };
LOOKS.rohit = { skin: "#bd8660", shade: "#a06e4c", hair: "#232020", style: "short", outfit: "coat", accent: "#4f5d75", bg: ["#e8ebf1", "#c9d0dd"], glasses: true, noSteth: true };
const fallback = LOOKS.ananya;
const lookOf = (id: string) => LOOKS[id] ?? fallback;

const box = { transformBox: "fill-box" as const, transformOrigin: "center" as const };

function Figure({ look, talking = false, still = false }: { look: Look; talking?: boolean; still?: boolean }) {
  const { skin, shade, hair, accent } = look;
  const coat = look.outfit === "coat";
  return (
    <>
      {/* hair behind the head */}
      {look.style === "long" && <path d="M58 98C52 48 78 38 100 38s48 10 42 60l4 60c-14 10-26 2-28-12H82c-2 14-14 22-28 12Z" fill={hair} />}
      {look.style === "bun" && <circle cx="100" cy="41" r="15" fill={hair} />}

      {/* shoulders */}
      <path d="M22 212c0-40 30-58 62-62h32c32 4 62 22 62 62Z" fill={coat ? "#fbfdfd" : accent} />
      {coat ? (
        <>
          <path d="M84 150l16 38 16-38Z" fill={accent} />
          <path d="M84 150l16 38-12 24M116 150l-16 38 12 24" fill="none" stroke="#cbd9d9" strokeWidth="2" strokeLinejoin="round" />
          <rect x="126" y="186" width="24" height="3" rx="1.5" fill="#cbd9d9" />
        </>
      ) : look.outfit === "shirt" ? (
        <>
          <path d="M86 150l14 20 14-20Z" fill={skin} />
          <path d="M84 150l16 20-12 12-10-28ZM116 150l-16 20 12 12 10-28Z" fill="#ffffff" opacity="0.92" />
          <path d="M80 154l15 42M120 154l-15 42" fill="none" stroke="#d9534f" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="89" y="193" width="22" height="16" rx="2.5" fill="#ffffff" />
          <rect x="93" y="197" width="14" height="2.5" rx="1" fill={accent} opacity="0.8" />
          <rect x="93" y="202" width="9" height="2" rx="1" fill="#9aa7a7" />
        </>
      ) : (
        <>
          <path d="M85 150l15 26 15-26Z" fill={skin} />
          <path d="M85 150l15 26 15-26" fill="none" stroke="#00000022" strokeWidth="3" strokeLinejoin="round" />
          <rect x="124" y="182" width="22" height="15" rx="2.5" fill="#ffffff" opacity="0.92" />
          <rect x="128" y="186" width="14" height="2.5" rx="1" fill={accent} opacity="0.7" />
          <rect x="128" y="191" width="9" height="2" rx="1" fill="#9aa7a7" />
        </>
      )}

      {/* neck */}
      <path d="M88 124h24v28a12 12 0 0 1-24 0Z" fill={skin} />
      <path d="M88 132q12 12 24 0v-8H88Z" fill={shade} opacity="0.55" />

      {/* stethoscope */}
      {!look.noSteth && (
        <>
          <path d="M79 153c-6 34 12 46 21 46s27-12 21-46" fill="none" stroke="#39424e" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="100" cy="203" r="6.5" fill="#39424e" />
          <circle cx="100" cy="203" r="2.8" fill="#b4bec9" />
        </>
      )}

      {/* head */}
      <circle cx="63" cy="98" r="7" fill={skin} />
      <circle cx="137" cy="98" r="7" fill={skin} />
      <ellipse cx="100" cy="94" rx="37" ry="43" fill={skin} />
      {look.stubble && <path d="M65 106c4 36 66 36 70 0-6 20-18 25-35 25s-29-5-35-25Z" fill={hair} opacity="0.3" />}
      <circle cx="78" cy="112" r="6.5" fill="#e0665c" opacity="0.16" />
      <circle cx="122" cy="112" r="6.5" fill="#e0665c" opacity="0.16" />

      {/* hair in front */}
      {(look.style === "bun" || look.style === "long") && <path d="M63 98c-5-42 17-52 37-52s42 10 37 52c-3-16-13-28-33-30-12 10-30 14-41 30Z" fill={hair} />}
      {look.style === "short" && <path d="M63 92c-5-38 17-48 37-48 22 0 42 10 37 48-4-14-11-24-37-24-24 0-33 10-37 24Z" fill={hair} />}
      {look.style === "cap" && (
        <>
          <path d="M62 100v-12h5v10ZM138 100v-12h-5v10Z" fill={hair} />
          <path d="M60 90c-4-42 20-50 40-50s44 8 40 50c-13-10-67-10-80 0Z" fill={accent} />
          <path d="M60 90c13-10 67-10 80 0" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.55" />
        </>
      )}

      {/* face */}
      <path d="M77 85q8-5 15-1M108 84q7-4 15 1" fill="none" stroke={look.style === "cap" ? "#6f7479" : hair} strokeWidth="2.6" strokeLinecap="round" />
      <motion.g style={box} animate={still ? undefined : { scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4.2, times: [0, 0.93, 0.965, 1], repeat: Infinity }}>
        <ellipse cx="86" cy="97" rx="3.7" ry="4.5" fill="#2a2020" />
        <ellipse cx="114" cy="97" rx="3.7" ry="4.5" fill="#2a2020" />
        <circle cx="87.3" cy="95.4" r="1.1" fill="#ffffff" />
        <circle cx="115.3" cy="95.4" r="1.1" fill="#ffffff" />
      </motion.g>
      {look.glasses && (
        <g fill="none" stroke="#2b2f38" strokeWidth="2.2">
          <rect x="72.5" y="87" width="25" height="19" rx="7" />
          <rect x="102.5" y="87" width="25" height="19" rx="7" />
          <path d="M97.5 95h5M72.5 94l-8-2M127.5 94l8-2" />
        </g>
      )}
      <path d="M100 100q-4 9 1 11" fill="none" stroke={shade} strokeWidth="2.2" strokeLinecap="round" />
      {look.moustache && <path d="M85 116q15-9 30 0-15 4-30 0Z" fill={hair} />}
      {talking ? (
        <motion.ellipse cx="100" cy="122" rx="6.5" fill="#7a2f33" animate={{ ry: [1.2, 5, 2.2, 6, 1.5, 4, 1.2] }} transition={{ duration: 0.9, repeat: Infinity }} />
      ) : (
        <path d="M89 119q11 9 22 0" fill="none" stroke="#8a3b3b" strokeWidth="2.6" strokeLinecap="round" />
      )}
    </>
  );
}

/** Large portrait for the scene player. `action` sits top right (the Play button). */
export function Portrait({ persona, className, talking, action }: { persona: SimPersona; className?: string; talking?: boolean; action?: React.ReactNode }) {
  const look = lookOf(persona.id);
  return (
    <div className={cn("relative overflow-hidden rounded-xl border border-border", className)} style={{ background: `linear-gradient(160deg, ${look.bg[0]}, ${look.bg[1]})` }}>
      <span className="absolute top-3 left-3 z-10 rounded-full bg-white/75 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-700 backdrop-blur">{persona.department}</span>
      {action && <div className="absolute top-2.5 right-2.5 z-10">{action}</div>}
      <motion.svg viewBox="0 0 200 212" role="img" aria-label={`Illustration of ${persona.name}`} className="absolute inset-x-0 bottom-0 mx-auto h-[92%]" animate={talking ? { y: [0, -2, 0] } : { y: 0 }} transition={talking ? { duration: 1.4, repeat: Infinity } : { duration: 0.2 }}>
        <Figure look={look} talking={talking} />
      </motion.svg>
    </div>
  );
}

/** Round head-and-shoulders avatar for lists. */
export function PersonaAvatar({ persona, className }: { persona: SimPersona; className?: string }) {
  const look = lookOf(persona.id);
  return (
    <span aria-hidden className={cn("inline-block size-12 shrink-0 overflow-hidden rounded-full border border-border", className)} style={{ background: `linear-gradient(160deg, ${look.bg[0]}, ${look.bg[1]})` }}>
      <svg viewBox="36 20 128 128" className="size-full">
        <Figure look={look} still />
      </svg>
    </span>
  );
}

/** The four doctors side by side, for the welcome banner. */
export function Lineup({ personas, className }: { personas: SimPersona[]; className?: string }) {
  return (
    <div aria-hidden className={cn("flex items-end", className)}>
      {personas.map((p, i) => (
        <motion.svg key={p.id} viewBox="0 0 200 212" className="-ml-16 h-full w-auto shrink-0 first:ml-0" style={{ aspectRatio: "200 / 212" }} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 * i, ease: "easeOut" }}>
          <Figure look={lookOf(p.id)} still />
        </motion.svg>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ narration */

const femaleHint = /female|woman|heera|neerja|swara|zira|samantha|veena|susan|hazel/i;
const maleHint = /\bmale\b|ravi|prabhat|hemant|david|daniel|george|rishi|mark/i;

function pickVoice(kind: "f" | "m") {
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  const hint = kind === "f" ? femaleHint : maleHint;
  const indian = all.filter((v) => /en[-_]in/i.test(v.lang));
  return indian.find((v) => hint.test(v.name)) ?? all.find((v) => hint.test(v.name)) ?? indian[0] ?? all[0];
}

/** Plays the lines one after another. Captions always advance, with or without a speech voice. */
export function useNarration(lines: string[], voice: "f" | "m") {
  const [index, setIndex] = useState<number | null>(null);
  const run = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = useCallback(() => {
    run.current++;
    if (timer.current) clearTimeout(timer.current);
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setIndex(null);
  }, []);

  const play = useCallback(() => {
    stop();
    const id = ++run.current;
    const synth = typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null;
    const say = (i: number) => {
      if (run.current !== id) return;
      if (timer.current) clearTimeout(timer.current);
      if (i >= lines.length) return setIndex(null);
      setIndex(i);
      let moved = false;
      const next = () => {
        if (moved) return;
        moved = true;
        say(i + 1);
      };
      // Safety net: move on by reading time if the browser has no voice or never reports the end.
      timer.current = setTimeout(next, lines[i].length * 85 + 2500);
      if (synth) {
        const u = new SpeechSynthesisUtterance(lines[i]);
        const v = pickVoice(voice);
        if (v) u.voice = v;
        u.lang = v?.lang ?? "en-IN";
        u.pitch = voice === "f" ? 1.1 : 0.85;
        u.rate = 0.98;
        u.onend = next;
        synth.speak(u);
      }
    };
    say(0);
  }, [lines, voice, stop]);

  useEffect(() => stop, [stop]);

  return { playing: index !== null, index, line: index === null ? null : lines[index], play, stop };
}

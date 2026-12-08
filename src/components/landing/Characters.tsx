"use client";

// Line-drawn characters for the story. Meera (freelancer, hair bun) and Kabir
// (café owner, whose head is a coffee cup). One stroke weight, ink on white,
// highlighter yellow for "Unvague" moments and red for trouble. Animations are
// SVG <animate> elements, left out entirely when the visitor prefers reduced motion.

import { useEffect, useRef, useState } from "react";
import { useInView } from "./useInView";

const INK = "#0b0b0c";
const YELLOW = "#ffe14d";
const RED = "#e5484d";
const G = 132; // ground line
// Each little animation plays a few times and then rests, to spare phone batteries.
const LOOPS = "5";

const line = {
  stroke: INK,
  strokeWidth: 2.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  fill: "none",
};

function useMotion(): boolean {
  const [motion, setMotion] = useState<boolean>(false);
  useEffect(() => {
    const t = window.setTimeout(
      () => setMotion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches),
      0,
    );
    return () => window.clearTimeout(t);
  }, []);
  return motion;
}

type Mood = "smile" | "worried" | "flat" | "grin";

function Mouth({ x, y, mood }: { x: number; y: number; mood: Mood }) {
  if (mood === "smile") return <path {...line} strokeWidth={1.8} d={`M${x - 4} ${y} Q${x} ${y + 3.5} ${x + 4} ${y}`} />;
  if (mood === "grin") return <path d={`M${x - 5} ${y - 1} Q${x} ${y + 6} ${x + 5} ${y - 1} Z`} fill={INK} />;
  if (mood === "worried") return <path {...line} strokeWidth={1.8} d={`M${x - 4} ${y + 2} Q${x} ${y - 2} ${x + 4} ${y + 2}`} />;
  return <path {...line} strokeWidth={1.8} d={`M${x - 3.5} ${y + 1} L${x + 3.5} ${y + 1}`} />;
}

type MeeraArms = "down" | "type" | "head" | "lens" | "five";

function Meera({ x, arms = "down", mood = "smile" }: { x: number; arms?: MeeraArms; mood?: Mood }) {
  const sh = G - 60; // shoulder
  const armPaths: Record<MeeraArms, string> = {
    down: `M${x} ${sh} L${x - 12} ${G - 40} M${x} ${sh} L${x + 12} ${G - 40}`,
    type: `M${x} ${sh} L${x + 14} ${G - 46} L${x + 24} ${G - 48} M${x} ${sh} L${x + 10} ${G - 44} L${x + 20} ${G - 46}`,
    head: `M${x} ${sh} L${x - 15} ${G - 70} L${x - 9} ${G - 86} M${x} ${sh} L${x + 12} ${G - 40}`,
    lens: `M${x} ${sh} L${x + 14} ${G - 58} L${x + 24} ${G - 66} M${x} ${sh} L${x - 12} ${G - 40}`,
    five: `M${x} ${sh} L${x + 10} ${G - 74} L${x + 16} ${G - 90} M${x} ${sh} L${x - 12} ${G - 40}`,
  };
  return (
    <g>
      <circle cx={x - 7} cy={G - 90} r={4.6} fill={INK} />
      <circle cx={x} cy={G - 78} r={10} {...line} fill="#fff" />
      <circle cx={x - 3.5} cy={G - 79} r={1.3} fill={INK} />
      <circle cx={x + 3.5} cy={G - 79} r={1.3} fill={INK} />
      <Mouth x={x} y={G - 74} mood={mood} />
      <path {...line} d={`M${x} ${G - 68} L${x} ${G - 32} M${x} ${G - 32} L${x - 9} ${G} M${x} ${G - 32} L${x + 9} ${G}`} />
      <path {...line} d={armPaths[arms]} />
    </g>
  );
}

type KabirArms = "down" | "phone" | "angry" | "thumb" | "five";

function Kabir({
  x,
  arms = "down",
  mood = "smile",
  motion,
}: {
  x: number;
  arms?: KabirArms;
  mood?: Mood;
  motion: boolean;
}) {
  const sh = G - 60;
  const armPaths: Record<KabirArms, string> = {
    down: `M${x} ${sh} L${x - 12} ${G - 40} M${x} ${sh} L${x + 12} ${G - 40}`,
    phone: `M${x} ${sh} L${x - 12} ${G - 40} M${x} ${sh} L${x + 10} ${G - 50} L${x + 13} ${G - 62}`,
    angry: `M${x} ${sh} L${x - 14} ${G - 52} L${x - 12} ${G - 70} M${x} ${sh} L${x + 14} ${G - 52} L${x + 12} ${G - 70}`,
    thumb: `M${x} ${sh} L${x - 12} ${G - 40} M${x} ${sh} L${x + 14} ${G - 58} L${x + 16} ${G - 74}`,
    five: `M${x} ${sh} L${x - 10} ${G - 74} L${x - 16} ${G - 90} M${x} ${sh} L${x + 12} ${G - 40}`,
  };
  const steam = (dx: number, delay: string) => (
    <path {...line} strokeWidth={1.6} stroke={INK} opacity={0.5} d={`M${x + dx} ${G - 94} q-3 -4 0 -8 q3 -4 0 -8`}>
      {motion ? (
        <>
          <animateTransform attributeName="transform" type="translate" values="0 2; 0 -3; 0 2" dur="2.4s" begin={delay} repeatCount={LOOPS} />
          <animate attributeName="opacity" values="0;0.6;0" dur="2.4s" begin={delay} repeatCount={LOOPS} />
        </>
      ) : null}
    </path>
  );
  return (
    <g>
      {steam(-3, "0s")}
      {steam(4, "1.2s")}
      {/* cup head */}
      <path {...line} fill="#fff" d={`M${x - 11} ${G - 90} L${x + 11} ${G - 90} L${x + 8} ${G - 68} L${x - 8} ${G - 68} Z`} />
      <path {...line} d={`M${x + 10} ${G - 86} q8 1 6 9 q-1 4 -7 4`} />
      <circle cx={x - 3.5} cy={G - 82} r={1.3} fill={INK} />
      <circle cx={x + 3.5} cy={G - 82} r={1.3} fill={INK} />
      <Mouth x={x} y={G - 77} mood={mood} />
      <path {...line} d={`M${x} ${G - 68} L${x} ${G - 32} M${x} ${G - 32} L${x - 9} ${G} M${x} ${G - 32} L${x + 9} ${G}`} />
      {/* apron */}
      <path {...line} strokeWidth={1.4} d={`M${x - 6} ${G - 56} L${x + 6} ${G - 56} L${x + 8} ${G - 36} L${x - 8} ${G - 36} Z`} />
      <path {...line} d={armPaths[arms]} />
      {arms === "phone" ? <rect x={x + 9} y={G - 74} width={8} height={13} rx={1.5} {...line} fill="#fff" /> : null}
      {arms === "angry" ? (
        <path {...line} stroke={RED} strokeWidth={2} d={`M${x - 22} ${G - 96} l-5 -5 M${x + 22} ${G - 96} l5 -5 M${x} ${G - 104} l0 -6`} />
      ) : null}
    </g>
  );
}

function Ground() {
  return <path {...line} strokeWidth={1.4} opacity={0.25} d={`M8 ${G} L232 ${G}`} />;
}

function Desk({ x }: { x: number }) {
  return (
    <g>
      <path {...line} d={`M${x} ${G - 46} L${x + 56} ${G - 46} M${x + 6} ${G - 46} L${x + 6} ${G} M${x + 50} ${G - 46} L${x + 50} ${G}`} />
      {/* laptop */}
      <path {...line} fill="#fff" d={`M${x + 10} ${G - 48} L${x + 32} ${G - 48} L${x + 36} ${G - 68} L${x + 16} ${G - 68} Z`} />
    </g>
  );
}

/** SVG whose <animate> elements run only while it is on screen. */
function PausableSvg(props: React.SVGProps<SVGSVGElement>) {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref);
  useEffect(() => {
    const svg = ref.current;
    if (!svg || typeof svg.pauseAnimations !== "function") return;
    if (inView) svg.unpauseAnimations();
    else svg.pauseAnimations();
  }, [inView]);
  return <svg ref={ref} {...props} />;
}

function Scene({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <PausableSvg viewBox="0 6 240 134" role="img" aria-label={label} className="h-auto w-full max-w-[20rem]">
      {children}
    </PausableSvg>
  );
}

/* ── 1. The message arrives: Kabir sends, a bubble flies to Meera ─────────── */
export function SceneMessage() {
  const motion = useMotion();
  return (
    <Scene label="Kabir sends a message from his phone to Meera at her laptop">
      <Ground />
      <Kabir x={44} arms="phone" motion={motion} />
      <Desk x={150} />
      <Meera x={140} arms="type" />
      <g transform={motion ? undefined : "translate(46 0)"}>
        <rect x={60} y={30} width={30} height={18} rx={9} {...line} fill={YELLOW} />
        <path {...line} fill={YELLOW} d="M66 47 l-4 6 l9 -5" />
        <circle cx={69} cy={39} r={1.4} fill={INK} />
        <circle cx={75} cy={39} r={1.4} fill={INK} />
        <circle cx={81} cy={39} r={1.4} fill={INK} />
        {motion ? (
          <>
            <animateTransform attributeName="transform" type="translate" values="0 0; 92 4; 92 4" keyTimes="0;0.6;1" dur="3s" repeatCount={LOOPS} />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.75;1" dur="3s" repeatCount={LOOPS} />
          </>
        ) : null}
      </g>
    </Scene>
  );
}

/* ── 2. What Meera heard: a blurry thought cloud of guesses ─────────────── */
export function SceneHeard() {
  const motion = useMotion();
  return (
    <Scene label="Meera imagines a plan in a blurry thought cloud">
      <defs>
        <filter id="unvague-blur">
          <feGaussianBlur stdDeviation="1.8" />
        </filter>
      </defs>
      <Ground />
      <Desk x={120} />
      <Meera x={108} arms="type" mood="smile" />
      <circle cx={92} cy={46} r={2.5} {...line} strokeWidth={1.6} />
      <circle cx={84} cy={36} r={3.5} {...line} strokeWidth={1.6} />
      {/* The blur stays fixed (animating a blur is heavy on phones); the cloud just fades in and out. */}
      <g filter="url(#unvague-blur)">
        {motion ? <animate attributeName="opacity" values="1;0.45;1" dur="3.6s" repeatCount={LOOPS} /> : null}
        <path
          {...line}
          strokeWidth={1.8}
          fill="#fff"
          d="M30 30 q-10 -16 8 -20 q6 -12 22 -6 q12 -10 26 0 q16 -4 18 12 q14 6 2 18 q2 14 -16 12 q-10 8 -24 2 q-16 6 -22 -6 q-16 -2 -14 -12 Z"
        />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={40 + i * 11} y={18} width={8} height={11} rx={1} {...line} strokeWidth={1.4} fill="#f1f1ef" />
        ))}
        <text x={44} y={44} fontSize={9} fontFamily="ui-monospace, monospace" fill={INK}>
          2 weeks?
        </text>
      </g>
    </Scene>
  );
}

/* ── 3. The plan meets the client: angry Kabir, pages piling up ─────────── */
export function SceneTrouble() {
  const motion = useMotion();
  const pages = [0, 1, 2, 3, 4, 5];
  return (
    <Scene label="Kabir is upset and extra pages pile up on Meera's desk">
      <Ground />
      <Kabir x={40} arms="angry" mood="worried" motion={motion} />
      <Meera x={196} arms="head" mood="worried" />
      <path {...line} d={`M110 ${G - 30} L170 ${G - 30} M116 ${G - 30} L116 ${G} M164 ${G - 30} L164 ${G}`} />
      {pages.map((i) => (
        <rect key={i} x={124 + (i % 2) * 3} y={G - 40 - i * 9} width={30} height={9} rx={1} {...line} strokeWidth={1.6} fill={i > 2 ? "#fde2e2" : "#fff"}>
          {motion ? (
            <animate
              attributeName="opacity"
              values="0;0;1;1;0"
              keyTimes={`0;${(i * 0.12).toFixed(2)};${(i * 0.12 + 0.06).toFixed(2)};0.92;1`}
              dur="4s"
              repeatCount={LOOPS}
            />
          ) : null}
        </rect>
      ))}
      <text x={180} y={G - 102} fontSize={14} fontWeight={700} fill={RED} fontFamily="ui-sans-serif, system-ui">
        !
      </text>
      <path d={`M${206} ${G - 92} q2 4 0 6 q-2 -2 0 -6 Z`} fill="#7cc7ff" />
    </Scene>
  );
}

/* ── 4. Through Unvague: a lens sweeps the message, words come into focus ── */
export function SceneLens() {
  const motion = useMotion();
  const words = [
    { x: 20, w: 22, vague: false },
    { x: 46, w: 30, vague: true },
    { x: 80, w: 26, vague: false },
    { x: 110, w: 34, vague: true },
    { x: 148, w: 22, vague: false },
    { x: 174, w: 30, vague: true },
    { x: 208, w: 16, vague: false },
  ];
  const row = (sharp: boolean) =>
    words.map((w) => (
      <rect
        key={`${sharp}-${w.x}`}
        x={w.x}
        y={26}
        width={w.w}
        height={9}
        rx={2}
        fill={sharp && w.vague ? YELLOW : sharp ? INK : "#9a9a9a"}
        stroke={sharp && w.vague ? INK : "none"}
        strokeWidth={1.2}
      />
    ));
  return (
    <Scene label="Meera sweeps a magnifying lens over the message and vague words come into focus">
      <defs>
        <filter id="unvague-soft">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <clipPath id="unvague-lens-clip">
          <circle cx={60} cy={30} r={19}>
            {motion ? <animate attributeName="cx" values="40;200;40" dur="5s" repeatCount={LOOPS} /> : null}
          </circle>
        </clipPath>
      </defs>
      <g filter="url(#unvague-soft)" opacity={0.7}>
        {row(false)}
      </g>
      <g clipPath="url(#unvague-lens-clip)">
        <rect x={0} y={0} width={240} height={60} fill="#fff" />
        {row(true)}
      </g>
      <g>
        <circle cx={60} cy={30} r={19} {...line} strokeWidth={2.8} />
        <path {...line} strokeWidth={3.4} d="M73 44 L84 58" />
        {motion ? <animateTransform attributeName="transform" type="translate" values="-20 0;140 0;-20 0" dur="5s" repeatCount={LOOPS} /> : null}
      </g>
      <Ground />
      <Meera x={120} arms="lens" mood="smile" />
      <path {...line} strokeWidth={1.6} opacity={0.35} d={`M144 ${G - 66} L150 60`} strokeDasharray="2 4" />
    </Scene>
  );
}

/* ── 5. Kabir answers: thumbs up, readiness bar fills ───────────────────── */
export function SceneAnswer() {
  const motion = useMotion();
  return (
    <Scene label="Kabir answers with a thumbs up and the readiness bar fills from 23 to 72">
      <Ground />
      <Kabir x={50} arms="thumb" mood="smile" motion={motion} />
      <rect x={120} y={52} width={100} height={10} rx={5} fill="#f1f1ef" stroke={INK} strokeWidth={1.4} />
      <rect x={120} y={52} width={72} height={10} rx={5} fill={INK}>
        {motion ? <animate attributeName="width" values="23;23;72;72" keyTimes="0;0.25;0.6;1" dur="4s" repeatCount={LOOPS} /> : null}
      </rect>
      <text x={120} y={44} fontSize={9} fontFamily="ui-monospace, monospace" fill={INK} opacity={0.55}>
        READINESS
      </text>
      <g>
        <rect x={168} y={74} width={52} height={18} rx={9} fill={YELLOW} stroke={INK} strokeWidth={1.4} />
        <text x={194} y={86.5} fontSize={10} fontWeight={700} textAnchor="middle" fontFamily="ui-monospace, monospace" fill={INK}>
          +49
        </text>
        {motion ? <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.55;0.65;1" dur="4s" repeatCount={LOOPS} /> : null}
      </g>
    </Scene>
  );
}

/* ── 6. Work starts: high five, a little confetti ───────────────────────── */
export function SceneKickoff() {
  const motion = useMotion();
  const bits = [
    { x: 104, c: YELLOW, d: "0s" },
    { x: 116, c: INK, d: "0.5s" },
    { x: 128, c: YELLOW, d: "1s" },
    { x: 138, c: INK, d: "0.3s" },
    { x: 96, c: INK, d: "1.3s" },
  ];
  return (
    <Scene label="Meera and Kabir high-five as work starts">
      <Ground />
      <Meera x={100} arms="five" mood="grin" />
      <Kabir x={132} arms="five" mood="grin" motion={motion} />
      <path {...line} stroke={YELLOW} strokeWidth={3} d="M112 28 l-4 -6 M120 24 l0 -8 M128 28 l4 -6" />
      {bits.map((b) => (
        <rect key={b.x} x={b.x} y={30} width={4} height={6} rx={1} fill={b.c} opacity={motion ? 0 : 1}>
          {motion ? (
            <>
              <animateTransform attributeName="transform" type="translate" values="0 0; 4 60" dur="2.2s" begin={b.d} repeatCount={LOOPS} />
              <animate attributeName="opacity" values="1;1;0" keyTimes="0;0.7;1" dur="2.2s" begin={b.d} repeatCount={LOOPS} />
            </>
          ) : null}
        </rect>
      ))}
    </Scene>
  );
}

/* ── Cast: the two characters introduced side by side ──────────────────── */
export function Cast() {
  const motion = useMotion();
  return (
    <div className="flex flex-wrap items-end gap-8">
      <figure className="flex flex-col items-center">
        <svg viewBox="70 30 60 110" className="h-36 w-auto" role="img" aria-label="Meera, a freelance web designer">
          <Meera x={100} arms="down" />
        </svg>
        <figcaption className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-black/70">Meera · freelancer</figcaption>
      </figure>
      <figure className="flex flex-col items-center">
        <PausableSvg viewBox="70 20 60 120" className="h-36 w-auto" role="img" aria-label="Kabir, who runs a café; his head is a coffee cup">
          <Kabir x={100} arms="down" motion={motion} />
        </PausableSvg>
        <figcaption className="mt-1 font-mono text-[11px] uppercase tracking-[0.16em] text-black/70">Kabir · café owner</figcaption>
      </figure>
    </div>
  );
}

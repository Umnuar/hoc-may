import type { JSX } from "react";
import type { Subject } from "./content";

// Hand-drawn-style subject motifs, drawn with currentColor so day/night
// themes color them via the existing --accent/--purple tokens. Decorative only.
const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

export type MotifComponent = (props: { size?: number }) => JSX.Element;

export function ParabolaMotif({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <path d="M4 21 Q 14 -2 24 21" {...stroke} />
      <path d="M3 24 H 25" {...stroke} strokeDasharray="1.5 3.5" opacity="0.6" />
      <circle cx="14" cy="9.5" r="2" {...stroke} opacity="0.55" />
    </svg>
  );
}

export function OrbitMotif({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <circle cx="14" cy="14" r="3.2" {...stroke} />
      <ellipse cx="14" cy="14" rx="11" ry="5" {...stroke} opacity="0.7" transform="rotate(-24 14 14)" />
      <circle cx="23.2" cy="9.4" r="1.8" {...stroke} opacity="0.55" />
    </svg>
  );
}

export function BubblesMotif({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <path
        d="M6.5 4 h10.5 a3 3 0 0 1 3 3 v3.5 a3 3 0 0 1 -3 3 h-6.5 l-4 3.5 v-3.5 a3 3 0 0 1 -3 -3 V7 a3 3 0 0 1 3 -3z"
        {...stroke}
        transform="rotate(-3 11.5 10)"
      />
      <path
        d="M14.5 14.5 h7.5 a2.5 2.5 0 0 1 2.5 2.5 v2.8 a2.5 2.5 0 0 1 -2.5 2.5 h-1 v3 l-3.2 -3 h-3.3 a2.5 2.5 0 0 1 -2.5 -2.5 V17 a2.5 2.5 0 0 1 2.5 -2.5z"
        {...stroke}
        opacity="0.65"
        transform="rotate(2 18 19)"
      />
    </svg>
  );
}

export const motifs = {
  math: ParabolaMotif,
  physics: OrbitMotif,
  english: BubblesMotif,
} as const satisfies Record<Subject, MotifComponent>;

export function getMotif(subject: string): MotifComponent | null {
  return Object.hasOwn(motifs, subject)
    ? motifs[subject as keyof typeof motifs]
    : null;
}

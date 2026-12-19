import type { Subject } from "./content";
export function Art({ kind }: { kind: Subject }) {
  return (
    <svg
      viewBox="0 0 140 115"
      fill="none"
      stroke="#25243b"
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden
    >
      {kind === "math" ? (
        <g transform="rotate(-13 70 60)">
          <path d="M19 91 53 19 108 91Z" fill="#ffc65e" />
          <path d="M40 78 56 44 82 78Z" fill="#ffe5cf" />
          <path d="M31 72l6 3m1-17 6 3m1-17 6 3" />
          <g transform="rotate(38 98 54)">
            <path d="M86 12H106V84L96 102 86 84Z" fill="#ff8961" />
            <path
              d="M86 24V13Q96 6 106 13V24ZM86 84H106L96 102Z"
              fill="#fff8ed"
            />
            <path d="M96 35V76m-4 20h7" />
          </g>
        </g>
      ) : kind === "physics" ? (
        <g transform="translate(70 58) rotate(-24)">
          <circle r="12" fill="#698af7" />
          {[0, 60, 120].map((a) => (
            <ellipse key={a} rx="53" ry="19" transform={`rotate(${a})`} />
          ))}
          <circle cx="45" cy="-10" r="7" fill="#ffbc59" />
          <circle cx="-32" cy="-27" r="6" fill="white" />
          <circle cx="-13" cy="47" r="6" fill="#789aff" />
        </g>
      ) : (
        <>
          <path
            d="M65 47Q126 32 121 74Q119 89 106 91L109 104 87 94Q49 98 53 69Z"
            fill="#65bd9e"
          />
          <g transform="rotate(-10 65 52)">
            <path
              d="M21 46Q21 13 67 15T109 48Q109 80 57 76L33 89 37 70Q20 62 21 46Z"
              fill="#fffbee"
            />
            <text
              x="37"
              y="58"
              fontSize="33"
              fontWeight="900"
              fill="#25243b"
              stroke="none"
            >
              Hi!
            </text>
          </g>
        </>
      )}
      <path
        d="M115 9q0 9 8 10-8 1-8 10-1-9-8-10 7-1 8-10ZM17 29v10m-5-5h10"
        fill="#fff"
        className="subjectSparkle"
        strokeWidth="2.3"
      />
    </svg>
  );
}
export function Logo() {
  return (
    <svg
      width="45"
      height="40"
      viewBox="0 0 48 40"
      fill="#8273ff"
      stroke="#232239"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <path d="M13 34C-1 34-2 14 11 14 14-1 35 0 37 15 49 15 49 34 36 34Z" />
      <path d="M17 20v2m13-2v2m-10 4q4 5 7 0" />
    </svg>
  );
}

export function Bakery({ count, happy }: { count: number; happy: boolean }) {
  return (
    <svg
      className="bakery"
      viewBox="0 0 540 416"
      role="img"
      aria-label={`Tiệm bánh của mèo Mây, đã làm ${count} trên 3 món`}
      stroke="var(--art-ink, #32253a)"
      strokeWidth="3.4"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <pattern
          id="awning"
          width="120"
          height="90"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 -5H60V55a30 27 0 0 1-60 0Z" fill="var(--stripe)" />
          <path d="M60 -5H120V55a30 27 0 0 1-60 0Z" fill="var(--stripe-alt)" />
          <path
            d="M9 6V47M69 6V47"
            stroke="#fff"
            opacity=".26"
            strokeWidth="6"
          />
        </pattern>
        <pattern
          id="tiles"
          width="62"
          height="50"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0H62V50H0Z"
            fill="none"
            stroke="var(--tile)"
            strokeWidth="3"
          />
        </pattern>
        <g id="plate">
          <ellipse
            cy="8"
            rx="68"
            ry="14"
            fill="var(--plate-shadow)"
            stroke="none"
          />
          <ellipse rx="64" ry="14" fill="#fff8ec" />
          <ellipse rx="48" ry="8" fill="#f3d6b4" strokeWidth="2" />
        </g>
        <g id="spark">
          <path
            d="M0-13Q2-1 10 0Q2 2 0 13Q-2 2-10 0Q-2-1 0-13"
            fill="#ffd15c"
            strokeWidth="2.4"
          />
        </g>
        <g id="jar">
          <rect x="-23" y="-50" width="46" height="50" rx="10" fill="#fff4dc" />
          <path
            d="M-18-17Q-9-31 2-25T18-27V-7H-18Z"
            fill="#e49464"
            stroke="none"
          />
          <rect x="-22" y="-58" width="44" height="11" rx="5" fill="#574ec8" />
        </g>
      </defs>

      {/* Cozy bakery wall & subtle tiles */}
      <path fill="var(--wall)" stroke="none" d="M0 0H540V416H0Z" />
      <path fill="url(#tiles)" stroke="none" d="M0 0H540V314H0Z" />

      {/* Window with day sun / night crescent moon & stars */}
      <path fill="var(--sky)" d="M-5 69H134V262H-5" />
      <g className="daySun">
        <circle
          cx="70"
          cy="132"
          r="26"
          fill="#ffda75"
          stroke="#fff6d1"
          strokeWidth="5"
        />
      </g>
      <g className="nightSky" stroke="none">
        <path
          d="M80 111a22 22 0 1 0 14 28 17 17 0 0 1-14-28Z"
          fill="#ffe28a"
        />
        <circle cx="34" cy="112" r="2.6" fill="#fff4cf" />
        <circle cx="106" cy="108" r="2" fill="#fff4cf" />
        <circle cx="48" cy="148" r="1.8" fill="#c7c2ff" />
        <circle cx="108" cy="144" r="2.2" fill="#ffe28a" />
      </g>
      <path
        d="M-5 203Q18 166 42 186Q58 152 92 175T134 161V260H-5"
        fill="var(--trees)"
        stroke="none"
      />
      <path
        d="M-4 236Q11 211 40 219Q44 196 79 209Q100 176 134 213V262H-4"
        fill="var(--trees-front)"
        stroke="none"
      />
      <path
        d="M0 257H133V48M0 163H133M21 55V257"
        fill="none"
        stroke="var(--frame)"
        strokeWidth="10"
      />
      <path d="M-4 262H142V276H-4M398 209H544V223H398Z" fill="var(--shelf)" />

      {/* Mini bakery menu board above shelf */}
      <g transform="translate(414 88)">
        <rect
          width="102"
          height="50"
          rx="10"
          fill="var(--board)"
          stroke="var(--shelf)"
          strokeWidth="4"
        />
        <path
          d="M16 19h42M16 32h28"
          stroke="#fff4dc"
          strokeWidth="3"
          opacity=".85"
        />
        <circle cx="80" cy="25" r="10" fill="#f3935c" stroke="none" />
        <path d="M76 25h8m-4-4v8" stroke="#fff9eb" strokeWidth="2.4" />
      </g>

      {/* Shelf jars & hanging mugs */}
      <use href="#jar" x="509" y="208" />
      <use href="#jar" x="450" y="208" />
      <path d="M420 224V248M497 224V248" />
      {[420, 497].map((x) => (
        <g key={x} transform={`translate(${x} 249)`}>
          <path d="M15 7Q42 4 34 21Q28 30 16 25" fill="#fff5df" />
          <path d="M-19 0H20V21Q20 36 0 36T-19 21Z" fill="#fff5df" />
          <path
            d="M0 14Q-9 6-10 16L0 26 10 16Q10 6 0 14"
            fill="#ee7b4d"
            stroke="none"
          />
        </g>
      ))}

      {/* Warm wooden bakery counter */}
      <path d="M0 310H540V416H0Z" fill="var(--counter)" stroke="none" />
      <path d="M0 310H540M0 405H540" />
      <path
        d="M0 340H540M0 382H540M145 340V382M370 310V340M290 382V405"
        stroke="var(--counter-grain)"
        opacity=".62"
      />

      {/* Cat May baker character */}
      <g className={happy ? "bouncing" : ""}>
        <path d="M177 315Q182 240 262 243Q345 232 363 315Z" fill="#fffaf0" />
        {/* Apricot baker apron with indigo pocket */}
        <path d="M205 315V259H226V281H310V258H332V315" fill="var(--apron)" />
        <rect
          x="244"
          y="286"
          width="48"
          height="24"
          rx="7"
          fill="var(--apron-pocket)"
          strokeWidth="2.8"
        />
        <circle cx="222" cy="272" r="3.2" fill="#ffd15c" stroke="none" />
        <circle cx="315" cy="272" r="3.2" fill="#ffd15c" stroke="none" />

        {/* Cat head & ears */}
        <path
          d="M166 178Q149 103 168 101Q184 98 225 137Q268 129 313 137Q357 96 371 101Q389 107 370 177C464 310 79 309 166 178Z"
          fill="#fffaf0"
          strokeWidth="4.2"
        />
        <path
          d="M175 157L172 119 205 145M333 144 365 118 361 158"
          fill="#f7ae96"
          stroke="none"
        />

        {/* Puffy chef toque with indigo ribbon band */}
        <path
          d="M219 141L209 110Q178 82 218 64Q233 56 249 65Q272 36 298 65Q344 60 338 95Q336 110 319 114L313 141Q266 130 219 141Z"
          fill="#fffcf4"
        />
        <path
          d="M216 125Q266 114 316 125L313 139Q266 129 219 139Z"
          fill="var(--apron-pocket)"
          stroke="none"
        />
        <path
          d="M215 123Q263 112 318 123M237 113 231 98M299 115 305 98"
          fill="none"
        />

        {/* Rosy cheeks */}
        <path d="M189 217h18m119 0h18" stroke="#f9ad96" strokeWidth="15" />

        {/* Expressive eyes */}
        {happy ? (
          <path
            d="M214 198q9-18 19 0m66 0q10-18 20 0"
            fill="none"
            strokeWidth="5.8"
          />
        ) : (
          <g fill="#2f243b" className="eyes">
            {[224, 309].map((x) => (
              <g key={x}>
                <ellipse cx={x} cy="195" rx="8" ry="12" />
                <circle
                  cx={x - 2}
                  cy="191"
                  r="3.4"
                  fill="white"
                  stroke="none"
                />
              </g>
            ))}
          </g>
        )}

        {/* Nose, smile & whiskers */}
        <path d="M256 212Q264 241 277 212" fill="#f3927d" />
        <path
          d="M247 205q7 15 19 1 13 14 20-1M262 202h8l-4 4Z"
          fill="#32253a"
        />
        <path
          d="M157 200 132 194m27 18-27 6m244-18 26-7m-27 19 26 7"
          fill="none"
        />

        {/* Paws resting on counter */}
        <path
          d="M180 318Q151 313 163 290Q180 266 206 287Q228 309 204 318ZM324 316Q299 301 328 282Q350 272 367 293Q379 319 349 318Z"
          fill="#fffaf0"
        />
        <path d="M178 316v-9m13 10v-8m146 7v-8m13 8v-9" />
      </g>

      {/* Scalloped bakery awning */}
      <path
        d="M0 0H540V90H0Z"
        fill="url(#awning)"
        stroke="none"
        transform="translate(0 -12)"
      />
      <use href="#spark" x="120" y="120" />
      <use href="#spark" x="394" y="156" />

      {/* Three counter plates with progressive treats */}
      {[100, 270, 440].map((x, i) => (
        <g key={i} transform={`translate(${x} 373)`}>
          <use href="#plate" />
          {count <= i ? (
            <g>
              <circle
                cy="-26"
                r="17"
                fill="var(--plate-badge)"
                stroke="none"
              />
              <text
                textAnchor="middle"
                y="-19"
                fontSize="20"
                fontWeight="800"
                stroke="none"
                fill="var(--plate-badge-ink)"
              >
                {i + 1}
              </text>
            </g>
          ) : (
            <g className="pop">
              <use href="#spark" x="50" y="-56" />
              {i === 0 ? (
                <>
                  <path
                    d="M-14-66q-5-9 1-16m18 14q-5-9 1-16"
                    fill="none"
                    stroke="#fff6e0"
                    strokeWidth="2.8"
                    opacity=".8"
                    className="steam"
                  />
                  <path
                    d="M-46 -18Q-50-55 0-54T46-18Q43 3 0 1T-46-18"
                    fill="#ffcb69"
                  />
                  <path
                    d="M-23-46l9 15m11-19 10 15m10-11 10 15"
                    stroke="#c86e39"
                    strokeWidth="7"
                  />
                </>
              ) : i === 1 ? (
                <>
                  <path d="M-28-75H29L22-4Q0 5-22-4Z" fill="#8bc99b" />
                  <path d="M-7-72V-98H4V-72" fill="#fffaf0" />
                  <rect
                    x="-34"
                    y="-78"
                    width="68"
                    height="13"
                    rx="5"
                    fill="#fff2d6"
                  />
                  {[-13, 0, 13].map((px) => (
                    <circle key={px} cx={px} cy="-15" r="4" fill="#32253a" />
                  ))}
                </>
              ) : (
                <>
                  <path d="M-42-53H42V-4H-42Z" fill="#ffd98a" />
                  <path d="M-40-22H40" stroke="#ea6e62" strokeWidth="8" />
                  <path
                    d="M-43-54Q0-77 43-54V-37Q34-28 26-39T7-39T-14-39T-43-39Z"
                    fill="#fffdf8"
                  />
                  <path d="M0-55Q-34-84 0-85Q32-84 0-55" fill="#f56458" />
                  <path d="M-9-91 0-84 9-91" stroke="#3c8a63" strokeWidth="6" />
                </>
              )}
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

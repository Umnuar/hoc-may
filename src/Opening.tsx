import { useState } from "react";
import { RotateCcw } from "lucide-react";

function Walk() {
  const [run, replay] = useState(0);
  return (
    <div className="walkScene">
      <svg
        viewBox="0 0 480 206"
        role="img"
        aria-label="Bạn nhỏ đi từ A đến B dài 3 mét, rồi quay về A theo cùng con đường."
      >
        <rect width="480" height="206" rx="22" fill="#e4f4ff" />
        <circle cx="371" cy="45" r="22" fill="#ffcf68" />
        <path
          fill="white"
          d="M42 46a13 13 0 0 1 13-13 19 19 0 0 1 37 0 13 13 0 0 1 14 13Zm174 14a10 10 0 0 1 12-9 16 16 0 0 1 31 0 11 11 0 0 1 12 9Z"
        />
        <path d="M0 109Q90 34 228 104T480 82V135H0" fill="#b4e0d6" />
        <path d="M0 94Q94 132 240 90T480 105V131H0" fill="#83cbb0" />
        <path
          fill="#fffaf0"
          d="M0 117H480V184Q480 206 458 206H22Q0 206 0 184Z"
        />
        {[24, 453].map((x) => (
          <g key={x} transform={"translate(" + x + " 0)"}>
            <path d="M0 80v35" stroke="#815946" strokeWidth="6" />
            <ellipse cy="73" rx="17" ry="29" fill="#41967b" />
            <ellipse cx="-5" cy="66" rx="11" ry="21" fill="#58b798" />
          </g>
        ))}
        <g
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path stroke="#5945c4" d="M81 142H398m-10-8 10 8-10 8" />
          <path stroke="#14755e" d="M398 175H81m10-8-10 8 10 8" />
          <path
            stroke="#6f7991"
            strokeDasharray="3 5"
            strokeWidth="2"
            d="M69 119v65m342-65v65"
          />
        </g>
        <g textAnchor="middle" fontSize="18" fontWeight="700" fill="#29284b">
          <text x="49" y="164">
            A
          </text>
          <text x="433" y="164">
            B
          </text>
          <text x="240" y="136" fill="#5945c4">
            3 m
          </text>
          <text x="240" y="196" fill="#14755e">
            3 m
          </text>
        </g>
        <g transform="translate(69 116)">
          <g key={run} className="walker">
            <ellipse rx="19" ry="3" fill="#284960" opacity=".2" />
            <g strokeLinecap="round" strokeWidth="7" fill="none">
              <path
                className="stride"
                d="M0-24L-6-11 -14-3h4"
                stroke="#393d77"
              />
              <path
                className="stride other"
                d="M0-24L9-15 12-3h4"
                stroke="#25264d"
              />
              <path d="M1-41L11-31 19-36" stroke="#ad5740" />
              <rect
                x="-15"
                y="-47"
                width="14"
                height="21"
                rx="5"
                fill="#5945c4"
              />
              <path
                d="M-6-25L-3-43Q3-50 7-41L9-25Z"
                fill="#ff9650"
                stroke="#ff9650"
                strokeWidth="4"
              />
              <path d="M-1-41L-6-32-15-29" stroke="#e07b45" />
            </g>
            <circle cx="4" cy="-57" r="11" fill="#ffc28d" />
            <path
              d="M-7-52Q-13-72 6-70Q18-69 17-61L4-61 0-54Z"
              fill="#342c54"
            />
            <circle cx="10" cy="-56" r="1.5" fill="#272143" />
          </g>
        </g>
      </svg>
      <button
        type="button"
        aria-label="Xem lại chuyển động"
        onClick={() => replay(run + 1)}
      >
        <RotateCcw size={16} />
      </button>
    </div>
  );
}

export function Opening({ id, question }: { id: string; question: string }) {
  const [guess, setGuess] = useState<number>();
  if (/^math-s(gk|bt)-extra-bai-01$/.test(id))
    return (
      <>
        <svg
          className="setScene"
          viewBox="0 0 400 116"
          role="img"
          aria-label="Bảy chấm tròn xếp thành ba cặp và một chấm lẻ"
        >
          {[0, 1, 2].map((i) => (
            <g key={i} transform={"translate(" + (44 + i * 91) + " 0)"}>
              <rect
                width="75"
                y="10"
                height="96"
                rx="24"
                fill="#8e7afa"
                opacity=".15"
              />
              <circle cx="37.5" cy="37" r="16" fill="#8875ed" />
              <circle cx="37.5" cy="79" r="16" fill="#8875ed" />
            </g>
          ))}
          <circle cx="346" cy="37" r="16" fill="#ee9943" />
        </svg>
        <p className="openingQuestion">{question}</p>
      </>
    );
  if (/^physics-(sgk|sbt-extra)-b1$/.test(id))
    return (
      <>
        <svg
          className="setScene"
          viewBox="0 0 400 160"
          role="img"
          aria-label="Dự đoán vị trí quả bóng rơi từ nghỉ ở thời điểm t và 2t, cách điểm đầu lần lượt một và bốn đơn vị"
        >
          <rect width="400" height="160" rx="18" fill="#e5f4ff" />
          <path
            d="M60 22H340M60 50H340M60 134H340"
            stroke="#93aabe"
            strokeDasharray="4 5"
          />
          {[0, 1, 2].map((n) => (
            <g key={n} transform={"translate(" + (94 + 106 * n) + " 0)"}>
              <path
                d={"M0 22v" + 28 * n * n}
                stroke="#7871cb"
                strokeDasharray="4 3"
                strokeWidth="2"
              />
              <circle cy={22 + 28 * n * n} r="12" fill="#f0874f" />
              <circle cy={18 + 28 * n * n} cx="-3" r="4" fill="#ffcf9d" />
              <text x="21" y={27 + 28 * n * n} fill="#352967" fontWeight="700">
                {["0", "t", "2t"][n]}
              </text>
            </g>
          ))}
        </svg>
        <p className="openingQuestion">
          Thời gian rơi gấp đôi, quãng đường gấp bốn. Kiểm tra dự đoán này thế
          nào?
        </p>
      </>
    );
  if (id === "english-sgk1-extra-u01-getting-started")
    return (
      <>
        <div className="talkScene" lang="en">
          <span>Who usually cooks at home?</span>
          <span>I do, but Dad is cooking today.</span>
        </div>
        <p className="openingQuestion">Ai thường nấu ăn? Hôm nay ai nấu?</p>
      </>
    );
  if (/^physics-(sgk|sbt-extra)-b4$/.test(id))
    return (
      <>
        <Walk />
        <p className="openingQuestion">
          Đi từ A đến B rồi quay về A. Tổng quãng đường là bao nhiêu?
        </p>
        <div className="guesses">
          {[0, 3, 6].map((n) => (
            <button
              key={n}
              aria-pressed={guess === n}
              onClick={() => setGuess(n)}
            >
              {n} m
            </button>
          ))}
        </div>
        <div role="status">
          {guess === 0
            ? "0 m là độ dịch chuyển. Hãy tính cả hai lượt."
            : guess === 3
              ? "Đó là lượt đi. Còn lượt về nữa nhé."
              : guess === 6
                ? "Đúng rồi! 3 m + 3 m = 6 m."
                : ""}
        </div>
      </>
    );
  if (/^math-s(gk|bt)-extra-bai-02$/.test(id))
    return (
      <>
        <svg
          className="setScene"
          viewBox="0 0 400 154"
          role="img"
          aria-label="Tập A gồm 1 và 2. Tập B gồm 2 và 3. Số 2 nằm ở phần giao."
        >
          <circle
            cx="155"
            cy="77"
            r="68"
            fill="#aa97ff"
            fillOpacity=".32"
            stroke="#8972f3"
            strokeWidth="2"
          />
          <circle
            cx="245"
            cy="77"
            r="68"
            fill="#41c6a0"
            fillOpacity=".32"
            stroke="#24ad88"
            strokeWidth="2"
          />
          <g
            fill="currentColor"
            textAnchor="middle"
            fontSize="22"
            fontWeight="700"
          >
            <text x="64" y="46">
              A
            </text>
            <text x="336" y="46">
              B
            </text>
            <text x="135" y="85">
              1
            </text>
            <text x="200" y="85">
              2
            </text>
            <text x="265" y="85">
              3
            </text>
          </g>
        </svg>
        <p className="openingQuestion">
          Vì sao hợp của hai tập chỉ có 3 phần tử?
        </p>
      </>
    );
  return <p className="openingQuestion">{question}</p>;
}

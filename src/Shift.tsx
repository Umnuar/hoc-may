import { useState } from "react";
import { Lightbulb, ArrowRight, Store, Star, RotateCcw } from "lucide-react";
import { Bakery } from "./Bakery";
export type ShiftData = { date: string; count: number; total: number };
export function orders(date: string) {
  const seed = Math.floor(Date.parse(date) / 86400000);
  const a = 4 + (seed % 6),
    b = a + 3,
    c = 2 + (seed % 3);
  const english = [
    [
      "Mây ___ fresh cakes every morning.",
      "bakes",
      "bake",
      "baking",
      "Mỗi sáng là một thói quen. Chủ ngữ Mây tương ứng với “she”.",
      "Hiện tại đơn với chủ ngữ ngôi thứ ba số ít cần thêm -s.",
    ],
    [
      "Look! Mây ___ a cake right now.",
      "is making",
      "makes",
      "make",
      "“Right now” chỉ hành động đang diễn ra.",
      "Hiện tại tiếp diễn dùng is + động từ đuôi -ing với Mây.",
    ],
    [
      "Our cakes ___ here every day.",
      "are made",
      "is made",
      "make",
      "Bánh được làm ra. Dùng câu bị động với chủ ngữ số nhiều.",
      "Cakes là số nhiều nên dùng are + made.",
    ],
  ][seed % 3];
  return [
    {
      subject: "Toán",
      item: "Bánh mì",
      prompt: `Có ${a} khách mua bánh mì, ${b} khách mua trà. Trong đó ${c} người mua cả hai. Có tất cả bao nhiêu khách mua ít nhất một món?`,
      options: [a + b - c, a + b, a + b + c].map((n) => n + " khách"),
      hint: "Khi cộng hai nhóm lại, những người mua cả hai đã được tính mấy lần?",
      why: `Có ${c} khách được tính hai lần, nên ta có ${a} + ${b} − ${c} = ${a + b - c} khách.`,
    },
    {
      subject: "Vật lí",
      item: "Trà sữa",
      prompt: `Mây đi ${b} m về phía đông để lấy trà, rồi quay lại ${c} m để lấy sữa. Mây cách chỗ xuất phát bao xa?`,
      options: [b - c, b + c, b].map((n) => n + " m"),
      hint: "Vẽ hai mũi tên ngược chiều. Lượt quay lại làm Mây gần điểm xuất phát hơn.",
      why: `Mây đi tổng cộng ${b + c} m nhưng chỉ cách điểm đầu ${b} − ${c} = ${b - c} m.`,
    },
    {
      subject: "Tiếng Anh",
      item: "Bánh dâu",
      prompt: "Giúp Mây viết bảng giới thiệu bánh nhé! " + english[0],
      options: english.slice(1, 4),
      hint: english[4],
      why: english[5],
    },
  ].map((o, i) => ({
    ...o,
    correct: o.options[0],
    options: o.options.map((_, j) => o.options[(seed + i + j) % 3]),
  }));
}
const menuItems = ["Bánh mì", "Trà sữa", "Bánh dâu"];
export function Shift({
  today,
  state,
  save,
  learn,
}: {
  today: string;
  state?: ShiftData;
  save: (s: ShiftData) => void;
  learn: () => void;
}) {
  const [hint, toggle] = useState(false);
  const [bad, miss] = useState("");
  const [won, win] = useState(false);
  const [replay, play] = useState<number>();
  const count = replay ?? (state?.date === today ? state.count : 0);
  const order = orders(today)[count - Number(won)];
  const total = state?.total ?? 0;
  const finished = count === 3 && !won;
  function reset() {
    win(false);
    toggle(false);
    miss("");
  }
  return (
    <section className="shop" aria-label="Tiệm bánh Mây khởi động hằng ngày">
      <div className="scene">
        <Bakery count={count} happy={won || finished} />
        <div className="sceneTray" aria-hidden="true">
          {menuItems.map((name, i) => (
            <span
              key={name}
              className={
                i < count ? "served" : i === count && !finished ? "now" : ""
              }
            >
              {name}
            </span>
          ))}
        </div>
      </div>
      <div className="ticket">
        <div className="shopline">
          <span className="shopBrand">
            <Store size={18} />
            Tiệm bánh Mây
          </span>
          <span className="shopStars" title="Tổng số đơn đã hoàn thành">
            <Star fill="#f5b83d" color="#c97b18" size={17} />
            {total} sao
          </span>
        </div>
        <div className="stages" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={i < count ? "filled" : i === count ? "now" : ""}
            />
          ))}
        </div>
        <div aria-live="polite" className="order" key={count + "-" + won}>
          {finished ? (
            <>
              <small className="shopMeta">Ca bán hôm nay đã xong</small>
              <h2 className="shopTitle">Đủ món rồi, cảm ơn bạn!</h2>
              <p>
                Ba đơn đã lên quầy. Ngày mai Mây sẽ có đề mới. Giờ mình học tiếp
                nhé?
              </p>
              <div className="actions">
                <button className="primary" onClick={learn}>
                  Học tiếp <ArrowRight size={18} />
                </button>
                <button
                  className="shopReplay"
                  onClick={() => {
                    reset();
                    play(0);
                  }}
                >
                  <RotateCcw size={16} />
                  Chơi lại
                </button>
              </div>
            </>
          ) : (
            <>
              <small className="shopMeta">
                <span>
                  {replay === undefined ? "Đơn hôm nay" : "Chơi lại"}{" "}
                  {count + Number(!won)}/3
                </span>
                <em className="shopTag">{order.subject}</em>
              </small>
              <h2 className="shopTitle">
                {won
                  ? order.item + " lên quầy rồi!"
                  : order.item + " cho khách"}
              </h2>
              <p>{won ? order.why : order.prompt}</p>
              {won ? (
                <button className="nextOrder" onClick={reset}>
                  {count === 3 ? "Xem thành quả" : "Nhận đơn tiếp"}
                  <ArrowRight size={19} />
                </button>
              ) : (
                <>
                  <div className="options">
                    {order.options.map((o) => (
                      <button
                        key={o}
                        className={o === bad ? "miss" : ""}
                        onClick={() => {
                          if (o !== order.correct) {
                            miss(o);
                            toggle(true);
                            return;
                          }
                          if (replay !== undefined) play(count + 1);
                          else
                            save({
                              date: today,
                              count: count + 1,
                              total: total + 1,
                            });
                          win(true);
                        }}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                  <button className="hint" onClick={() => toggle(!hint)}>
                    <Lightbulb size={17} />
                    {hint
                      ? "Ẩn gợi ý"
                      : bad
                        ? "Thử lại nhé · Xem gợi ý"
                        : "Mây ơi, gợi ý đi!"}
                  </button>
                  {hint && (
                    <div className="clue">
                      {bad ? "Thử lại nhé! " : ""}
                      {order.hint}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

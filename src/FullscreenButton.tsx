import { Maximize, Minimize } from "lucide-react";
import { useEffect, useState } from "react";

export function FullscreenButton() {
  const [active, setActive] = useState(Boolean(document.fullscreenElement));
  const [error, setError] = useState("");

  useEffect(() => {
    function sync() {
      setActive(Boolean(document.fullscreenElement));
      setError("");
    }
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  if (!document.fullscreenEnabled || !document.documentElement.requestFullscreen ||
      !document.exitFullscreen) return null;

  async function toggle() {
    setError("");
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setError("Trình duyệt không cho phép đổi chế độ toàn màn hình.");
    }
  }

  const label = active ? "Thoát toàn màn hình (Esc)" : "Bật toàn màn hình";
  const Icon = active ? Minimize : Maximize;
  return (
    <div className="fullscreenControl">
      <button type="button" className="theme" aria-label={label} title={label}
        onClick={toggle} onBlur={() => setError("")}>
        <Icon size={19} aria-hidden="true" />
      </button>
      {error && <div role="alert">{error}</div>}
    </div>
  );
}

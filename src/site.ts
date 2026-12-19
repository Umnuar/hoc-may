const prefix = (import.meta.env?.BASE_URL ?? "/").replace(/\/$/, "");
export const site = (path: string) => prefix + path;
export const appPath = () =>
  window.location.pathname.slice(prefix.length) || "/";
export async function apiFetch(url: string, options?: RequestInit) {
  if (!prefix) return fetch(url, options);
  const body = JSON.parse(String(options?.body ?? "{}"));
  if (url.startsWith("/api/dictation/"))
    return (await import("./staticListening")).listen(url, body);
  return (await import("./staticWriting")).write(url.slice(4), body);
}

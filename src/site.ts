const prefix = (import.meta.env?.BASE_URL ?? "/").replace(/\/$/, "");
export const site = (path: string) => {
  // Pages serves each exercise from a directory. Link to it without a redirect.
  if (
    prefix &&
    /^\/(writing|exercises)(\/|$)/.test(path) &&
    !path.endsWith("/")
  )
    return prefix + path + "/";
  return prefix + path;
};
export const appPath = () =>
  window.location.pathname.slice(prefix.length) || "/";
export async function apiFetch(url: string, options?: RequestInit) {
  if (!prefix) return fetch(url, options);
  const body = JSON.parse(String(options?.body ?? "{}"));
  const signal = options?.signal;
  signal?.throwIfAborted();
  if (url.startsWith("/api/dictation/")) {
    const { listen } = await import("./staticListening");
    signal?.throwIfAborted();
    const result = await listen(url, body);
    signal?.throwIfAborted();
    return result;
  }
  const { write } = await import("./staticWriting");
  signal?.throwIfAborted();
  return write(url.slice(4), body);
}

const SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

/** True on Lovable preview hosts and local dev; false on the published site and custom domains. */
export function isDemoHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h === "127.0.0.1") return true;
  if (h.endsWith(".lovableproject.com") || h.endsWith(".lovableproject-dev.com")) return true;
  const suffix = SUFFIXES.find((s) => h.endsWith(s));
  if (!suffix) return false;
  const labels = h.slice(0, -suffix.length).split(".");
  const first = labels[0] ?? "";
  if (labels.length === 1 && /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/.test(first)) return true;
  if (labels.length === 2 && /^live--[0-9a-f-]{36}(?:-thr_[a-z0-9]+)?$/.test(first)) return true;
  if (labels.length === 1 && /^project--[0-9a-f-]{36}-dev$/.test(first)) return true;
  return false;
}

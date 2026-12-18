import type { ChemicalApi, Settings } from "#lib/types.ts";

export function randomLetter(not?: string): string {
  let letter: string;
  do {
    const base = Math.random() < 0.5 ? 65 : 97;
    letter = String.fromCharCode(base + Math.floor(Math.random() * 26));
  } while (letter === not);
  return letter;
}

export const hiddenClass = randomLetter();

export const defaultWisp = import.meta.env.VITE_WISP_URL
  ? import.meta.env.VITE_WISP_URL.replace("{host}", location.hostname)
  : `${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/wisp/`;

export function isUrl(str = "") {
  const s = str.trim();
  if (!s || /\s/.test(s)) return false;
  return (
    /^https?:\/\//i.test(s) ||
    /^([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?([/?#].*)?$/i.test(s)
  );
}

export function normalizeUrl(url = "") {
  const s = url.trim();
  if (!s) return "";
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function handlePanicKey(
  e: KeyboardEvent,
  settings: Pick<Settings, "panicKey" | "panicURL">,
) {
  if (
    !settings.panicKey ||
    !settings.panicURL ||
    e.key !== settings.panicKey ||
    isTypingTarget(e.target)
  ) {
    return;
  }
  window.location.replace(normalizeUrl(settings.panicURL));
}

export function openAboutBlankCloak() {
  const win = window.open("about:blank", "_blank");
  if (!win) return;

  const doc = win.document;
  const iframe = doc.createElement("iframe");
  iframe.src = window.location.href;
  iframe.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;border:none";
  doc.body.style.margin = "0";
  doc.body.append(iframe);

  window.location.replace("about:blank");
}

async function findIconHref(chemical: ChemicalApi, url: string) {
  const fallback = new URL("/favicon.ico", url).href;

  try {
    const res = await chemical.fetch(url);

    if (res.ok) {
      const doc = new DOMParser().parseFromString(
        await res.text(),
        "text/html",
      );
      const link =
        doc.querySelector('link[rel*="apple-touch-icon"][href]') ||
        doc.querySelector('link[rel*="icon"][href]');
      const href = link?.getAttribute("href");
      return href ? new URL(href, url).href : fallback;
    }

    const manifestUrl = new URL("/manifest.json", url).href;
    const manifestRes = await chemical.fetch(manifestUrl);
    if (manifestRes.ok) {
      const { icons } = (await manifestRes.json()) as {
        icons?: { src?: string }[];
      };
      const src = icons?.at(-1)?.src;
      if (src) return new URL(src, manifestUrl).href;
    }
  } catch {}

  return fallback;
}

export async function fetchIcon(
  chemical: ChemicalApi | undefined,
  rawUrl: string,
): Promise<string> {
  if (!chemical || !rawUrl) return "";

  try {
    const url = normalizeUrl(rawUrl);
    const icon = await chemical.createDataURL(
      await findIconHref(chemical, url),
    );
    if (icon?.startsWith("data:image/")) return icon;

    const fallback = await chemical.createDataURL(
      `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(url)}&size=64`,
    );
    return fallback?.startsWith("data:image/") ? fallback : "";
  } catch {
    return "";
  }
}

const PRESERVED_KEYS = [
  "apps",
  "theme",
  "settings",
  "history",
  "playobsidian.com@theme",
  "playobsidian.com@libraryModeDismissed",
  "playobsidian.com@settings",
];

export async function clearSiteData() {
  const preserved = PRESERVED_KEYS.flatMap((key) => {
    const value = localStorage.getItem(key);
    return value === null ? [] : [[key, value] as const];
  });

  localStorage.clear();
  for (const [key, value] of preserved) localStorage.setItem(key, value);
  sessionStorage.clear();

  for (const cookie of document.cookie.split(";")) {
    const name = cookie.split("=")[0].trim();
    if (!name) continue;
    const expired = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
    document.cookie = expired;
    document.cookie = `${expired};domain=${location.hostname}`;
  }

  try {
    const databases = (await indexedDB.databases?.()) ?? [];
    for (const db of databases) {
      if (db.name) indexedDB.deleteDatabase(db.name);
    }
  } catch (err) {
    console.error("Error clearing IndexedDB:", err);
  }
}

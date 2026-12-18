import defaultApps from "#lib/assets/apps.ts";
import themes, { type ThemeName } from "#lib/assets/themes.ts";
import type { App, Settings } from "#lib/types.ts";
import { defaultWisp } from "#lib/utils.ts";
import searchEngines from "chemicaljs/searchEngines";

export const MAX_APPS = 12;
const MAX_HISTORY = 100;

type SyncMessage =
  | { type: "updateTheme"; theme: ThemeName }
  | { type: "updateSetting"; key: keyof Settings; value: unknown }
  | { type: "updateHistory"; history: string[] }
  | { type: "updateApps"; apps: App[] };

function withIds(list: (Omit<App, "id"> & { id?: string })[]): App[] {
  return list.map((app) => ({ ...app, id: app.id || crypto.randomUUID() }));
}

function readJSON(key: string): unknown {
  const raw = localStorage.getItem(key);
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

class StorageManager {
  isLoaded = $state(false);
  theme = $state<ThemeName>(themes[0].name);
  history = $state<string[]>([]);
  apps = $state(withIds(defaultApps));
  settings = $state<Settings>({
    transport: "epoxy",
    wisp: defaultWisp,
    maskTitle: "",
    maskIcon: "",
    searchEngine: searchEngines.google,
    panicKey: "",
    panicURL: "",
    history: true,
    adblock: true,
    cache: true,
  });

  channel?: BroadcastChannel;

  constructor() {
    if (typeof BroadcastChannel === "undefined") return;

    this.channel = new BroadcastChannel("storage-sync");
    this.channel.onmessage = ({ data }: MessageEvent<SyncMessage>) => {
      switch (data.type) {
        case "updateTheme":
          return this.updateTheme(data.theme, false);
        case "updateSetting":
          return this.updateSetting(data.key, data.value as never, false);
        case "updateHistory":
          return this.updateHistory(data.history, false);
        case "updateApps":
          return this.updateApps(data.apps, false);
      }
    };
  }

  loadStorage() {
    const theme = localStorage.getItem("theme")?.replace(/['"]+/g, "");
    const match = themes.find((t) => t.name === theme);
    if (match) this.theme = match.name;
    document.documentElement.dataset.theme = this.theme;

    const settings = readJSON("settings");
    if (settings && typeof settings === "object") {
      this.settings = { ...this.settings, ...(settings as Partial<Settings>) };
    }

    const history = readJSON("history");
    if (Array.isArray(history)) {
      this.history = history
        .filter((h): h is string => typeof h === "string")
        .slice(0, MAX_HISTORY);
    }

    const apps = readJSON("apps");
    if (Array.isArray(apps)) this.apps = withIds(apps);

    this.isLoaded = true;
  }

  #share(message: SyncMessage) {
    this.channel?.postMessage(message);
  }

  #applyTheme(theme: ThemeName, share: boolean) {
    this.theme = theme;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
    if (share) this.#share({ type: "updateTheme", theme });
  }

  updateTheme(theme: ThemeName, share = true) {
    if (theme === this.theme) return;
    if (!document.startViewTransition) return this.#applyTheme(theme, share);
    document.startViewTransition(() => this.#applyTheme(theme, share));
  }

  updateSetting<K extends keyof Settings>(
    key: K,
    value: Settings[K],
    share = true,
  ) {
    this.settings = { ...this.settings, [key]: value };
    localStorage.setItem("settings", JSON.stringify(this.settings));
    if (share) this.#share({ type: "updateSetting", key, value });
  }

  updateHistory(history: string[], share = true) {
    this.history = history.slice(0, MAX_HISTORY);
    localStorage.setItem("history", JSON.stringify(this.history));
    if (share) {
      this.#share({
        type: "updateHistory",
        history: $state.snapshot(this.history),
      });
    }
  }

  addHistory(item: string | undefined) {
    const trimmed = item?.trim();
    if (!this.settings.history || !trimmed) return;
    const lower = trimmed.toLowerCase();
    this.updateHistory([
      trimmed,
      ...this.history.filter((h) => h.toLowerCase() !== lower),
    ]);
  }

  removeHistory(item: string) {
    this.updateHistory(this.history.filter((h) => h !== item));
  }

  isInHistory(str: string | undefined) {
    const target = str?.trim().toLowerCase();
    return !!target && this.history.some((h) => h.toLowerCase() === target);
  }

  get canAddApp() {
    return this.apps.length < MAX_APPS;
  }

  updateApps(apps: App[], share = true) {
    this.apps = apps;
    localStorage.setItem("apps", JSON.stringify(this.apps));
    if (share) {
      this.#share({ type: "updateApps", apps: $state.snapshot(this.apps) });
    }
  }

  addApp(app: Omit<App, "id">) {
    if (!this.canAddApp) return null;
    const id = crypto.randomUUID();
    this.updateApps([...this.apps, { ...app, id }]);
    return id;
  }

  editApp(id: string, changes: Partial<Omit<App, "id">>) {
    this.updateApps(
      this.apps.map((app) => (app.id === id ? { ...app, ...changes } : app)),
    );
  }

  removeApp(id: string) {
    this.updateApps(this.apps.filter((app) => app.id !== id));
  }

  moveApp(id: string, toIndex: number) {
    const fromIndex = this.apps.findIndex((a) => a.id === id);
    if (fromIndex === -1 || fromIndex === toIndex) return;
    const next = [...this.apps];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    this.updateApps(next);
  }
}

export const storage = new StorageManager();

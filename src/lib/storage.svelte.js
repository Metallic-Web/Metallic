import defaultApps from "#lib/assets/apps.js";
import themes from "#lib/assets/themes.js";
import { defaultWisp } from "#lib/utils.js";
import searchEngines from "chemicaljs/searchEngines";

export const MAX_APPS = 12;
const MAX_HISTORY = 100;

function withIds(list) {
  return list.map((app) => ({ ...app, id: app.id || crypto.randomUUID() }));
}

function readJSON(key) {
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
  theme = $state(themes[0].name);
  history = $state([]);
  apps = $state(withIds(defaultApps));
  settings = $state({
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

  constructor() {
    if (typeof BroadcastChannel === "undefined") return;

    this.channel = new BroadcastChannel("storage-sync");
    this.channel.onmessage = ({ data }) => {
      switch (data.type) {
        case "updateTheme":
          return this.updateTheme(data.theme, false);
        case "updateSetting":
          return this.updateSetting(data.key, data.value, false);
        case "updateHistory":
          return this.updateHistory(data.history, false);
        case "updateApps":
          return this.updateApps(data.apps, false);
      }
    };
  }

  loadStorage() {
    const theme = localStorage.getItem("theme")?.replace(/['"]+/g, "");
    if (themes.some((t) => t.name === theme)) this.theme = theme;
    document.documentElement.dataset.theme = this.theme;

    const settings = readJSON("settings");
    if (settings && typeof settings === "object") {
      this.settings = { ...this.settings, ...settings };
    }

    const history = readJSON("history");
    if (Array.isArray(history)) this.history = history.slice(0, MAX_HISTORY);

    const apps = readJSON("apps");
    if (Array.isArray(apps)) this.apps = withIds(apps);

    this.isLoaded = true;
  }

  #share(message) {
    this.channel?.postMessage(message);
  }

  #applyTheme(theme, share) {
    this.theme = theme;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
    if (share) this.#share({ type: "updateTheme", theme });
  }

  updateTheme(theme, share = true) {
    if (theme === this.theme) return;
    if (!document.startViewTransition) return this.#applyTheme(theme, share);
    document.startViewTransition(() => this.#applyTheme(theme, share));
  }

  updateSetting(key, value, share = true) {
    this.settings = { ...this.settings, [key]: value };
    localStorage.setItem("settings", JSON.stringify(this.settings));
    if (share) this.#share({ type: "updateSetting", key, value });
  }

  updateHistory(history, share = true) {
    this.history = history.slice(0, MAX_HISTORY);
    localStorage.setItem("history", JSON.stringify(this.history));
    if (share) {
      this.#share({
        type: "updateHistory",
        history: $state.snapshot(this.history),
      });
    }
  }

  addHistory(item) {
    const trimmed = item?.trim();
    if (!this.settings.history || !trimmed) return;
    const lower = trimmed.toLowerCase();
    this.updateHistory([
      trimmed,
      ...this.history.filter((h) => h.toLowerCase() !== lower),
    ]);
  }

  removeHistory(item) {
    this.updateHistory(this.history.filter((h) => h !== item));
  }

  isInHistory(str) {
    const target = str?.trim().toLowerCase();
    return !!target && this.history.some((h) => h.toLowerCase() === target);
  }

  get canAddApp() {
    return this.apps.length < MAX_APPS;
  }

  updateApps(apps, share = true) {
    this.apps = apps;
    localStorage.setItem("apps", JSON.stringify(this.apps));
    if (share) {
      this.#share({ type: "updateApps", apps: $state.snapshot(this.apps) });
    }
  }

  addApp(app) {
    if (!this.canAddApp) return null;
    const id = crypto.randomUUID();
    this.updateApps([...this.apps, { ...app, id }]);
    return id;
  }

  editApp(id, changes) {
    this.updateApps(
      this.apps.map((app) => (app.id === id ? { ...app, ...changes } : app)),
    );
  }

  removeApp(id) {
    this.updateApps(this.apps.filter((app) => app.id !== id));
  }

  moveApp(id, toIndex) {
    const fromIndex = this.apps.findIndex((a) => a.id === id);
    if (fromIndex === -1 || fromIndex === toIndex) return;
    const next = [...this.apps];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    this.updateApps(next);
  }
}

export const storage = new StorageManager();

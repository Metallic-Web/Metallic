export interface App {
  id: string;
  name: string;
  url: string;
  icon?: string;
}

export interface Settings {
  transport: Transport;
  wisp: string;
  maskTitle: string;
  maskIcon: string;
  searchEngine: string;
  panicKey: string;
  panicURL: string;
  history: boolean;
  adblock: boolean;
  cache: boolean;
}

export type Transport = "epoxy" | "libcurl";

export interface MathSuggestion {
  type: "math";
  data: { equation: string; result: string };
}

export interface PlainSuggestion {
  type: "plain";
  data: { text: string; highlight: boolean }[];
  fullURL: string;
}

export interface RichSuggestion {
  type: "rich";
  data: { title: string; description?: string; image?: string };
}

export type Suggestion = MathSuggestion | PlainSuggestion | RichSuggestion;

export interface InstalledExtension {
  id: string;
  name: string;
  version: string;
  description: string;
  enabled: boolean;
  iconUrl: string;
  title: string;
  badgeText: string;
  badgeColor: string;
  badgeTextColor: string;
  hasPopup: boolean;
  optionsUrl: string | null;
}

export interface ExtensionScopeActions {
  readonly extension: InstalledExtension;
  readonly pinned: boolean;
  readonly enabled: boolean;
  readonly popupOpen: boolean;
  togglePin(): void;
  toggleEnabled(): Promise<void>;
  uninstall(): Promise<void>;
}

export interface ExtensionsOptions {
  onCreateTab?: (url: string, options: { active?: boolean }) => number | null;
}

export interface ChemicalApi {
  readonly extensions: unknown;
  fetch(input: string | URL, init?: RequestInit): Promise<Response>;
  createDataURL(url: string): Promise<string | undefined>;
  autocomplete(query: string): Promise<Suggestion[]>;
}

export interface FrameApi {
  go(
    url: string,
    options?: { autoHttps?: boolean; searchEngine?: string },
  ): void;
  reset(): void;
  reload(): void;
  back(): void;
  forward(): void;
  fullscreen(): void;
  getTitle(): string;
}

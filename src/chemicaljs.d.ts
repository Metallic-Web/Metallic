declare module "chemicaljs/searchEngines" {
  const searchEngines: {
    google: string;
    duckduckgo: string;
    bing: string;
    brave: string;
    yahoo: string;
  };
  export default searchEngines;
}

declare module "chemicaljs" {
  import type { Plugin } from "vite";

  export class Chemical {
    constructor(options?: {
      port?: number;
      staticDir?: string;
      spaMode?: boolean;
    });
    start(): Promise<import("node:http").Server>;
    stop(): void;
  }

  export function ChemicalVitePlugin(): Plugin;
}

declare module "chemicaljs/Chemical" {
  import type { Component } from "svelte";
  import type {
    ChemicalApi,
    ExtensionsOptions,
    Transport,
  } from "#lib/types.ts";

  const Chemical: Component<
    {
      extensions?: boolean | ExtensionsOptions;
      plugins?: unknown[];
      transport?: Transport;
      wisp?: string;
      ready?: boolean;
      onready?: () => void;
    },
    ChemicalApi,
    "transport" | "wisp" | "ready"
  >;
  export default Chemical;
}

declare module "chemicaljs/Frame" {
  import type { Component } from "svelte";
  import type { ChemicalApi, FrameApi } from "#lib/types.ts";

  const Frame: Component<
    {
      class?: string;
      chemical?: ChemicalApi;
      ready?: boolean;
      cache?: boolean;
      adblock?: boolean;
      onchange?: (url: string) => void;
      onpointerdown?: (e: PointerEvent) => void;
      onkeydown?: (e: KeyboardEvent) => void;
      catchlinks?: () => URL;
      devtools?: boolean;
      devtoolsWidth?: number;
    },
    FrameApi,
    "chemical" | "ready" | "devtools" | "devtoolsWidth"
  >;
  export default Frame;
}

declare module "chemicaljs/extensions" {
  import type { Component, Snippet } from "svelte";
  import type {
    HTMLAttributes,
    HTMLButtonAttributes,
    HTMLImgAttributes,
  } from "svelte/elements";
  import type {
    ChemicalApi,
    ExtensionScopeActions,
    InstalledExtension,
  } from "#lib/types.ts";

  type ItemSnippet = Snippet<[InstalledExtension, ExtensionScopeActions]>;

  export const Extensions: Component<
    {
      chemical?: ChemicalApi;
      ready?: boolean;
      persist?: boolean | string;
      open?: boolean;
      accept?: string;
      oninstall?: (id: string) => void;
      onerror?: (err: unknown) => void;
      children?: Snippet;
    },
    {},
    "open"
  >;
  export const ExtensionActions: Component<
    Omit<HTMLButtonAttributes, "children" | "onclick"> & {
      filter?: (ext: InstalledExtension) => boolean;
      children?: ItemSnippet;
    }
  >;
  export const ExtensionsTrigger: Component<
    Omit<HTMLButtonAttributes, "children"> & { children?: Snippet<[boolean]> }
  >;
  export const ExtensionsMenu: Component<
    HTMLAttributes<HTMLDivElement> & { dropInstall?: boolean }
  >;
  export const ExtensionList: Component<
    Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
      filter?: (ext: InstalledExtension) => boolean;
      empty?: Snippet;
      children?: ItemSnippet;
    }
  >;
  export const ExtensionIcon: Component<HTMLImgAttributes>;
  export const ExtensionBadge: Component<HTMLAttributes<HTMLSpanElement>>;
  export const ExtensionName: Component<HTMLAttributes<HTMLSpanElement>>;
  export const ExtensionInstall: Component<
    Omit<HTMLButtonAttributes, "children"> & {
      dropInstall?: boolean;
      children?: Snippet<[boolean]>;
    }
  >;
  export const ExtensionPopup: Component<
    HTMLAttributes<HTMLDivElement> & {
      minWidth?: number;
      minHeight?: number;
      maxWidth?: number;
      maxHeight?: number;
      gap?: number;
    }
  >;
}

declare module "chemicaljs/WebStorePlugin" {
  export function WebStorePlugin(options?: {
    addText?: string;
    removeText?: string;
    addedText?: string;
    removedText?: string;
  }): unknown;
}

<script lang="ts">
  import { copyText, Flash } from "#lib/flash.svelte.ts";
  import { storage } from "#lib/storage.svelte.ts";
  import type {
    ChemicalApi,
    FrameApi,
    PlainSuggestion,
    Suggestion,
  } from "#lib/types.ts";
  import { handlePanicKey, isUrl } from "#lib/utils.ts";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import ArrowRight from "@lucide/svelte/icons/arrow-right";
  import Calculator from "@lucide/svelte/icons/calculator";
  import Check from "@lucide/svelte/icons/check";
  import Copy from "@lucide/svelte/icons/copy";
  import Globe from "@lucide/svelte/icons/globe";
  import History from "@lucide/svelte/icons/history";
  import Maximize from "@lucide/svelte/icons/maximize";
  import SquareTerminal from "@lucide/svelte/icons/square-terminal";
  import RotateCcwClock from "@lucide/svelte/icons/rotate-ccw-clock";
  import RotateCw from "@lucide/svelte/icons/rotate-cw";
  import Search from "@lucide/svelte/icons/search";
  import Star from "@lucide/svelte/icons/star";
  import X from "@lucide/svelte/icons/x";
  import Puzzle from "@lucide/svelte/icons/puzzle";
  import {
    ExtensionActions,
    ExtensionPopup,
    ExtensionsMenu,
    ExtensionsTrigger,
  } from "chemicaljs/extensions";
  import Frame from "chemicaljs/Frame";
  import ExtensionManager from "./ExtensionManager.svelte";

  let {
    chemical = $bindable(),
    ready = $bindable(false),
    open = $bindable(false),
    onaddapp,
  }: {
    chemical?: ChemicalApi;
    ready?: boolean;
    open?: boolean;
    onaddapp?: (name: string, url: string) => void;
  } = $props();

  let frame = $state<FrameApi>();
  let url = $state("");
  let originalInput = $state("");
  let suggestions = $state<Suggestion[]>([]);
  let focused = $state(false);
  let typing = $state(false);
  let selectedIndex = $state(-1);
  let container = $state<HTMLDivElement>();
  let inputEl = $state<HTMLInputElement>();
  let devtools = $state(false);
  const copied = new Flash();

  const recentHistory = $derived(storage.history.slice(0, 6));

  const mode = $derived(
    !focused
      ? null
      : typing && suggestions.length > 0
        ? "suggestions"
        : recentHistory.length > 0
          ? "history"
          : null,
  );

  type ListItem = Suggestion | { type: "history"; fullURL: string };

  function getItemText(item: ListItem) {
    if (item.type === "math") return item.data.result;
    if (item.type === "rich") return item.data.title;
    return item.fullURL;
  }

  export function navigate(targetUrl: string, saveToHistory = true) {
    if (saveToHistory && targetUrl) storage.addHistory(targetUrl);
    url = targetUrl;
    originalInput = targetUrl;
    focused = false;
    typing = false;
    selectedIndex = -1;
    frame?.go(targetUrl, {
      autoHttps: true,
      searchEngine: storage.settings.searchEngine,
    });
    open = true;
  }

  function close() {
    devtools = false;
    frame?.reset();
    open = false;
    url = "";
    originalInput = "";
    suggestions = [];
    focused = false;
    typing = false;
    selectedIndex = -1;
  }

  async function handleInput(e: Event & { currentTarget: HTMLInputElement }) {
    const val = e.currentTarget.value;
    originalInput = val;
    if (!val.trim()) {
      typing = false;
      suggestions = [];
      selectedIndex = -1;
      return;
    }
    typing = true;
    if (chemical) {
      selectedIndex = 0;
      const results = await chemical.autocomplete(val);
      if (url !== val || !typing) return;

      const mathItem = results.find((item) => item.type === "math");
      const rest = results
        .filter((item) => {
          if (item.type === "math") return false;
          const text = getItemText(item);
          return text?.toLowerCase() !== val.toLowerCase();
        })
        .slice(0, mathItem ? 5 : 6);

      const rawItem: PlainSuggestion = {
        type: "plain",
        data: [{ text: val, highlight: false }],
        fullURL: val,
      };

      suggestions = mathItem
        ? [mathItem, rawItem, ...rest]
        : [rawItem, ...rest];
    }
  }

  function handleKeydown(
    e: KeyboardEvent & { currentTarget: HTMLInputElement },
  ) {
    const list: ListItem[] =
      mode === "suggestions"
        ? suggestions
        : mode === "history"
          ? recentHistory.map((h) => ({ type: "history" as const, fullURL: h }))
          : [];

    if (focused && list.length > 0) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        selectedIndex =
          e.key === "ArrowDown"
            ? (selectedIndex + 1) % list.length
            : selectedIndex <= 0
              ? list.length - 1
              : selectedIndex - 1;
        const item = list[selectedIndex];
        url = getItemText(item);
        return;
      }
    }

    if (e.key === "Enter" && (url || "").trim()) {
      const selected = list[selectedIndex];
      if (mode === "suggestions" && selected?.type === "math") {
        e.preventDefault();
        copyText(selected.data.result, copied);
        return;
      }
      navigate(url, true);
      e.currentTarget.blur();
    } else if (e.key === "Escape") {
      url = originalInput;
      focused = false;
      typing = false;
      selectedIndex = -1;
      e.currentTarget.blur();
    }
  }
</script>

<svelte:window
  onpointerdown={(e) => {
    if (
      focused &&
      container &&
      !(e.target instanceof Node && container.contains(e.target))
    ) {
      focused = false;
      typing = false;
      selectedIndex = -1;
    }
  }}
/>

<div class={open ? "fixed inset-0 z-30 flex flex-col bg-background" : "hidden"}>
  <div
    class="relative z-40 flex h-12 items-center gap-2 border-b border-border bg-background px-2"
  >
    <button
      aria-label="Back"
      class="group icon-btn"
      onclick={() => frame?.back()}
    >
      <ArrowLeft
        size="16"
        class="transition-transform duration-150 group-active:-translate-x-0.5"
      />
    </button>
    <button
      aria-label="Forward"
      class="group icon-btn"
      onclick={() => frame?.forward()}
    >
      <ArrowRight
        size="16"
        class="transition-transform duration-150 group-active:translate-x-0.5"
      />
    </button>
    <button
      aria-label="Reload"
      class="group icon-btn"
      onclick={() => frame?.reload()}
    >
      <RotateCw
        size="14"
        class="transition-transform duration-150 group-active:rotate-45"
      />
    </button>

    <div bind:this={container} class="relative h-8 flex-1">
      <div
        class="absolute inset-x-0 top-0 z-50 flex flex-col overflow-hidden rounded-2xl border border-input bg-background transition-colors focus-within:border-primary/60 has-[.dropdown]:shadow-xl has-[.dropdown]:shadow-black/30"
      >
        <div class="flex h-7.5 w-full items-center bg-input/30 text-sm">
          <div class="flex h-full w-8 shrink-0 items-center justify-center">
            <Search size="16" class="text-muted" />
          </div>
          <input
            bind:this={inputEl}
            bind:value={url}
            onfocus={() => {
              focused = true;
              typing = (url || "").trim().length > 0 && suggestions.length > 0;
              selectedIndex = typing ? 0 : -1;
            }}
            onkeydown={handleKeydown}
            oninput={handleInput}
            placeholder="Search or type a URL"
            aria-label="Search or type a URL"
            autocomplete="off"
            spellcheck="false"
            class="h-full w-full bg-transparent pr-2 outline-none placeholder:text-muted"
          />
          <button
            type="button"
            aria-label="Add to apps"
            title="Add to apps"
            disabled={!storage.canAddApp}
            onclick={() => {
              focused = false;
              onaddapp?.(frame?.getTitle() ?? "", url);
            }}
            class="mr-1 flex size-6 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-input/30 disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
          >
            <Star size="16" class="text-muted" />
          </button>
        </div>

        {#if mode}
          <div
            class="dropdown flex w-full flex-col border-t border-input bg-input/30 py-1"
          >
            {#if mode === "history"}
              {#each recentHistory as item, i}
                <div
                  onclick={() => navigate(item, true)}
                  onmouseenter={() => (selectedIndex = i)}
                  role="button"
                  tabindex="0"
                  onkeydown={(e) => e.key === "Enter" && navigate(item, true)}
                  data-active={selectedIndex === i}
                  class="row-item h-8 justify-between pr-1.5"
                >
                  <div class="flex h-full min-w-0 flex-1 items-center">
                    <div
                      class="flex size-8 shrink-0 items-center justify-center"
                    >
                      <History class="text-muted" size="16" />
                    </div>
                    <span class="truncate text-sm">{item}</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove from history"
                    onclick={(e) => {
                      e.stopPropagation();
                      storage.removeHistory(item);
                    }}
                    class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-input/30"
                  >
                    <X size="14" />
                  </button>
                </div>
              {/each}
            {:else}
              {#each suggestions as suggestion, i}
                {#if suggestion.type === "math"}
                  <button
                    onclick={() => copyText(suggestion.data.result, copied)}
                    onmouseenter={() => (selectedIndex = i)}
                    data-active={selectedIndex === i}
                    class="row-item h-8 pr-1.5"
                  >
                    <div
                      class="flex size-8 shrink-0 items-center justify-center"
                    >
                      <Calculator class="text-muted" size="15" />
                    </div>
                    <div
                      class="flex h-full w-full min-w-0 items-center justify-between text-sm"
                    >
                      <p class="truncate leading-4.5">
                        <span>{suggestion.data.equation}</span>
                        <span>= {suggestion.data.result}</span>
                      </p>
                      <div
                        class="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-input/30"
                      >
                        {#if copied.active}
                          <Check size="14" />
                        {:else}
                          <Copy size="14" />
                        {/if}
                      </div>
                    </div>
                  </button>
                {:else if suggestion.type === "plain"}
                  <button
                    onclick={() => navigate(suggestion.fullURL, true)}
                    onmouseenter={() => (selectedIndex = i)}
                    data-active={selectedIndex === i}
                    class="row-item h-8"
                  >
                    <div
                      class="flex size-8 shrink-0 items-center justify-center"
                    >
                      {#if storage.isInHistory(suggestion.fullURL)}
                        <RotateCcwClock class="text-muted" size="16" />
                      {:else if isUrl(suggestion.fullURL)}
                        <Globe class="text-muted" size="16" />
                      {:else}
                        <Search class="text-muted" size="16" />
                      {/if}
                    </div>
                    <div
                      class="flex h-full w-full min-w-0 items-center text-sm"
                    >
                      <span class="w-full truncate">
                        {#each suggestion.data as part}
                          {#if part.highlight}
                            <b>{part.text}</b>
                          {:else}
                            <span>{part.text}</span>
                          {/if}
                        {/each}
                      </span>
                    </div>
                  </button>
                {:else if suggestion.type === "rich"}
                  <button
                    onclick={() => navigate(suggestion.data.title, true)}
                    onmouseenter={() => (selectedIndex = i)}
                    data-active={selectedIndex === i}
                    class="row-item h-8"
                  >
                    <div
                      class="flex size-8 shrink-0 items-center justify-center"
                    >
                      {#if storage.isInHistory(suggestion.data.title)}
                        <History class="text-muted" size="16" />
                      {:else if suggestion.data.image}
                        <img
                          class="w-4 rounded-sm"
                          alt={suggestion.data.title}
                          src={suggestion.data.image}
                        />
                      {:else}
                        <Search class="text-muted" size="16" />
                      {/if}
                    </div>
                    <div
                      class="flex h-full w-full min-w-0 items-center text-sm"
                    >
                      <p class="w-full truncate leading-4.5">
                        {suggestion.data.title}
                        {#if suggestion.data.description}
                          <span class="text-muted">
                            <span class="ml-1">-</span>
                            {suggestion.data.description}
                          </span>
                        {/if}
                      </p>
                    </div>
                  </button>
                {/if}
              {/each}
            {/if}
          </div>
        {/if}
      </div>
    </div>

    <div class="flex items-center gap-1">
      <ExtensionActions class="relative icon-btn data-open:bg-secondary">
        {#snippet children(ext)}
          {#if ext.iconUrl}
            <img src={ext.iconUrl} alt="" class="size-4.5 object-contain" />
          {:else}
            <Puzzle size={16} />
          {/if}
          {#if ext.badgeText}
            <span
              style:background-color={ext.badgeColor || undefined}
              style:color={ext.badgeTextColor || undefined}
              class="absolute right-0 bottom-0.5 max-w-full truncate rounded-sm bg-primary px-0.5 text-[0.6rem] leading-3 font-medium text-primary-foreground"
            >
              {ext.badgeText}
            </span>
          {/if}
        {/snippet}
      </ExtensionActions>
      <div class="relative">
        <ExtensionsTrigger
          title="Extensions"
          class="icon-btn data-open:bg-secondary"
        >
          <Puzzle size={16} />
        </ExtensionsTrigger>
        <ExtensionsMenu
          class="absolute top-full right-0 z-50 mt-2 flex w-80 max-w-[calc(100vw-1rem)] flex-col gap-3 panel p-3 text-sm data-dragover:border-primary/60"
        >
          <div class="flex flex-col">
            <span class="font-medium">Extensions</span>
            <span class="text-xs text-muted">
              Drop a .crx or .zip here to install
            </span>
          </div>
          <ExtensionManager onopen={(target) => navigate(target, false)} />
        </ExtensionsMenu>
      </div>
    </div>

    <button
      aria-label="DevTools"
      title="DevTools"
      aria-pressed={devtools}
      class="icon-btn aria-pressed:bg-secondary"
      onclick={() => (devtools = !devtools)}
    >
      <SquareTerminal size={16} />
    </button>

    <button
      aria-label="Fullscreen"
      class="icon-btn"
      onclick={() => frame?.fullscreen()}
    >
      <Maximize size="14" />
    </button>

    <button aria-label="Close" class="icon-btn" onclick={close}>
      <X size="16" />
    </button>
  </div>

  <Frame
    cache={storage.settings.cache}
    adblock={storage.settings.adblock}
    onpointerdown={() => {
      focused = false;
      typing = false;
      selectedIndex = -1;
      inputEl?.blur();
    }}
    onkeydown={(e) => handlePanicKey(e, storage.settings)}
    onchange={(newURL) => {
      url = newURL;
      originalInput = newURL;
    }}
    catchlinks={() =>
      new URL(location.pathname + location.search, location.origin)}
    class="w-full flex-1 border-none"
    bind:this={frame}
    bind:devtools
    bind:ready
    bind:chemical
  ></Frame>
</div>

<ExtensionPopup class="overflow-hidden panel rounded-xl" />

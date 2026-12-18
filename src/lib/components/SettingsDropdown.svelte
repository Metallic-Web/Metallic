<script lang="ts">
  import masks from "#lib/assets/masks.ts";
  import searchPresets from "#lib/assets/searchPresets.ts";
  import themes from "#lib/assets/themes.ts";
  import { Flash } from "#lib/flash.svelte.ts";
  import { storage } from "#lib/storage.svelte.ts";
  import {
    clearSiteData,
    defaultWisp,
    openAboutBlankCloak,
  } from "#lib/utils.ts";
  import type { Transport } from "#lib/types.ts";
  import Ban from "@lucide/svelte/icons/ban";
  import Check from "@lucide/svelte/icons/check";
  import ChevronDown from "@lucide/svelte/icons/chevron-down";
  import Globe from "@lucide/svelte/icons/globe";
  import Puzzle from "@lucide/svelte/icons/puzzle";
  import Search from "@lucide/svelte/icons/search";
  import Settings from "@lucide/svelte/icons/settings";
  import ShieldCheck from "@lucide/svelte/icons/shield-check";
  import type { Snippet } from "svelte";
  import { fade, fly, slide } from "svelte/transition";
  import ExtensionManager from "./ExtensionManager.svelte";
  import Switch from "./ui/Switch.svelte";

  let {
    open = $bindable(false),
    transport = $bindable("epoxy"),
    wisp = $bindable(""),
    onopenurl,
  }: {
    open?: boolean;
    transport?: Transport;
    wisp?: string;
    onopenurl?: (url: string) => void;
  } = $props();

  const transports: { id: Transport; label: string }[] = [
    { id: "epoxy", label: "Epoxy" },
    { id: "libcurl", label: "Libcurl" },
  ];

  let buttonEl = $state<HTMLButtonElement>();
  let dropdownEl = $state<HTMLDivElement>();
  let openSection = $state<string | null>(null);
  let recordingKey = $state(false);
  let maskIconFailed = $state(false);
  const clearedHistory = new Flash();
  const clearedSiteData = new Flash();

  const activePreset = $derived(
    searchPresets.find((e) => e.url === storage.settings.searchEngine),
  );

  const panicKeyLabel = $derived(
    storage.settings.panicKey === " " ? "Space" : storage.settings.panicKey,
  );

  $effect(() => {
    storage.settings.maskIcon;
    maskIconFailed = false;
  });

  function toggleSection(section: string) {
    openSection = openSection === section ? null : section;
  }

  function close() {
    open = false;
    recordingKey = false;
  }

  function setMask(title: string, icon: string) {
    storage.updateSetting("maskTitle", title);
    storage.updateSetting("maskIcon", icon);
  }

  function setTransport(id: Transport) {
    transport = id;
    storage.updateSetting("transport", id);
  }

  function handlePointerDown(e: PointerEvent) {
    const target = e.target as Node | null;
    if (open && !buttonEl?.contains(target) && !dropdownEl?.contains(target)) {
      close();
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if (recordingKey) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const cleared = e.key === "Escape" || e.key === "Backspace";
      storage.updateSetting("panicKey", cleared ? "" : e.key);
      recordingKey = false;
    } else if (open && e.key === "Escape") {
      close();
      buttonEl?.focus();
    }
  }

  function toggleHistory(enabled: boolean) {
    storage.updateSetting("history", enabled);
    if (!enabled) storage.updateHistory([]);
  }

  function resetHistory() {
    storage.updateHistory([]);
    clearedHistory.trigger();
  }

  async function resetSiteData() {
    await clearSiteData();
    clearedSiteData.trigger();
  }
</script>

<svelte:window
  onpointerdown={handlePointerDown}
  onkeydowncapture={handleKeydown}
/>

{#snippet heading(title: string, description: string)}
  <div class="flex flex-col">
    <span class="font-medium">{title}</span>
    <span class="text-xs text-muted">{description}</span>
  </div>
{/snippet}

{#snippet sectionToggle(id: string, label: string, icon: Snippet)}
  <button
    type="button"
    onclick={() => toggleSection(id)}
    aria-expanded={openSection === id}
    class="btn w-full justify-between px-2.5"
  >
    <span class="flex min-w-0 items-center gap-2.5">
      {@render icon()}
      <span class="truncate">{label}</span>
    </span>
    <ChevronDown
      size="16"
      class={[
        "shrink-0 text-muted transition-transform duration-200",
        openSection === id && "rotate-180",
      ]}
    />
  </button>
{/snippet}

{#snippet toggleRow(
  title: string,
  description: string,
  checked: boolean,
  onchange: (checked: boolean) => void,
)}
  <label class="flex cursor-pointer items-center justify-between gap-4">
    {@render heading(title, description)}
    <Switch {checked} onchange={(e) => onchange(e.currentTarget.checked)} />
  </label>
{/snippet}

<div
  class="pointer-events-none fixed top-4 right-4 z-30 flex flex-col items-end"
>
  <button
    bind:this={buttonEl}
    type="button"
    onclick={() => (open = !open)}
    aria-expanded={open}
    aria-haspopup="dialog"
    class={[
      "pointer-events-auto flex h-9 items-center gap-1.5 rounded-full border border-input px-3 text-sm transition-colors hover:bg-secondary",
      open && "bg-secondary",
    ]}
  >
    <Settings
      class={["transition-transform duration-300", open && "rotate-90"]}
      size="16"
    />
    <span>Settings</span>
  </button>

  {#if open}
    <div
      bind:this={dropdownEl}
      role="dialog"
      aria-label="Settings"
      in:fly={{ y: -10, duration: 200 }}
      out:fade={{ duration: 150 }}
      class="pointer-events-auto mt-2 flex max-h-[calc(100dvh-4.5rem)] w-80 max-w-[calc(100vw-2rem)] flex-col gap-5 overflow-y-auto overscroll-contain panel p-4 text-sm"
    >
      <section class="flex flex-col *:first:mb-2">
        <div class="flex items-center justify-between">
          {@render heading("Theme", "Metallic appearance")}
          <span class="text-xs text-muted">{storage.theme}</span>
        </div>
        <div class="grid grid-cols-4 gap-1.5">
          {#each themes as theme (theme.name)}
            <button
              type="button"
              onclick={() => storage.updateTheme(theme.name)}
              aria-pressed={storage.theme === theme.name}
              aria-label={theme.name}
              title={theme.name}
              class="btn aria-pressed:bg-input/60"
            >
              <span
                data-theme={theme.name}
                class="size-4 rounded-full bg-primary"
              ></span>
            </button>
          {/each}
        </div>
      </section>

      <section class="flex flex-col *:first:mb-2">
        {@render heading("Tab Mask", "Disguise tab title and favicon")}
        {#snippet maskIcon()}
          {#if storage.settings.maskIcon && !maskIconFailed}
            <img
              src={storage.settings.maskIcon}
              alt=""
              class="size-4 shrink-0 rounded-sm object-contain"
              onerror={() => (maskIconFailed = true)}
            />
          {:else if storage.settings.maskTitle || storage.settings.maskIcon}
            <Globe size="16" class="shrink-0 text-muted" />
          {:else}
            <Ban size="16" class="shrink-0 text-muted" />
          {/if}
        {/snippet}
        {@render sectionToggle(
          "cloak",
          storage.settings.maskTitle || "None",
          maskIcon,
        )}
        {#if openSection === "cloak"}
          <div transition:slide={{ duration: 200 }} class="overflow-hidden">
            <div class="flex flex-col gap-2 pt-2">
              <div class="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onclick={() => setMask("", "")}
                  aria-pressed={!storage.settings.maskTitle &&
                    !storage.settings.maskIcon}
                  title="No mask"
                  class="btn aria-pressed:bg-input/60"
                >
                  <Ban size="16" class="text-muted" />
                </button>
                {#each masks as mask (mask.title)}
                  <button
                    type="button"
                    onclick={() => setMask(mask.title, mask.icon)}
                    aria-pressed={storage.settings.maskTitle === mask.title &&
                      storage.settings.maskIcon === mask.icon}
                    title={mask.title}
                    class="btn aria-pressed:bg-input/60"
                  >
                    <img
                      src={mask.icon}
                      alt={mask.title}
                      class="size-4 rounded-sm object-contain"
                    />
                  </button>
                {/each}
              </div>
              <div class="flex gap-1.5">
                <input
                  type="text"
                  value={storage.settings.maskTitle}
                  oninput={(e) =>
                    storage.updateSetting("maskTitle", e.currentTarget.value)}
                  aria-label="Mask title"
                  placeholder="Title"
                  class="field flex-1"
                />
                <input
                  type="url"
                  value={storage.settings.maskIcon}
                  oninput={(e) =>
                    storage.updateSetting("maskIcon", e.currentTarget.value)}
                  aria-label="Mask icon URL"
                  placeholder="Icon URL"
                  class="field flex-1"
                />
              </div>
            </div>
          </div>
        {/if}
      </section>

      <section class="flex flex-col *:first:mb-2">
        {@render heading("Search Engine", "Default search provider")}
        {#snippet engineIcon()}
          {#if activePreset}
            <img
              src={activePreset.icon}
              alt=""
              class="size-4 rounded-sm object-contain"
            />
          {:else}
            <Search size="16" class="text-muted" />
          {/if}
        {/snippet}
        {@render sectionToggle(
          "search",
          activePreset?.name ??
            (storage.settings.searchEngine ? "Custom" : "None"),
          engineIcon,
        )}
        {#if openSection === "search"}
          <div transition:slide={{ duration: 200 }} class="overflow-hidden">
            <div class="flex flex-col gap-2 pt-2">
              <div class="grid grid-cols-5 gap-1.5">
                {#each searchPresets as engine (engine.name)}
                  <button
                    type="button"
                    onclick={() =>
                      storage.updateSetting("searchEngine", engine.url)}
                    aria-pressed={storage.settings.searchEngine === engine.url}
                    title={engine.name}
                    class="btn aria-pressed:bg-input/60"
                  >
                    <img
                      src={engine.icon}
                      alt={engine.name}
                      class="size-4 object-contain"
                    />
                  </button>
                {/each}
              </div>
              <input
                type="text"
                value={storage.settings.searchEngine}
                oninput={(e) =>
                  storage.updateSetting("searchEngine", e.currentTarget.value)}
                aria-label="Custom search engine URL"
                placeholder="Search URL with %s as the query"
                spellcheck="false"
                class="field w-full"
              />
            </div>
          </div>
        {/if}
      </section>

      <section class="flex flex-col *:first:mb-2">
        {@render heading("Panic Key", "Emergency keybind and redirect URL")}
        <div class="flex gap-1.5">
          <button
            type="button"
            onclick={() => (recordingKey = !recordingKey)}
            aria-pressed={recordingKey}
            class="btn w-24 aria-pressed:border-primary aria-pressed:text-primary"
          >
            {#if recordingKey}
              Press a key
            {:else}
              <span class="truncate">{panicKeyLabel || "Set key"}</span>
            {/if}
          </button>
          <input
            type="text"
            value={storage.settings.panicURL}
            oninput={(e) =>
              storage.updateSetting("panicURL", e.currentTarget.value)}
            aria-label="Panic URL"
            placeholder="Panic URL"
            spellcheck="false"
            class="field flex-1"
          />
        </div>
      </section>

      <section class="flex flex-col *:first:mb-2">
        {@render heading("Transport & Wisp", "Transport backend and Wisp URL")}
        <div class="flex gap-1.5">
          <div
            role="radiogroup"
            aria-label="Transport"
            class="flex h-8 shrink-0 gap-0.5 rounded-lg border border-input bg-input/30 p-0.75"
          >
            {#each transports as option (option.id)}
              <button
                type="button"
                role="radio"
                aria-checked={transport === option.id}
                onclick={() => setTransport(option.id)}
                class="rounded-md px-2 transition-colors hover:bg-input/40 aria-checked:bg-input"
              >
                {option.label}
              </button>
            {/each}
          </div>
          <input
            type="text"
            value={wisp === defaultWisp ? "" : wisp}
            oninput={(e) => {
              wisp = e.currentTarget.value || defaultWisp;
              storage.updateSetting("wisp", wisp);
            }}
            aria-label="Wisp URL"
            placeholder={defaultWisp}
            spellcheck="false"
            class="field flex-1"
          />
        </div>
      </section>

      <section class="flex flex-col *:first:mb-2">
        {@render heading("Extensions", "Chrome extensions for proxied sites")}
        {#snippet puzzleIcon()}
          <Puzzle size="16" class="text-muted" />
        {/snippet}
        {@render sectionToggle("extensions", "Manage Extensions", puzzleIcon)}
        {#if openSection === "extensions"}
          <div transition:slide={{ duration: 200 }} class="overflow-hidden">
            <div class="flex flex-col gap-2 pt-2">
              <ExtensionManager
                onopen={(url) => {
                  close();
                  onopenurl?.(url);
                }}
              />
            </div>
          </div>
        {/if}
      </section>

      <section class="flex flex-col *:first:mb-2">
        {@render heading("Privacy", "Advanced privacy options")}
        {#snippet shieldIcon()}
          <ShieldCheck size="16" class="text-muted" />
        {/snippet}
        {@render sectionToggle("advanced", "Privacy Settings", shieldIcon)}
        {#if openSection === "advanced"}
          <div transition:slide={{ duration: 200 }} class="overflow-hidden">
            <div class="flex flex-col gap-3 pt-3">
              {@render toggleRow(
                "Adblock",
                "Block known dangerous hosts",
                storage.settings.adblock,
                (checked) => storage.updateSetting("adblock", checked),
              )}
              {@render toggleRow(
                "Cache Sites",
                "Cache website data to the browser",
                storage.settings.cache,
                (checked) => storage.updateSetting("cache", checked),
              )}
              {@render toggleRow(
                "History",
                "Save search history in browser",
                storage.settings.history,
                toggleHistory,
              )}
              <div class="flex items-center justify-between gap-4">
                {@render heading(
                  "about:blank Cloak",
                  "Open in an about:blank window",
                )}
                <button type="button" onclick={openAboutBlankCloak} class="btn">
                  Open
                </button>
              </div>
              <div class="flex flex-col gap-2">
                {@render heading("Clear Data", "Delete stored data")}
                <div class="grid grid-cols-2 gap-1.5">
                  <button type="button" onclick={resetHistory} class="btn">
                    {#if clearedHistory.active}
                      <Check size="15" />
                    {:else}
                      History
                    {/if}
                  </button>
                  <button type="button" onclick={resetSiteData} class="btn">
                    {#if clearedSiteData.active}
                      <Check size="15" />
                    {:else}
                      Site Data
                    {/if}
                  </button>
                </div>
              </div>
            </div>
          </div>
        {/if}
      </section>
    </div>
  {/if}
</div>

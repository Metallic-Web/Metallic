<script lang="ts">
  import AppDialog from "#lib/components/AppDialog.svelte";
  import AppsGrid from "#lib/components/AppsGrid.svelte";
  import BrowserFrame from "#lib/components/BrowserFrame.svelte";
  import Head from "#lib/components/Head.svelte";
  import Obfuscate from "#lib/components/Obfuscate.svelte";
  import SearchBar from "#lib/components/SearchBar.svelte";
  import SettingsDropdown from "#lib/components/SettingsDropdown.svelte";
  import { initObsidian } from "#lib/obsidian.ts";
  import { storage } from "#lib/storage.svelte.ts";
  import type { ChemicalApi } from "#lib/types.ts";
  import Gamepad2 from "@lucide/svelte/icons/gamepad-2";
  import LayoutGrid from "@lucide/svelte/icons/layout-grid";
  import Plus from "@lucide/svelte/icons/plus";
  import Chemical from "chemicaljs/Chemical";
  import { Extensions } from "chemicaljs/extensions";
  import { WebStorePlugin } from "chemicaljs/WebStorePlugin";
  import { scale } from "svelte/transition";

  let chemical = $state<ChemicalApi>();
  let ready = $state(false);
  let transport = $state(storage.settings.transport);
  let wisp = $state(storage.settings.wisp);

  let showApps = $state(false);
  let showSettings = $state(false);
  let searchDropdownOpen = $state(false);

  let browserFrame = $state<ReturnType<typeof BrowserFrame>>();
  let appDialog = $state<ReturnType<typeof AppDialog>>();

  function openUrl(targetUrl: string, saveToHistory = true) {
    showSettings = false;
    showApps = false;
    browserFrame?.navigate(targetUrl, saveToHistory);
  }

  initObsidian();
</script>

<Head />

<Chemical
  bind:this={chemical}
  bind:ready
  bind:transport
  bind:wisp
  plugins={[WebStorePlugin()]}
  extensions={{
    onCreateTab: (url) => {
      openUrl(url, false);
      return null;
    },
  }}
/>

<Extensions
  {chemical}
  {ready}
  persist="metallic:extensions"
  onerror={(err) => console.error("Extension error", err)}
>
  <SettingsDropdown
    bind:open={showSettings}
    bind:transport
    bind:wisp
    onopenurl={(url) => openUrl(url, false)}
  />

  <AppDialog bind:this={appDialog} {chemical} {ready} />

  <main
    class={[
      "flex h-full w-full flex-col items-center justify-center",
      showApps && "max-sm:justify-start max-sm:pt-28",
    ]}
  >
    <div class="relative flex flex-col items-center">
      <div class="flex flex-col items-center gap-4">
        <h1
          class="mb-6 text-4xl font-semibold tracking-tight text-primary sm:mb-8 sm:text-5xl"
        >
          Metallic
        </h1>

        <SearchBar
          {chemical}
          bind:dropdownOpen={searchDropdownOpen}
          onfocusinput={() => {
            showApps = false;
            showSettings = false;
          }}
          onsearch={(target) => openUrl(target, true)}
        />
      </div>

      {#if !searchDropdownOpen}
        <div
          class="pointer-events-none absolute inset-x-0 top-full z-20 flex justify-center pt-4"
        >
          <div class="pointer-events-auto relative flex items-center gap-2">
            <button
              onclick={() => openUrl("https://playobsidian.com/library", false)}
              class="pill"
            >
              <Gamepad2 size="14" />
              <Obfuscate text="Games" />
            </button>

            <button
              onclick={() => (showApps = !showApps)}
              aria-expanded={showApps}
              class={["pill", showApps && "bg-secondary"]}
            >
              <LayoutGrid
                class={[
                  "transition-colors",
                  showApps ? "fill-current" : "fill-transparent",
                ]}
                size="14"
              />
              <span>Apps</span>
            </button>

            {#if showApps}
              <button
                type="button"
                aria-label="Add app"
                title="Add app"
                disabled={!storage.canAddApp}
                onclick={() => appDialog?.openAdd()}
                transition:scale={{ duration: 150, start: 0.6 }}
                class="absolute left-full ml-2 pill size-7 justify-center px-0 disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent"
              >
                <Plus size="14" />
              </button>
            {/if}
          </div>
        </div>
      {/if}

      {#if showApps}
        <AppsGrid
          {chemical}
          {ready}
          instantHide={searchDropdownOpen}
          onopenapp={(targetUrl) => openUrl(targetUrl, false)}
          oneditapp={(app) => appDialog?.openEdit(app)}
        />
      {/if}
    </div>
  </main>

  <BrowserFrame
    bind:this={browserFrame}
    bind:chemical
    bind:ready
    onaddapp={(name, url) => appDialog?.openAdd(name, url)}
  />
</Extensions>

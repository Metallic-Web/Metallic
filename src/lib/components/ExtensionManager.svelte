<script lang="ts">
  import Switch from "#lib/components/ui/Switch.svelte";
  import Pin from "@lucide/svelte/icons/pin";
  import PinOff from "@lucide/svelte/icons/pin-off";
  import Puzzle from "@lucide/svelte/icons/puzzle";
  import Settings2 from "@lucide/svelte/icons/settings-2";
  import Store from "@lucide/svelte/icons/store";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import Upload from "@lucide/svelte/icons/upload";
  import { ExtensionInstall, ExtensionList } from "chemicaljs/extensions";

  let { onopen }: { onopen?: (url: string) => void } = $props();

  const WEB_STORE = "https://chromewebstore.google.com";
</script>

<div class="flex flex-col gap-1">
  <ExtensionList class="flex h-10 items-center gap-2 rounded-lg px-1">
    {#snippet empty()}
      <p class="py-2 text-center text-xs text-muted">No extensions installed</p>
    {/snippet}
    {#snippet children(ext, actions)}
      <div class="flex size-7 shrink-0 items-center justify-center">
        {#if ext.iconUrl}
          <img src={ext.iconUrl} alt="" class="size-5 object-contain" />
        {:else}
          <Puzzle size={16} class="text-muted" />
        {/if}
      </div>
      <div
        class={["flex min-w-0 flex-1 flex-col", !ext.enabled && "opacity-50"]}
      >
        <span class="truncate leading-4">{ext.name}</span>
        <span class="truncate text-xs text-muted">{ext.version}</span>
      </div>
      {#if ext.optionsUrl}
        <button
          type="button"
          aria-label="Extension options"
          title="Options"
          onclick={() => ext.optionsUrl && onopen?.(ext.optionsUrl)}
          class="icon-btn size-7 text-muted hover:text-foreground"
        >
          <Settings2 size={14} />
        </button>
      {/if}
      <button
        type="button"
        aria-label={actions.pinned ? "Unpin from toolbar" : "Pin to toolbar"}
        title={actions.pinned ? "Unpin from toolbar" : "Pin to toolbar"}
        aria-pressed={actions.pinned}
        onclick={() => actions.togglePin()}
        class="icon-btn size-7 text-muted hover:text-foreground"
      >
        {#if actions.pinned}
          <PinOff size={14} />
        {:else}
          <Pin size={14} />
        {/if}
      </button>
      <button
        type="button"
        aria-label="Remove {ext.name}"
        title="Remove"
        onclick={() => actions.uninstall()}
        class="icon-btn size-7 text-muted hover:text-foreground"
      >
        <Trash2 size={14} />
      </button>
      <Switch
        checked={ext.enabled}
        aria-label={ext.enabled ? "Disable extension" : "Enable extension"}
        onchange={() => actions.toggleEnabled()}
        class="ml-1"
      />
    {/snippet}
  </ExtensionList>
</div>

<div class="grid grid-cols-2 gap-1.5">
  <ExtensionInstall class="btn">
    {#snippet children(installing)}
      <Upload size={14} />
      {installing ? "Installing..." : "Install File"}
    {/snippet}
  </ExtensionInstall>
  <button type="button" class="btn" onclick={() => onopen?.(WEB_STORE)}>
    <Store size={14} />
    Web Store
  </button>
</div>

<p class="text-xs text-muted">
  Extensions can see your Metallic data and every site you visit. Only install
  ones you trust.
</p>

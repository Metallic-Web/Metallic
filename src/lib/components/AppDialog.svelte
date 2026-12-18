<script lang="ts">
  import AlertDialog from "#lib/components/ui/AlertDialog.svelte";
  import AlertDialogContent from "#lib/components/ui/AlertDialogContent.svelte";
  import { storage } from "#lib/storage.svelte.ts";
  import { fetchIcon, isUrl, normalizeUrl } from "#lib/utils.ts";
  import type { App, ChemicalApi } from "#lib/types.ts";
  import Globe from "@lucide/svelte/icons/globe";

  let { chemical, ready }: { chemical?: ChemicalApi; ready: boolean } =
    $props();

  let dialog = $state<ReturnType<typeof AlertDialog>>();
  let editingApp = $state<App | null>(null);
  let name = $state("");
  let url = $state("");
  let icon = $state("");
  let timer: ReturnType<typeof setTimeout> | undefined;

  const canSave = $derived(!!name.trim() && !!url.trim());

  export function openAdd(defaultName = "", defaultUrl = "") {
    if (!storage.canAddApp) return;
    clearTimeout(timer);
    editingApp = null;
    name = defaultName;
    url = defaultUrl;
    icon = "";
    if (defaultUrl) handleUrlInput(defaultUrl);
    dialog?.open();
  }

  export function openEdit(app: App) {
    clearTimeout(timer);
    editingApp = app;
    name = app.name;
    url = app.url;
    icon = app.icon || "";
    dialog?.open();
  }

  function handleUrlInput(value: string) {
    url = value;
    clearTimeout(timer);

    if (!isUrl(value)) {
      icon = "";
      return;
    }

    timer = setTimeout(async () => {
      if (!ready) return;
      const fetched = await fetchIcon(chemical, value);
      if (url === value) icon = fetched;
    }, 250);
  }

  async function backfillIcon(id: string, appUrl: string) {
    if (!ready) return;
    const fetched = await fetchIcon(chemical, appUrl);
    if (fetched) storage.editApp(id, { icon: fetched });
  }

  function save(e?: SubmitEvent) {
    e?.preventDefault();
    if (!canSave) return;

    const finalName = name.trim();
    const finalUrl = normalizeUrl(url);
    const preview = icon;
    dialog?.close();

    if (editingApp) {
      const { id } = editingApp;
      const urlChanged = finalUrl !== editingApp.url;
      storage.editApp(id, {
        name: finalName,
        url: finalUrl,
        icon: preview || (urlChanged ? "" : editingApp.icon),
      });
      if (urlChanged && !preview) backfillIcon(id, finalUrl);
      return;
    }

    const id = storage.addApp({
      name: finalName,
      url: finalUrl,
      icon: preview,
    });
    if (id && !preview) backfillIcon(id, finalUrl);
  }
</script>

<AlertDialog bind:this={dialog}>
  <AlertDialogContent class="w-md text-sm" aria-labelledby="app-dialog-title">
    <form class="contents" onsubmit={save}>
      <h2 id="app-dialog-title" class="font-medium">
        {editingApp ? "Edit App" : "Add App"}
      </h2>
      <div class="flex items-center gap-3">
        <div
          class="flex size-18 shrink-0 items-center justify-center rounded-lg border border-input bg-input/20"
        >
          {#if icon}
            <img
              src={icon}
              alt=""
              onerror={() => (icon = "")}
              class="size-9 rounded-sm object-contain"
            />
          {:else}
            <Globe class="text-muted" />
          {/if}
        </div>
        <div class="flex w-full flex-col gap-2">
          <input
            bind:value={name}
            aria-label="Name"
            placeholder="Name"
            class="field w-full"
          />
          <input
            value={url}
            oninput={(e) => handleUrlInput(e.currentTarget.value)}
            aria-label="URL"
            placeholder="URL"
            inputmode="url"
            autocomplete="off"
            spellcheck="false"
            class="field w-full"
          />
        </div>
      </div>
      <div class="flex justify-end gap-2">
        <button type="button" class="btn" onclick={() => dialog?.close()}>
          Cancel
        </button>
        <button type="submit" disabled={!canSave} class="btn btn-primary">
          {editingApp ? "Save" : "Add"}
        </button>
      </div>
    </form>
  </AlertDialogContent>
</AlertDialog>

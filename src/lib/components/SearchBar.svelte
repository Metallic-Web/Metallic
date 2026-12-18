<script lang="ts">
  import { copyText, Flash } from "#lib/flash.svelte.ts";
  import { storage } from "#lib/storage.svelte.ts";
  import type { ChemicalApi, Suggestion } from "#lib/types.ts";
  import { isUrl } from "#lib/utils.ts";
  import Calculator from "@lucide/svelte/icons/calculator";
  import Check from "@lucide/svelte/icons/check";
  import Copy from "@lucide/svelte/icons/copy";
  import Globe from "@lucide/svelte/icons/globe";
  import History from "@lucide/svelte/icons/history";
  import RotateCcwClock from "@lucide/svelte/icons/rotate-ccw-clock";
  import Search from "@lucide/svelte/icons/search";
  import X from "@lucide/svelte/icons/x";

  let {
    chemical,
    dropdownOpen = $bindable(false),
    onsearch,
    onfocusinput,
  }: {
    chemical?: ChemicalApi;
    dropdownOpen?: boolean;
    onsearch?: (target: string) => void;
    onfocusinput?: () => void;
  } = $props();

  let query = $state("");
  let suggestions = $state<Suggestion[]>([]);
  let focused = $state(false);
  let container = $state<HTMLDivElement>();
  let selectedIndex = $state(-1);
  const copied = new Flash();

  const recentHistory = $derived(storage.history.slice(0, 6));

  const mode = $derived(
    !focused
      ? null
      : query.trim() && suggestions.length > 0
        ? "suggestions"
        : recentHistory.length > 0
          ? "history"
          : null,
  );

  const items: (string | Suggestion)[] = $derived(
    mode === "history"
      ? recentHistory
      : mode === "suggestions"
        ? suggestions
        : [],
  );

  $effect(() => {
    dropdownOpen = mode !== null;
  });

  function activate(item: string | Suggestion) {
    if (typeof item === "string") return submit(item);
    if (item.type === "math") return copyText(item.data.result, copied);
    submit(item.type === "rich" ? item.data.title : item.fullURL);
  }

  async function handleInput(e: Event & { currentTarget: HTMLInputElement }) {
    const val = e.currentTarget.value;
    selectedIndex = -1;
    if (!val.trim()) {
      suggestions = [];
      return;
    }
    onfocusinput?.();
    if (chemical) {
      const results = await chemical.autocomplete(val);
      if (query === val) {
        suggestions = results.slice(0, 6);
      }
    }
  }

  function submit(target: string) {
    if (!target) return;
    focused = false;
    selectedIndex = -1;
    query = "";
    suggestions = [];
    onsearch?.(target);
  }

  function handleKeydown(
    e: KeyboardEvent & { currentTarget: HTMLInputElement },
  ) {
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && items.length) {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      const slots = items.length + 1;
      selectedIndex = ((selectedIndex + 1 + step + slots) % slots) - 1;
    } else if (e.key === "Enter") {
      const item = items[selectedIndex];
      if (item) {
        e.preventDefault();
        activate(item);
      } else if (query.trim()) {
        submit(query);
        e.currentTarget.blur();
      }
    } else if (e.key === "Escape") {
      focused = false;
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
    )
      focused = false;
  }}
/>

<div bind:this={container} class="relative h-13 w-3xl max-w-[calc(100vw-2rem)]">
  <div
    class={[
      "absolute inset-x-0 top-0 z-20 overflow-hidden rounded-[1.625rem] border border-input bg-background transition-[border-color,box-shadow] focus-within:border-primary/60",
      mode && "shadow-xl shadow-black/25",
    ]}
  >
    <div class="bg-input/20">
      <div class="flex h-[3.125rem] items-center pr-2">
        <div class="flex aspect-square h-full items-center justify-center p-2">
          <Search size="18" class="text-muted" />
        </div>
        <input
          bind:value={query}
          onfocus={() => {
            focused = true;
            onfocusinput?.();
          }}
          onkeydown={handleKeydown}
          oninput={handleInput}
          placeholder="Search or type a URL"
          aria-label="Search or type a URL"
          autocomplete="off"
          spellcheck="false"
          class="h-full w-full bg-transparent outline-none placeholder:text-muted"
        />
      </div>

      {#if mode}
        <div class="flex flex-col border-t border-input">
          {#if mode === "history"}
            {#each recentHistory as item, i (item)}
              <div
                onclick={() => submit(item)}
                role="button"
                tabindex="0"
                onkeydown={(e) => e.key === "Enter" && submit(item)}
                data-active={selectedIndex === i}
                onmouseenter={() => (selectedIndex = i)}
                class="row-item h-12 gap-2 px-2.75"
              >
                <div class="flex size-8 shrink-0 items-center justify-center">
                  <History class="text-muted" size="18" />
                </div>
                <div
                  class="flex h-full w-full min-w-0 items-center justify-between gap-2 pr-1"
                >
                  <span class="truncate">{item}</span>
                  <button
                    type="button"
                    aria-label="Remove from history"
                    onclick={(e) => {
                      e.stopPropagation();
                      storage.removeHistory(item);
                    }}
                    class="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-input/30"
                  >
                    <X size="15" />
                  </button>
                </div>
              </div>
            {/each}
          {:else}
            {#each suggestions as suggestion, i}
              {#if suggestion.type === "math"}
                <button
                  onclick={() => copyText(suggestion.data.result, copied)}
                  data-active={selectedIndex === i}
                  onmouseenter={() => (selectedIndex = i)}
                  class="row-item h-12 gap-2 px-2.75"
                >
                  <div class="flex size-8 shrink-0 items-center justify-center">
                    <Calculator class="text-muted" size="18" />
                  </div>
                  <div
                    class="flex h-full w-full min-w-0 items-center justify-between gap-2 pr-1"
                  >
                    <div class="flex min-w-0 flex-col justify-center">
                      <p class="w-full truncate leading-4.5">
                        {suggestion.data.result}
                      </p>
                      <p class="w-full truncate text-xs text-muted">
                        {suggestion.data.equation}
                      </p>
                    </div>
                    <div
                      class="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:bg-input/30"
                    >
                      {#if copied.active}
                        <Check size="15" />
                      {:else}
                        <Copy size="15" />
                      {/if}
                    </div>
                  </div>
                </button>
              {:else if suggestion.type === "plain"}
                <button
                  onclick={() => submit(suggestion.fullURL)}
                  data-active={selectedIndex === i}
                  onmouseenter={() => (selectedIndex = i)}
                  class="row-item h-12 gap-2 px-2.75"
                >
                  <div class="flex size-8 shrink-0 items-center justify-center">
                    {#if storage.isInHistory(suggestion.fullURL)}
                      <RotateCcwClock class="text-muted" size="18" />
                    {:else if isUrl(suggestion.fullURL)}
                      <Globe class="text-muted" size="18" />
                    {:else}
                      <Search class="text-muted" size="18" />
                    {/if}
                  </div>
                  <div class="flex h-full w-full min-w-0 items-center">
                    <span class="block w-full truncate">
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
                  onclick={() => submit(suggestion.data.title)}
                  data-active={selectedIndex === i}
                  onmouseenter={() => (selectedIndex = i)}
                  class="row-item h-12 gap-2 px-2.75"
                >
                  <div class="flex size-8 shrink-0 items-center justify-center">
                    {#if storage.isInHistory(suggestion.data.title)}
                      <History class="text-muted" size="18" />
                    {:else if suggestion.data.image}
                      <img
                        class="w-6 rounded-sm"
                        alt={suggestion.data.title}
                        src={suggestion.data.image}
                      />
                    {:else}
                      <Search class="text-muted" size="18" />
                    {/if}
                  </div>
                  <div
                    class="flex h-full w-full min-w-0 flex-col justify-center"
                  >
                    <p class="w-full truncate leading-4.5">
                      {suggestion.data.title}
                    </p>
                    {#if suggestion.data.description}
                      <p class="w-full truncate text-xs text-muted">
                        {suggestion.data.description}
                      </p>
                    {/if}
                  </div>
                </button>
              {/if}
            {/each}
          {/if}
        </div>
      {/if}
    </div>
  </div>
</div>

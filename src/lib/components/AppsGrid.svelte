<script lang="ts">
  import ContextMenu from "#lib/components/ui/ContextMenu.svelte";
  import ContextMenuContent from "#lib/components/ui/ContextMenuContent.svelte";
  import ContextMenuItem from "#lib/components/ui/ContextMenuItem.svelte";
  import ContextMenuTrigger from "#lib/components/ui/ContextMenuTrigger.svelte";
  import { MAX_APPS, storage } from "#lib/storage.svelte.ts";
  import type { App, ChemicalApi } from "#lib/types.ts";
  import { fetchIcon } from "#lib/utils.ts";
  import Edit from "@lucide/svelte/icons/pencil";
  import Globe from "@lucide/svelte/icons/globe";
  import Trash2 from "@lucide/svelte/icons/trash-2";
  import { flip } from "svelte/animate";
  import { cubicOut } from "svelte/easing";
  import type { TransitionConfig } from "svelte/transition";

  let {
    chemical,
    ready,
    instantHide = false,
    onopenapp,
    oneditapp,
  }: {
    chemical?: ChemicalApi;
    ready: boolean;
    instantHide?: boolean;
    onopenapp?: (url: string) => void;
    oneditapp?: (app: App) => void;
  } = $props();

  let rowEl = $state<HTMLDivElement>();
  let draggingId = $state<string | null>(null);
  let startX = 0;
  let startY = 0;
  let isDragging = $state(false);
  const attemptedIds = new Set<string>();

  function appFly(
    _node: Element,
    { delay = 0, duration = 400, y = 20 } = {},
  ): TransitionConfig {
    return {
      delay,
      duration,
      easing: cubicOut,
      css: (t: number, u: number) =>
        `opacity: ${t}; transform: ${u === 0 ? "none" : `translateY(${u * y}px)`};`,
    };
  }

  function appOut(_node: Element): TransitionConfig {
    if (instantHide) return { duration: 0 };
    return { duration: 150, css: (t: number) => `opacity: ${t};` };
  }

  function getSlotIndex(clientX: number, clientY: number) {
    if (!rowEl) return -1;
    let closest = -1;
    let closestDistance = Infinity;
    [...rowEl.children].forEach((el, i) => {
      const rect = el.getBoundingClientRect();
      const distance = Math.hypot(
        clientX - (rect.left + rect.width / 2),
        clientY - (rect.top + rect.height / 2),
      );
      if (distance < closestDistance) {
        closest = i;
        closestDistance = distance;
      }
    });
    return closest;
  }

  function handlePointerDown(e: PointerEvent, id: string) {
    if (e.button !== 0) return;
    draggingId = id;
    startX = e.clientX;
    startY = e.clientY;
    isDragging = false;
  }

  function handlePointerMove(e: PointerEvent) {
    if (!draggingId) return;
    if (!isDragging && Math.hypot(e.clientX - startX, e.clientY - startY) > 4) {
      isDragging = true;
    }
    if (isDragging) {
      const target = getSlotIndex(e.clientX, e.clientY);
      if (target !== -1) storage.moveApp(draggingId, target);
    }
  }

  function handlePointerUp() {
    if (!draggingId) return;
    draggingId = null;
    setTimeout(() => (isDragging = false), 0);
  }

  $effect(() => {
    if (!ready || !chemical) return;
    for (const app of storage.apps) {
      if (!app.icon && !attemptedIds.has(app.id)) {
        attemptedIds.add(app.id);
        fetchIcon(chemical, app.url).then((icon) => {
          if (icon) storage.editApp(app.id, { icon });
        });
      }
    }
  });
</script>

<svelte:window
  onpointermove={handlePointerMove}
  onpointerup={handlePointerUp}
/>

<svelte:body class:cursor-grabbing={isDragging} />

<div
  class="pointer-events-none absolute inset-x-0 top-full z-10 flex justify-center pt-15"
>
  <div
    bind:this={rowEl}
    class="pointer-events-auto flex max-w-[min(41rem,calc(100vw-2rem))] flex-wrap justify-center gap-3 select-none sm:gap-4"
  >
    {#each storage.apps.slice(0, MAX_APPS) as app, i (app.id)}
      <div
        role="group"
        animate:flip={{ duration: 250, easing: cubicOut }}
        out:appOut|global
        onpointerdown={(e) => handlePointerDown(e, app.id)}
        class={["relative w-24 shrink-0", draggingId === app.id && "z-30"]}
      >
        <ContextMenu>
          <ContextMenuTrigger>
            <div in:appFly|global={{ y: 20, delay: i * 35, duration: 400 }}>
              <button
                type="button"
                onclick={() => !isDragging && onopenapp?.(app.url)}
                class={[
                  "group flex w-24 flex-col gap-2 rounded-xl border border-border bg-input/20 p-2 text-sm transition-colors hover:border-input hover:bg-input/35",
                  isDragging ? "cursor-grabbing" : "cursor-pointer",
                ]}
              >
                <div
                  class="flex aspect-square w-full items-center justify-center rounded-lg bg-background/60 transition-transform duration-200 group-hover:scale-[1.03]"
                >
                  {#if app.icon}
                    <img
                      src={app.icon}
                      draggable="false"
                      loading="lazy"
                      alt={app.name}
                      onerror={() => storage.editApp(app.id, { icon: "" })}
                      class="pointer-events-none size-7 rounded-sm object-contain"
                    />
                  {:else}
                    <Globe class="text-muted" />
                  {/if}
                </div>
                <div class="w-full truncate text-center">{app.name}</div>
              </button>
            </div>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem onclick={() => oneditapp?.(app)}>
              <Edit size={16} />
              <span>Edit</span>
            </ContextMenuItem>
            <ContextMenuItem onclick={() => storage.removeApp(app.id)}>
              <Trash2 size={16} />
              <span>Remove</span>
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </div>
    {/each}
  </div>
</div>

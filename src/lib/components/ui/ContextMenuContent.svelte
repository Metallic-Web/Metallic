<script lang="ts">
  import { tick, type Snippet } from "svelte";
  import { getContextMenu } from "./context.ts";

  let { children }: { children?: Snippet } = $props();
  const ctx = getContextMenu();
  let menuEl = $state<HTMLDivElement | null>(null);

  function preventScroll(e: Event) {
    e.preventDefault();
  }
  function preventKeyScroll(e: KeyboardEvent) {
    const scrollKeys = [" ", "PageUp", "PageDown", "Home", "End"];
    if (scrollKeys.includes(e.key)) {
      e.preventDefault();
    }
  }

  function lockScroll() {
    window.addEventListener("wheel", preventScroll, { passive: false });
    window.addEventListener("touchmove", preventScroll, { passive: false });
    window.addEventListener("keydown", preventKeyScroll, { passive: false });
  }

  function unlockScroll() {
    window.removeEventListener("wheel", preventScroll);
    window.removeEventListener("touchmove", preventScroll);
    window.removeEventListener("keydown", preventKeyScroll);
  }

  $effect(() => {
    if (ctx.isOpen) {
      lockScroll();
      tick().then(() => {
        if (menuEl) {
          const rect = menuEl.getBoundingClientRect();
          const newX =
            ctx.x + rect.width > window.innerWidth ? ctx.x - rect.width : ctx.x;
          const newY =
            ctx.y + rect.height > window.innerHeight
              ? ctx.y - rect.height
              : ctx.y;
          ctx.updatePosition(newX, newY);
          menuEl.focus();
        }
      });
    } else {
      unlockScroll();
    }
    return () => unlockScroll();
  });

  function handleOutsideInteraction(e: MouseEvent) {
    const target = e.target as Node | null;
    if (
      ctx.isOpen &&
      menuEl &&
      !menuEl.contains(target) &&
      !(target instanceof HTMLDialogElement)
    ) {
      ctx.close();
    }
  }
</script>

<svelte:window
  onclickcapture={handleOutsideInteraction}
  onclick={handleOutsideInteraction}
  oncontextmenu={handleOutsideInteraction}
  onresize={ctx.close}
  onkeydown={(e) => e.key === "Escape" && ctx.close()}
/>

<div
  role="menu"
  aria-orientation="vertical"
  aria-label="Context Menu"
  inert={!ctx.isOpen}
  bind:this={menuEl}
  class="fixed z-50 flex min-w-36 flex-col overflow-y-auto panel rounded-xl p-1
         {ctx.isOpen
    ? 'pointer-events-auto opacity-100'
    : 'pointer-events-none opacity-0'}"
  style="top: {ctx.y}px; left: {ctx.x}px;"
  oncontextmenu={(e) => e.preventDefault()}
  tabindex="-1"
>
  {@render children?.()}
</div>

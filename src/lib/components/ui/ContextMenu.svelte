<script module lang="ts">
  const activeMenus = new Set<() => void>();
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { setContextMenu, type ContextMenuContext } from "./context.ts";

  let { children }: { children?: Snippet } = $props();

  let isOpen = $state(false);
  let x = $state(0);
  let y = $state(0);
  let activeTrigger: HTMLElement | null = null;

  const ctx: ContextMenuContext = {
    get isOpen() {
      return isOpen;
    },
    get x() {
      return x;
    },
    get y() {
      return y;
    },

    open(e) {
      e.preventDefault();
      e.stopPropagation();

      activeMenus.forEach((closeFn) => closeFn());
      activeMenus.add(ctx.close);

      if (activeTrigger) activeTrigger.removeAttribute("data-context-menu");

      activeTrigger =
        e.currentTarget instanceof HTMLElement ? e.currentTarget : null;
      if (activeTrigger)
        activeTrigger.setAttribute("data-context-menu", "true");

      x = e.clientX;
      y = e.clientY;
      isOpen = true;
    },
    close() {
      if (!isOpen) return;
      isOpen = false;

      activeMenus.delete(ctx.close);
      if (activeTrigger) {
        activeTrigger.removeAttribute("data-context-menu");
        activeTrigger = null;
      }
    },
    updatePosition(newX: number, newY: number) {
      x = newX;
      y = newY;
    },
  };

  setContextMenu(ctx);
</script>

{@render children?.()}

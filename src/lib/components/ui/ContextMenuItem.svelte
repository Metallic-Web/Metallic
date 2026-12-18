<script lang="ts">
  import type { HTMLButtonAttributes } from "svelte/elements";
  import { getContextMenu } from "./context.ts";

  let { children, onclick, ...restProps }: HTMLButtonAttributes = $props();
  const ctx = getContextMenu();

  function handleClick(
    e: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement },
  ) {
    if (onclick) onclick(e);
    ctx.close();
  }
</script>

<button
  onclick={handleClick}
  class="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors select-none hover:bg-input/30"
  {...restProps}
>
  {@render children?.()}
</button>

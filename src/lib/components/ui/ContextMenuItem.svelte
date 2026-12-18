<script>
  import { getContext } from "svelte";

  let { children, onclick, variant = "default", ...restProps } = $props();
  const ctx = getContext("ContextMenu");

  function handleClick(e) {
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

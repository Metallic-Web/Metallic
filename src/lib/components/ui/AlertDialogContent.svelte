<script>
  import { getContext } from "svelte";
  import { twMerge } from "tailwind-merge";

  let { class: className, children, onclick, ...restProps } = $props();

  const ctx = getContext("AlertDialog");

  function handleClick(e) {
    if (e.target === e.currentTarget) {
      const rect = e.currentTarget.getBoundingClientRect();
      const outside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (outside) ctx.close();
    }
    onclick?.(e);
  }
</script>

<dialog
  {...restProps}
  bind:this={ctx.dialogElement}
  class={twMerge(
    "m-auto max-w-[calc(100vw-2rem)] scale-95 flex-col gap-4 rounded-xl border border-border bg-card/80 p-4 text-foreground opacity-0 shadow-2xl shadow-black/30 backdrop-blur-md transition-all transition-discrete duration-200 outline-none backdrop:bg-transparent backdrop:backdrop-blur-none backdrop:transition-all backdrop:transition-discrete backdrop:duration-200 open:flex open:scale-100 open:opacity-100 open:backdrop:bg-black/30 open:backdrop:backdrop-blur-xs starting:open:scale-95 starting:open:opacity-0 starting:open:backdrop:bg-transparent starting:open:backdrop:backdrop-blur-none",
    className,
  )}
  onclick={handleClick}
>
  {@render children?.()}
</dialog>

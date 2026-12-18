<script lang="ts">
  import type { HTMLDialogAttributes } from "svelte/elements";
  import { twMerge } from "tailwind-merge";
  import { getAlertDialog } from "./context.ts";

  let {
    class: className,
    children,
    onclick,
    ...restProps
  }: Omit<HTMLDialogAttributes, "class"> & { class?: string } = $props();

  const ctx = getAlertDialog();

  function handleClick(e: MouseEvent & { currentTarget: HTMLDialogElement }) {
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
    "m-auto max-w-[calc(100vw-2rem)] scale-95 flex-col gap-4 panel p-4 opacity-0 transition-all transition-discrete duration-200 outline-none backdrop:bg-transparent backdrop:backdrop-blur-none backdrop:transition-all backdrop:transition-discrete backdrop:duration-200 open:flex open:scale-100 open:opacity-100 open:backdrop:bg-black/30 open:backdrop:backdrop-blur-xs starting:open:scale-95 starting:open:opacity-0 starting:open:backdrop:bg-transparent starting:open:backdrop:backdrop-blur-none",
    className,
  )}
  onclick={handleClick}
>
  {@render children?.()}
</dialog>

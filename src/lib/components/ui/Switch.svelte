<script lang="ts">
  import type { HTMLInputAttributes } from "svelte/elements";
  import { twMerge } from "tailwind-merge";

  let {
    class: className,
    ...restProps
  }: Omit<HTMLInputAttributes, "class"> & {
    class?: string;
  } = $props();
</script>

<input
  {...restProps}
  type="checkbox"
  role="switch"
  class={twMerge(
    "flex h-4.5 w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full bg-input/80 transition-colors outline-none before:block before:size-4 before:translate-x-0.25 before:rounded-full before:bg-foreground before:transition-[translate,background-color] before:content-[''] checked:bg-primary checked:before:translate-x-3.75 focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-default disabled:opacity-50",
    className,
  )}
/>

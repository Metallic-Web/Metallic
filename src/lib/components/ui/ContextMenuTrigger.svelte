<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";
  import { getContextMenu } from "./context.ts";

  let { children, ...restProps }: HTMLAttributes<HTMLDivElement> = $props();
  const ctx = getContextMenu();
</script>

<div class="contents" oncontextmenu={ctx.open} {...restProps}>
  {@render children?.()}
</div>

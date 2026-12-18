<script lang="ts">
  import type { Snippet } from "svelte";
  import { setAlertDialog } from "./context.ts";

  let { children }: { children?: Snippet } = $props();

  let dialogElement = $state<HTMLDialogElement | null>(null);

  export function open() {
    dialogElement?.showModal();
  }

  export function close() {
    dialogElement?.close();
  }

  setAlertDialog({
    get dialogElement() {
      return dialogElement;
    },
    set dialogElement(el) {
      dialogElement = el;
    },
    open,
    close,
  });
</script>

{@render children?.()}

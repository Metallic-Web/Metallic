<script>
  import { setContext } from "svelte";

  let { children } = $props();

  let dialogElement = $state(null);

  export function open() {
    dialogElement?.showModal();
  }

  export function close() {
    dialogElement?.close();
  }

  setContext("AlertDialog", {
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

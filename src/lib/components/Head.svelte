<script lang="ts">
  import logo from "#lib/assets/logo.svg";
  import { storage } from "#lib/storage.svelte.ts";
  import { hiddenClass } from "#lib/utils.ts";

  let { title, icon }: { title?: string | number; icon?: string } = $props();

  const activeTitle = $derived(
    storage.settings.maskTitle || (title ? `${title} | Metallic` : "Metallic"),
  );
  const activeIcon = $derived(storage.settings.maskIcon || icon || logo);
</script>

<svelte:head>
  <title>{activeTitle}</title>
  <link crossorigin="anonymous" rel="icon" href={activeIcon} />
  {@html `<style>.${hiddenClass}{position:absolute;z-index:-10;opacity:0}</style>`}
</svelte:head>

<script lang="ts">
  import Footer from "#lib/components/Footer.svelte";
  import GlobalAds from "#lib/components/GlobalAds.svelte";
  import Nav from "#lib/components/Nav.svelte";
  import Panic from "#lib/components/Panic.svelte";
  import { storage } from "#lib/storage.svelte.ts";

  import "./layout.css";

  let { children } = $props();

  storage.loadStorage();
</script>

<GlobalAds />

{#if storage.isLoaded}
  <Panic />
  <Nav />
  {@render children()}
  <Footer />
{/if}

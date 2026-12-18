<script lang="ts">
  const sources = [
    import.meta.env.PUBLIC_ADSTERRA_SOCIAL_BAR_SRC,
    import.meta.env.PUBLIC_ADSTERRA_POPUNDER_SRC,
  ]
    .map((src) => src?.trim())
    .filter(Boolean);
</script>

<svelte:head>
  {#each sources as src (src)}
    <script data-cfasync="false" async {src}></script>
  {/each}
</svelte:head>

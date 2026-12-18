<script lang="ts">
  import Head from "#lib/components/Head.svelte";
  import { page } from "$app/state";
  import ArrowLeft from "@lucide/svelte/icons/arrow-left";
  import House from "@lucide/svelte/icons/house";
</script>

<Head title={page.status} />

<main class="flex h-full w-full flex-col items-center justify-center">
  <div class="flex flex-col items-center gap-2 text-center">
    <h1 class="text-5xl font-semibold tracking-tight text-primary">
      {page.status}
    </h1>
    <p class="mb-2 text-sm text-muted">
      {page.status === 404
        ? "This page could not be found"
        : page.error?.message || "Something went wrong"}
    </p>

    <div class="flex items-center gap-2">
      <button type="button" onclick={() => history.back()} class="pill">
        <ArrowLeft size="14" />
        <span>Back</span>
      </button>
      <a href="/" class="pill">
        <House size="14" />
        <span>Home</span>
      </a>
    </div>
  </div>
</main>

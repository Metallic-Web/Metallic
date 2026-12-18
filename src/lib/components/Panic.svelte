<script lang="ts">
  import { storage } from "#lib/storage.svelte.ts";
  import { handlePanicKey } from "#lib/utils.ts";
</script>

<svelte:window onkeydown={(e) => handlePanicKey(e, storage.settings)} />

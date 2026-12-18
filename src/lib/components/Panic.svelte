<script>
  import { storage } from "#lib/storage.svelte.js";
  import { handlePanicKey } from "#lib/utils.js";
</script>

<svelte:window onkeydown={(e) => handlePanicKey(e, storage.settings)} />

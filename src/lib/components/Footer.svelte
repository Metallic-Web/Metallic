<script lang="ts">
  import SiDiscord from "@icons-pack/svelte-simple-icons/icons/SiDiscord";
  import SiGithub from "@icons-pack/svelte-simple-icons/icons/SiGithub";
  import { links } from "#lib/links.ts";

  const year = new Date().getFullYear();
</script>

<footer
  class="mt-auto flex flex-col-reverse items-center gap-3 px-4 pt-16 pb-4 text-sm sm:flex-row sm:justify-between"
>
  <p class="text-muted sm:text-foreground">Metallic {year}</p>

  <div class="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
    <a
      class="text-muted transition-colors hover:text-foreground"
      href="mailto:{links.email}"
    >
      Contact
    </a>
    <a class="text-muted transition-colors hover:text-foreground" href="/terms">
      Terms of Service
    </a>
    <a
      class="text-muted transition-colors hover:text-foreground"
      href="/privacy"
    >
      Privacy Policy
    </a>
    <div class="flex items-center gap-4 sm:ml-2">
      <a
        class="text-muted transition-colors hover:text-foreground"
        href={links.github}
        aria-label="GitHub"
      >
        <SiGithub title="GitHub" size={16} />
      </a>
      <a
        class="text-muted transition-colors hover:text-foreground"
        href={links.discord}
        aria-label="Discord"
      >
        <SiDiscord title="Discord" size={16} />
      </a>
    </div>
  </div>
</footer>

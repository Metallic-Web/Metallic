<script lang="ts">
  import Head from "#lib/components/Head.svelte";
  import Obfuscate from "#lib/components/Obfuscate.svelte";
  import { links } from "#lib/links.ts";

  let updated = new Date(1793244940602);
</script>

<Head title="Privacy Policy" />

<main
  class="mx-auto mt-16 flex w-full max-w-3xl flex-col gap-4 px-4 text-sm leading-relaxed"
>
  <div class="flex flex-col">
    <h1 class="text-2xl font-semibold tracking-tight text-foreground">
      Privacy Policy
    </h1>
    <p class="text-muted">
      Last updated on {updated.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })}
    </p>
  </div>
  <p>
    At Metallic, we prioritize your privacy. This Privacy Policy explains how
    information is handled when you use our website, <Obfuscate text="web proxy"
    ></Obfuscate>, and embedded <Obfuscate text="games"></Obfuscate> and applications.
  </p>
  <h2 class="mt-2 text-base font-medium">1. Local Device Storage</h2>
  <p>
    Metallic does not require user accounts and stores your personal preferences
    directly on your device using browser local storage:
  </p>
  <ul class="flex list-disc flex-col gap-2 pl-6">
    <li>
      <p>Search History & Pinned Apps:</p>
      Your search history, custom pinned apps, and cached Base64 favicons are saved
      locally in your browser and are never uploaded to our servers. You can delete
      individual history items or apps at any time.
    </li>
    <li>
      <p>Customization & Settings:</p>
      Theme selections, tab mask configurations, panic keybinds, and custom Wisp server
      URLs remain strictly on your device.
    </li>
  </ul>
  <h2 class="mt-2 text-base font-medium">2. Network & Proxy Traffic</h2>
  <p>
    When you browse websites, fetch app icons, or request autocomplete
    suggestions through Metallic:
  </p>
  <ul class="flex list-disc flex-col gap-2 pl-6">
    <li>
      <p>Wisp Transport:</p>
      Network requests made inside the browser frame are routed through your configured
      Wisp WebSocket endpoint using Epoxy or Libcurl client-side transports.
    </li>
    <li>
      <p>Custom Wisp Servers:</p>
      If you configure a custom Wisp server URL in Settings, your traffic is routed
      through that third-party server and is subject to its operator's logging and
      privacy practices.
    </li>
  </ul>
  <h2 class="mt-2 text-base font-medium">3. Third-Party Services</h2>
  <p>
    When you type queries or visit external websites through Metallic, those
    requests are sent to your selected search provider (such as Google,
    DuckDuckGo, Bing, Brave, or Yahoo) or the destination website. We do not
    control the data collection or cookies used by third-party sites accessed
    within the browser frame.
  </p>
  <h2 class="mt-2 text-base font-medium">4. Data Security & Control</h2>
  <p>
    Because your history, settings, and service worker caches are stored locally
    in your browser, you retain full control over your data. Clearing your
    browser's site data or local storage will permanently remove all saved
    Metallic history, custom apps, and preferences from your device.
  </p>
  <h2 class="mt-2 text-base font-medium">5. Changes to This Policy</h2>
  <p>
    We may update this Privacy Policy from time to time. Any changes will be
    reflected on this page with an updated revision date.
  </p>
  <h2 class="mt-2 text-base font-medium">6. Contact Us</h2>
  <p>
    If you have any questions or concerns about this Privacy Policy, please
    contact us at <a class="hover:underline" href={"mailto:" + links.email}>
      {links.email}
    </a>.
  </p>
</main>

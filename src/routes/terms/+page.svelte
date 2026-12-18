<script lang="ts">
  import Head from "#lib/components/Head.svelte";
  import Obfuscate from "#lib/components/Obfuscate.svelte";
  import { links } from "#lib/links.ts";

  let updated = new Date(1793244940602);
</script>

<Head title="Terms of Service" />

<main
  class="mx-auto mt-16 flex w-full max-w-3xl flex-col gap-4 px-4 text-sm leading-relaxed"
>
  <div class="flex flex-col">
    <h1 class="text-2xl font-semibold tracking-tight text-foreground">
      Terms of Service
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
    Welcome to Metallic. By accessing or using our website, <Obfuscate
      text="web proxy"
    ></Obfuscate> services, and integrated applications, you agree to be bound by
    these Terms of Service. If you do not agree with any part of these terms, please
    do not use our site.
  </p>
  <h2 class="mt-2 text-base font-medium">1. Local Storage & Configuration</h2>
  <p>
    Metallic runs primarily in your browser, using local device storage to save
    your themes, tab masks, custom Wisp endpoints, search history, and pinned
    applications.
  </p>
  <ul class="flex list-disc flex-col gap-2 pl-6">
    <li>
      <p>Data Responsibility:</p>
      You are solely responsible for the configuration, browsing history, and shortcut
      data stored locally in your browser.
    </li>
    <li>
      <p>Third-Party Destinations:</p>
      Metallic acts only as a client-side interface and <Obfuscate text="proxy"
      ></Obfuscate> tool. You are responsible for complying with the terms of any
      third-party websites, <Obfuscate text="games"></Obfuscate>, or Wisp
      servers you connect to through the platform.
    </li>
  </ul>
  <h2 class="mt-2 text-base font-medium">2. Acceptable Use and Conduct</h2>
  <p>
    You agree to use Metallic only for lawful purposes. Prohibited behavior
    includes, but is not limited to:
  </p>
  <ul class="flex list-disc flex-col gap-2 pl-6">
    <li>
      Using the <Obfuscate text="proxy"></Obfuscate> or Wisp transport backends to
      conduct illegal activities, distribute malware, or attack external networks.
    </li>
    <li>
      Abusing, overloading, or attempting to disrupt our default Wisp servers or
      platform infrastructure with automated bots or scrapers.
    </li>
    <li>
      Attempting to bypass site security or exploit vulnerabilities within the
      application.
    </li>
  </ul>
  <h2 class="mt-2 text-base font-medium">
    3. Third-Party Content & Intellectual Property
  </h2>
  <p>
    Websites, <Obfuscate text="games"></Obfuscate>, favicons, and search engines
    accessed through Metallic are the property of their respective owners.
    Metallic does not host, control, or claim ownership over any external
    websites or third-party content rendered within the browser frame.
  </p>
  <h2 class="mt-2 text-base font-medium">4. Access and Availability</h2>
  <p>
    We reserve the right to restrict, rate-limit, or terminate access to the
    site and its default Wisp servers at our sole discretion, without notice,
    for any reason, including breach of these Terms of Service.
  </p>
  <h2 class="mt-2 text-base font-medium">5. Disclaimer of Warranties</h2>
  <p>
    Metallic is provided "as is". We make no warranties regarding the uptime of
    Wisp servers, the accuracy of autocomplete suggestions, or the security of
    third-party sites accessed through the <Obfuscate text="proxy"></Obfuscate>.
    We are not responsible for any loss of locally stored data, settings, or
    browsing state.
  </p>
  <h2 class="mt-2 text-base font-medium">6. Limitation of Liability</h2>
  <p>
    In no event shall Metallic or its operators be liable for any damages,
    network restrictions, or account actions arising out of your use or
    inability to use the site or any external services accessed through it.
  </p>
  <h2 class="mt-2 text-base font-medium">7. Contact Us</h2>
  <p>
    If you have any questions, concerns, or requests regarding these Terms of
    Service, please contact us at <a
      class="hover:underline"
      href={"mailto:" + links.email}
    >
      {links.email}
    </a>.
  </p>
</main>

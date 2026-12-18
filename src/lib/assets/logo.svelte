<script lang="ts">
  import type { SVGAttributes } from "svelte/elements";

  let { class: className = "", ...rest }: SVGAttributes<SVGSVGElement> =
    $props();

  const maskId = `logo-mask-${Math.random().toString(36).slice(2)}`;
</script>

<svg
  {...rest}
  class={className}
  xmlns="http://www.w3.org/2000/svg"
  viewBox="0 0 24 24"
  aria-hidden="true"
>
  <defs>
    <mask id={maskId}>
      <rect width="24" height="24" fill="white" />
      <circle cx="12" cy="12" r="6" fill="black" />
    </mask>
  </defs>
  <polygon
    mask="url(#{maskId})"
    fill="var(--theme-primary)"
    points="18 1.616 6 1.616 0 12 6 22.384 18 22.384 24 12"
  />
</svg>

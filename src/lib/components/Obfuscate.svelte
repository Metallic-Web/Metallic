<script lang="ts">
  import { hiddenClass, randomLetter } from "#lib/utils.ts";
  import type { HTMLAttributes } from "svelte/elements";
  import { twMerge } from "tailwind-merge";

  let {
    class: className,
    text,
    ...restProps
  }: Omit<HTMLAttributes<HTMLSpanElement>, "class"> & {
    class?: string;
    text: string;
  } = $props();

  const SHY = "\u00AD";
  const ZWJ = "\u200D";

  function disguise(char: string) {
    if (Math.random() < 0.5) return char + SHY;
    return Math.random() < 0.5 ? char + SHY + ZWJ : ZWJ + char + SHY;
  }

  const words = $derived(
    text.split(" ").map((word) =>
      [...word].map((char) => ({
        decoy: randomLetter(hiddenClass) + SHY,
        visible: disguise(char),
      })),
    ),
  );

  const cls = () => randomLetter(hiddenClass);
</script>

<span class={twMerge(cls(), "whitespace-nowrap", className)} {...restProps}>
  {#each words as word}
    <span class={cls()}>
      {#each word as letter}
        <span class={cls()}>
          <span class={hiddenClass}>{letter.decoy}</span><span class={cls()}>
            {letter.visible}
          </span>
        </span>
      {/each}
    </span>
  {/each}
</span>

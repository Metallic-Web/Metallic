export class Flash {
  active = $state(false);
  #timer: ReturnType<typeof setTimeout> | undefined;

  readonly duration: number;

  constructor(duration = 2000) {
    this.duration = duration;
  }

  trigger() {
    this.active = true;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => (this.active = false), this.duration);
  }
}

export function copyText(text: string, flash?: Flash) {
  navigator.clipboard.writeText(text).then(() => flash?.trigger());
}

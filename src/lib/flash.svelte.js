export class Flash {
  active = $state(false);
  #timer;

  constructor(duration = 2000) {
    this.duration = duration;
  }

  trigger() {
    this.active = true;
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => (this.active = false), this.duration);
  }
}

export function copyText(text, flash) {
  navigator.clipboard.writeText(text).then(() => flash?.trigger());
}

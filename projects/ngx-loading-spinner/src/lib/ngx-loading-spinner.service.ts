import { DestroyRef, Injectable, inject, signal, untracked } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NgxLoadingSpinnerService {
  readonly #visible = signal(false);
  readonly visible = this.#visible.asReadonly();

  #threshold = 500;
  #timeout = 10000;
  #count = 0;
  // Bumped on reset, so release functions from before it become no-ops.
  #epoch = 0;
  #thresholdTimer?: ReturnType<typeof setTimeout>;
  #timeoutTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.#reset());
  }

  get threshold(): number {
    return this.#threshold;
  }
  set threshold(ms: number) {
    if (!isValidDelay(ms)) return;
    this.#threshold = ms;
    if (this.#thresholdTimer !== undefined) this.#startThreshold();
  }

  get timeout(): number {
    return this.#timeout;
  }
  set timeout(ms: number) {
    if (!isValidDelay(ms)) return;
    this.#timeout = ms;
    if (this.#timeoutTimer !== undefined) this.#startTimeout();
  }

  /** Returns an idempotent release function, ignored once a timeout has hidden the spinner. */
  show(): () => void {
    this.#count++;
    if (untracked(this.#visible)) this.#startTimeout();
    else if (this.#thresholdTimer === undefined) this.#startThreshold();

    const epoch = this.#epoch;
    let released = false;
    return () => {
      if (released || epoch !== this.#epoch) return;
      released = true;
      this.hide();
    };
  }

  /** Prefer the release function: a late `hide()` after a timeout releases a newer `show()`. */
  hide(): void {
    if (this.#count > 0 && --this.#count === 0) this.#reset();
  }

  #startThreshold(): void {
    clearTimeout(this.#thresholdTimer);
    this.#thresholdTimer = setTimeout(() => {
      this.#thresholdTimer = undefined;
      this.#visible.set(true);
      this.#startTimeout();
    }, this.#threshold);
  }

  #startTimeout(): void {
    clearTimeout(this.#timeoutTimer);
    this.#timeoutTimer = setTimeout(() => this.#reset(), this.#timeout);
  }

  #reset(): void {
    clearTimeout(this.#thresholdTimer);
    clearTimeout(this.#timeoutTimer);
    this.#thresholdTimer = this.#timeoutTimer = undefined;
    this.#count = 0;
    this.#epoch++;
    this.#visible.set(false);
  }
}

function isValidDelay(ms: number): boolean {
  return Number.isFinite(ms) && ms >= 0;
}

import { computed, Injectable, signal } from '@angular/core';

/**
 * Tracks the number of in-flight HTTP requests so the layout can show a global
 * progress bar. Counts requests rather than using a boolean so concurrent calls
 * don't prematurely hide the indicator.
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly active = signal(0);
  readonly loading = computed(() => this.active() > 0);

  start(): void {
    this.active.update((count) => count + 1);
  }

  stop(): void {
    this.active.update((count) => Math.max(0, count - 1));
  }
}

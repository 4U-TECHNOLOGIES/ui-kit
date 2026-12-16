import { Component, DestroyRef, booleanAttribute, computed, inject, input, output, signal } from '@angular/core';

/**
 * Compte à rebours jusqu'à une date (échéance, expiration, renvoi de code).
 * Variante « blocs » (jours / heures / minutes / secondes) ou `compact` (« 04:59 »).
 * Passe en ton d'alerte sous `warnBelow` secondes et émet `finished` à zéro.
 *
 * ```html
 * <app-countdown [to]="echeance" (finished)="expire()" />
 * <app-countdown [to]="resendAt" compact />
 * ```
 */
@Component({
  selector: 'app-countdown',
  standalone: true,
  template: `
    @if (compact()) {
      <span class="cd-compact" [class.warn]="warn()" [class.done]="left() === 0">{{ clock() }}</span>
    } @else {
      <div class="cd" [class.warn]="warn()" role="timer" [attr.aria-label]="aria()">
        @for (p of parts(); track p.l) { <div class="cd-b"><strong>{{ p.v }}</strong><span>{{ p.l }}</span></div> }
      </div>
    }`,
  styles: [`
    :host { display: inline-block; font-variant-numeric: tabular-nums; }
    .cd { display: flex; gap: var(--space-2); }
    .cd-b { min-width: 64px; padding: var(--space-2) var(--space-3); border-radius: var(--radius-md); background: var(--hover-bg); text-align: center;
      strong { display: block; font-size: 24px; font-weight: 700; color: var(--text-primary); } span { font-size: 11px; color: var(--text-muted); } }
    .warn .cd-b { background: var(--error-color-light); strong { color: var(--error-color); } }
    .cd-compact { font-weight: 600; color: var(--text-primary); &.warn { color: var(--error-color); } &.done { color: var(--text-muted); } }
  `],
})
export class CountdownComponent {
  to = input.required<Date | number | string>();
  compact = input(false, { transform: booleanAttribute });
  /** Seuil (secondes) sous lequel le compteur passe en ton d'alerte. */
  warnBelow = input(60);
  finished = output<void>();
  private now = signal(Date.now());
  private fired = false;

  constructor() {
    const id = setInterval(() => {
      this.now.set(Date.now());
      if (this.left() === 0 && !this.fired) { this.fired = true; this.finished.emit(); }
      if (this.left() > 0) this.fired = false;
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }

  readonly left = computed(() => Math.max(0, Math.floor((new Date(this.to()).getTime() - this.now()) / 1000)));
  readonly warn = computed(() => this.left() > 0 && this.left() < this.warnBelow());
  private pad = (n: number) => String(n).padStart(2, '0');
  readonly parts = computed(() => {
    const s = this.left(), d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    return [...(d ? [{ v: String(d), l: d > 1 ? 'jours' : 'jour' }] : []), { v: this.pad(h), l: 'heures' }, { v: this.pad(m), l: 'min' }, { v: this.pad(s % 60), l: 'sec' }];
  });
  readonly clock = computed(() => {
    const s = this.left(), h = Math.floor(s / 3600);
    return (h ? `${h}:` : '') + `${this.pad(Math.floor((s % 3600) / 60))}:${this.pad(s % 60)}`;
  });
  readonly aria = computed(() => this.parts().map((p) => `${p.v} ${p.l}`).join(', '));
}

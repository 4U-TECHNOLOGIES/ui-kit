import { Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

export interface FunnelStep { label: string; value: number }

/**
 * Entonnoir de conversion : barres centrées (largeur en racine carrée pour garder les petites étapes lisibles),
 * valeur, taux de passage depuis l'étape précédente et conversion globale.
 *
 * ```html
 * <app-funnel [steps]="[{ label: 'Visiteurs', value: 48200 }, { label: 'Contrats', value: 412 }]" />
 * ```
 */
@Component({
  selector: 'app-funnel',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    @for (f of steps(); track f.label; let i = $index) {
      <div class="f-row">
        <span class="f-lbl">{{ f.label }}</span>
        <div class="f-track"><div class="f-bar" [style.width.%]="width(f.value)" [style.opacity]="1 - i * 0.14"></div></div>
        <span class="f-val">{{ f.value | number }}</span>
        <span class="f-rate">@if (i) { {{ pct(f.value, steps()[i - 1].value) | number: '1.0-0' }} % } @else { — }</span>
      </div>
    }
    @if (steps().length > 1) { <p class="f-foot">Conversion globale : <strong>{{ total() | number: '1.2-2' }} %</strong></p> }`,
  styles: [`
    :host { display: flex; flex-direction: column; gap: var(--space-3); font-variant-numeric: tabular-nums; }
    .f-row { display: grid; grid-template-columns: 150px minmax(0, 1fr) 70px 52px; align-items: center; gap: var(--space-3); font-size: 13px;
      @media (max-width: 599px) { grid-template-columns: 110px minmax(0, 1fr) 60px; .f-rate { display: none; } } }
    .f-lbl { color: var(--text-secondary); } .f-track { height: 28px; display: flex; justify-content: center; }
    .f-bar { height: 100%; border-radius: var(--radius-xs, 4px); background: var(--primary-color); transition: width .6s ease; }
    .f-val { text-align: right; font-weight: 600; } .f-rate { text-align: right; font-size: 12px; color: var(--text-muted); }
    .f-foot { margin: 0; font-size: 13px; color: var(--text-secondary); strong { color: var(--text-primary); } }
  `],
})
export class FunnelComponent {
  steps = input.required<FunnelStep[]>();
  private top = computed(() => Math.max(1, this.steps()[0]?.value ?? 1));
  width(v: number): number { return Math.sqrt(v / this.top()) * 100; }
  pct(a: number, b: number): number { return b ? (a / b) * 100 : 0; }
  readonly total = computed(() => { const s = this.steps(); return s.length ? this.pct(s[s.length - 1].value, s[0].value) : 0; });
}

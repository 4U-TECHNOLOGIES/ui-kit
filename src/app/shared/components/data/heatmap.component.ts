import { Component, computed, input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

/**
 * Carte de chaleur lignes × colonnes (ex. jours × heures) : intensité de la couleur primaire proportionnelle à la valeur,
 * info-bulle par case et échelle « Moins → Plus ».
 *
 * ```html
 * <app-heatmap [rows]="['Lun', 'Mar']" [cols]="['8 h', '9 h']" [values]="[[3, 8], [5, 1]]" unit="commandes" />
 * ```
 */
@Component({
  selector: 'app-heatmap',
  standalone: true,
  imports: [MatTooltipModule],
  template: `
    <div class="hm" role="table" [style.grid-template-columns]="'auto repeat(' + cols().length + ', minmax(0, 1fr))'">
      <span></span>@for (c of cols(); track $index) { <span class="hx">{{ c }}</span> }
      @for (row of values(); track $index; let r = $index) {
        <span class="hy">{{ rows()[r] }}</span>
        @for (v of row; track $index; let c = $index) { <i [style.background]="color(v)" [matTooltip]="rows()[r] + ' · ' + cols()[c] + ' : ' + v + ' ' + unit()"></i> }
      }
    </div>
    <div class="scale"><span>Moins</span>@for (s of [0.1, 0.3, 0.5, 0.7, 0.9]; track s) { <i [style.background]="color(s * max())"></i> }<span>Plus</span></div>`,
  styles: [`
    :host { display: block; }
    .hm { display: grid; gap: 3px; align-items: center; font-size: 11px; color: var(--text-muted);
      .hx { text-align: center; white-space: nowrap; overflow: hidden; } .hy { padding-right: var(--space-2); }
      i { height: 26px; border-radius: 3px; } }
    .scale { display: flex; justify-content: flex-end; align-items: center; gap: 3px; margin-top: var(--space-3); font-size: 11px; color: var(--text-muted);
      i { width: 12px; height: 12px; border-radius: 2px; } span:first-child { margin-right: 3px; } span:last-child { margin-left: 3px; } }
  `],
})
export class HeatmapComponent {
  rows = input.required<string[]>();
  cols = input.required<string[]>();
  values = input.required<number[][]>();
  unit = input('');
  readonly max = computed(() => Math.max(1, ...this.values().flat()));
  color(v: number): string { return `color-mix(in srgb, var(--primary-color) ${Math.round(6 + 94 * (v / this.max()))}%, transparent)`; }
}

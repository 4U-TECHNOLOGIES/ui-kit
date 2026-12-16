import { Component, computed, input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface ActivityDay { date: Date; value: number }

const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
const DAYS = ['Lun', '', 'Mer', '', 'Ven', '', 'Dim'];

/**
 * Calendrier d'activité (semaines × jours, façon « contributions ») : 5 niveaux d'intensité,
 * mois en en-tête, info-bulle par jour. Défile horizontalement sur petit écran.
 *
 * ```html
 * <app-activity-calendar [days]="interventions" unit="intervention(s)" />
 * ```
 */
@Component({
  selector: 'app-activity-calendar',
  standalone: true,
  imports: [MatTooltipModule],
  template: `
    <div class="cal-scroll">
      <div class="cal">
        <div class="cal-m">@for (m of months(); track $index) { <span [style.grid-column]="m.col + 2">{{ m.label }}</span> }</div>
        <div class="cal-g">
          <div class="cal-d">@for (d of days; track $index) { <span>{{ d }}</span> }</div>
          @for (w of weeks(); track $index) {
            <div class="cal-w">@for (c of w; track $index) { <i [class]="'lv' + level(c.value)" [matTooltip]="c.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) + ' : ' + c.value + ' ' + unit()"></i> }</div>
          }
        </div>
      </div>
    </div>
    <div class="scale"><span>Moins</span>@for (l of [0, 1, 2, 3, 4]; track l) { <i [class]="'lv' + l"></i> }<span>Plus</span></div>`,
  styles: [`
    :host { display: block; }
    .cal-scroll { overflow-x: auto; } .cal { display: inline-block; font-size: 11px; color: var(--text-muted); }
    .cal-m { display: grid; grid-template-columns: 32px repeat(53, 16px); height: 16px; span { white-space: nowrap; grid-row: 1; } }
    .cal-g { display: flex; gap: 3px; } .cal-d { width: 29px; display: grid; grid-template-rows: repeat(7, 13px); gap: 3px; font-size: 10px; line-height: 13px; }
    .cal-w { display: grid; grid-template-rows: repeat(7, 13px); gap: 3px; }
    i { display: block; width: 13px; height: 13px; border-radius: 2px; }
    .lv0 { background: var(--hover-bg); } .lv1 { background: color-mix(in srgb, var(--primary-color) 25%, transparent); }
    .lv2 { background: color-mix(in srgb, var(--primary-color) 50%, transparent); } .lv3 { background: color-mix(in srgb, var(--primary-color) 75%, transparent); }
    .lv4 { background: var(--primary-color); }
    .scale { display: flex; justify-content: flex-end; align-items: center; gap: 3px; margin-top: var(--space-3); font-size: 11px; color: var(--text-muted);
      i { width: 12px; height: 12px; } span:first-child { margin-right: 3px; } span:last-child { margin-left: 3px; } }
  `],
})
export class ActivityCalendarComponent {
  /** Jours consécutifs, le premier étant un lundi. */
  days_ = input.required<ActivityDay[]>({ alias: 'days' });
  unit = input('');
  readonly days = DAYS;
  private max = computed(() => Math.max(1, ...this.days_().map((d) => d.value)));
  readonly weeks = computed(() => { const d = this.days_(), w: ActivityDay[][] = []; for (let i = 0; i < d.length; i += 7) w.push(d.slice(i, i + 7)); return w; });
  readonly months = computed(() => {
    const out: { label: string; col: number }[] = [];
    this.weeks().forEach((w, i) => { const m = w[0].date.getMonth(); if (!out.length || out[out.length - 1].label !== MONTHS[m]) out.push({ label: MONTHS[m], col: i }); });
    return out;
  });
  level(v: number): number { return v <= 0 ? 0 : Math.min(4, Math.ceil((v / this.max()) * 4)); }
}

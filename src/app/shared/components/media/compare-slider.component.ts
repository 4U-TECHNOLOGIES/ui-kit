import { Component, input, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

/**
 * Comparateur avant / après : deux images superposées, poignée glissable (souris, doigt, flèches du clavier).
 *
 * ```html
 * <app-compare-slider before="/avant.jpg" after="/apres.jpg" beforeLabel="Avant" afterLabel="Après" />
 * ```
 */
@Component({
  selector: 'app-compare-slider',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="cmp" [style.aspect-ratio]="ratio()">
      <img [src]="after()" [alt]="afterLabel()" draggable="false" />
      <div class="cmp-before" [style.clip-path]="'inset(0 ' + (100 - pos()) + '% 0 0)'"><img [src]="before()" [alt]="beforeLabel()" draggable="false" /></div>
      <span class="cmp-tag l">{{ beforeLabel() }}</span><span class="cmp-tag r">{{ afterLabel() }}</span>
      <div class="cmp-line" [style.left.%]="pos()"><span class="cmp-knob"><mat-icon>unfold_more</mat-icon></span></div>
      <input type="range" min="0" max="100" step="0.5" [value]="pos()" (input)="pos.set(+$any($event.target).value)" aria-label="Position du comparateur" />
    </div>`,
  styles: [`
    :host { display: block; }
    .cmp { position: relative; overflow: hidden; border-radius: var(--radius-md); user-select: none; background: var(--hover-bg);
      img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; } }
    .cmp-before { position: absolute; inset: 0; }
    .cmp-line { position: absolute; top: 0; bottom: 0; width: 2px; margin-left: -1px; background: #fff; pointer-events: none; box-shadow: 0 0 6px rgba(0,0,0,.3); }
    .cmp-knob { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(90deg); width: 36px; height: 36px; border-radius: 50%; background: #fff; color: #333;
      display: grid; place-items: center; box-shadow: 0 2px 8px rgba(0,0,0,.25); }
    .cmp-tag { position: absolute; top: var(--space-2); padding: 2px var(--space-2); border-radius: var(--radius-md); background: rgba(0,0,0,.55); color: #fff; font-size: 12px; font-weight: 600;
      &.l { left: var(--space-2); } &.r { right: var(--space-2); } }
    input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: ew-resize; }
    input:focus-visible ~ .cmp-line, .cmp:focus-within .cmp-knob { outline: 2px solid var(--primary-color); }
  `],
})
export class CompareSliderComponent {
  before = input.required<string>();
  after = input.required<string>();
  beforeLabel = input('Avant');
  afterLabel = input('Après');
  ratio = input('16 / 9');
  pos = signal(50);
}

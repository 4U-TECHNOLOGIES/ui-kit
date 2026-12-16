import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input, output } from '@angular/core';

/**
 * Chargement progressif : à poser sur une sentinelle placée en fin de liste ; émet `reached`
 * quand elle devient visible (IntersectionObserver), sauf pendant un chargement ou en fin de données.
 *
 * ```html
 * @for (it of items(); track it.id) { … }
 * <div appInfiniteScroll [disabled]="loading() || done()" (reached)="loadMore()"></div>
 * ```
 */
@Directive({ selector: '[appInfiniteScroll]', standalone: true })
export class InfiniteScrollDirective implements OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef);
  disabled = input(false);
  /** Marge d'anticipation (px) avant que la sentinelle n'entre à l'écran. */
  margin = input(200);
  reached = output<void>();
  private io?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      this.io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting) && !this.disabled()) this.reached.emit(); },
        { rootMargin: `${this.margin()}px` });
      this.io.observe(this.el.nativeElement);
    });
  }
  ngOnDestroy(): void { this.io?.disconnect(); }
}

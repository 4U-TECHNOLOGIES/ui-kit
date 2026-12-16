import { Component, computed, output, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

interface EmojiGroup { id: string; icon: string; label: string; items: [string, string][] }

/** Jeu d'emojis courants, avec mots-clés français pour la recherche. */
export const EMOJI_GROUPS: EmojiGroup[] = [
  { id: 'smileys', icon: 'sentiment_satisfied', label: 'Smileys', items: [['😀', 'sourire'], ['😄', 'rire'], ['😂', 'larmes rire'], ['🙂', 'content'], ['😉', 'clin oeil'], ['😍', 'amour coeur'], ['🤔', 'réfléchir'], ['😎', 'cool lunettes'], ['😅', 'gêne sueur'], ['😢', 'triste'], ['😡', 'colère'], ['😴', 'dormir'], ['🤯', 'choc'], ['🥳', 'fête'], ['😇', 'ange'], ['🙏', 'merci prière']] },
  { id: 'gestes', icon: 'back_hand', label: 'Gestes', items: [['👍', 'pouce ok oui'], ['👎', 'non'], ['👏', 'bravo applaudir'], ['🙌', 'hourra'], ['👋', 'salut bonjour'], ['🤝', 'accord poignée'], ['💪', 'force'], ['✌️', 'paix victoire'], ['👌', 'parfait'], ['🤞', 'chance'], ['👀', 'regarder yeux'], ['🫡', 'salut respect']] },
  { id: 'objets', icon: 'work', label: 'Travail', items: [['📦', 'colis livraison'], ['🚚', 'camion transport'], ['📄', 'document'], ['📎', 'pièce jointe'], ['📅', 'calendrier date'], ['⏰', 'heure réveil'], ['💰', 'argent paiement'], ['📈', 'hausse graphique'], ['📉', 'baisse'], ['✅', 'valide ok'], ['❌', 'erreur non'], ['⚠️', 'attention alerte'], ['🔥', 'urgent feu'], ['💡', 'idée'], ['🎯', 'objectif cible'], ['🚀', 'lancement fusée']] },
  { id: 'symboles', icon: 'favorite', label: 'Symboles', items: [['❤️', 'coeur amour'], ['⭐', 'étoile'], ['✨', 'brillant'], ['🎉', 'fête bravo'], ['💯', 'cent parfait'], ['➕', 'plus'], ['❓', 'question'], ['❗', 'important'], ['🔔', 'notification cloche'], ['🔒', 'verrou sécurité'], ['🌍', 'monde'], ['☕', 'café pause']] },
];

/**
 * Sélecteur d'emoji : onglets par catégorie, recherche par mot-clé, emojis récents mémorisés.
 *
 * ```html
 * <app-emoji-picker (picked)="insert($event)" />
 * ```
 */
@Component({
  selector: 'app-emoji-picker',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="ep" role="dialog" aria-label="Choisir un emoji">
      <label class="ep-search"><mat-icon>search</mat-icon><input placeholder="Rechercher un emoji" [value]="q()" (input)="q.set($any($event.target).value)" /></label>
      @if (!q()) {
        <div class="ep-tabs" role="tablist">
          @if (recent().length) { <button type="button" role="tab" [class.on]="tab() === 'recent'" (click)="tab.set('recent')" title="Récents"><mat-icon>schedule</mat-icon></button> }
          @for (g of groups; track g.id) { <button type="button" role="tab" [class.on]="tab() === g.id" (click)="tab.set(g.id)" [title]="g.label"><mat-icon>{{ g.icon }}</mat-icon></button> }
        </div>
      }
      <div class="ep-title">{{ title() }}</div>
      <div class="ep-grid">
        @for (e of list(); track e) { <button type="button" class="ep-e" (click)="pick(e)" [attr.aria-label]="e">{{ e }}</button> }
        @empty { <p class="ep-empty">Aucun emoji</p> }
      </div>
    </div>`,
  styles: [`
    .ep { width: 296px; padding: var(--space-2); background: var(--card-bg); border-radius: var(--radius-md); }
    .ep-search { display: flex; align-items: center; gap: var(--space-2); padding: 0 var(--space-2); height: 34px; border-radius: var(--radius-md); background: var(--hover-bg);
      mat-icon { font-size: 18px; width: 18px; height: 18px; color: var(--text-muted); } input { flex: 1; border: 0; outline: 0; background: transparent; font: inherit; color: var(--text-primary); } }
    .ep-tabs { display: flex; gap: 2px; margin-top: var(--space-2); button { flex: 1; height: 30px; border: 0; border-radius: var(--radius-md); background: transparent; color: var(--text-muted); cursor: pointer;
      mat-icon { font-size: 18px; width: 18px; height: 18px; } &.on { background: var(--primary-color-light); color: var(--primary-color); } } }
    .ep-title { margin: var(--space-2) var(--space-1) var(--space-1); font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .04em; color: var(--text-muted); }
    .ep-grid { display: grid; grid-template-columns: repeat(8, 1fr); max-height: 200px; overflow: auto; }
    .ep-e { height: 34px; border: 0; background: transparent; border-radius: var(--radius-md); font-size: 20px; cursor: pointer; &:hover { background: var(--hover-bg); } }
    .ep-empty { grid-column: 1 / -1; text-align: center; color: var(--text-muted); font-size: 13px; }
  `],
})
export class EmojiPickerComponent {
  readonly groups = EMOJI_GROUPS;
  picked = output<string>();
  q = signal('');
  recent = signal<string[]>(JSON.parse(globalThis.localStorage?.getItem('kit-emoji-recent') ?? '[]'));
  tab = signal<string>(this.recent().length ? 'recent' : 'smileys');
  readonly list = computed(() => {
    const q = this.q().trim().toLowerCase();
    if (q) return EMOJI_GROUPS.flatMap((g) => g.items).filter(([, k]) => k.includes(q)).map(([e]) => e);
    if (this.tab() === 'recent') return this.recent();
    return EMOJI_GROUPS.find((g) => g.id === this.tab())?.items.map(([e]) => e) ?? [];
  });
  readonly title = computed(() => (this.q() ? 'Résultats' : this.tab() === 'recent' ? 'Récents' : EMOJI_GROUPS.find((g) => g.id === this.tab())?.label));
  pick(e: string): void {
    this.recent.update((r) => [e, ...r.filter((x) => x !== e)].slice(0, 16));
    globalThis.localStorage?.setItem('kit-emoji-recent', JSON.stringify(this.recent()));
    this.picked.emit(e);
  }
}

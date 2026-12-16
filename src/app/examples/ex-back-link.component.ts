import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MaterialModule } from '../shared/material.module';

/**
 * Retour vers /showcases pour les écrans d'exemple sans barre d'outils (authentification,
 * assistants plein écran) : pastille flottante en bas à gauche.
 */
@Component({
  selector: 'ex-back-link',
  standalone: true,
  imports: [RouterLink, MaterialModule],
  template: `<a class="ex-back" routerLink="/showcases" aria-label="Retour aux showcases"><mat-icon>arrow_back</mat-icon><span>Showcases</span></a>`,
  styles: [`
    .ex-back { position: fixed; left: 16px; bottom: 16px; z-index: 1000; display: inline-flex; align-items: center; gap: 6px; height: 40px; padding: 0 16px 0 12px;
      border-radius: 999px; background: var(--card-bg); color: var(--text-primary); text-decoration: none; font-size: 13px; font-weight: 600;
      box-shadow: 0 0 0 1px var(--border-color), var(--elevation-2); transition: box-shadow .2s, color .2s;
      mat-icon { font-size: 18px; width: 18px; height: 18px; }
      &:hover { color: var(--primary-color); box-shadow: 0 0 0 1px var(--primary-color), var(--elevation-3); } }
  `],
})
export class ExBackLinkComponent {}

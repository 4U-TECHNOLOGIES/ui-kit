import { Component } from '@angular/core';
import { MaterialModule } from '../../shared/material.module';
import { DOC_COMPONENTS } from '../shared/doc.components';
import { SHOWCASES, SHOWCASE_GROUPS } from './showcases.data';

/**
 * /showcases — tous les écrans d'exemple du kit, rangés par section (applications, harnais,
 * authentification, formulaires, contenu). Une carte ouvre l'écran dans un nouvel onglet.
 */
@Component({
  selector: 'app-showcases-gallery',
  standalone: true,
  imports: [MaterialModule, ...DOC_COMPONENTS],
  templateUrl: './showcases-gallery.component.html',
  styleUrls: ['./showcases-gallery.component.scss'],
})
export class ShowcasesGalleryComponent {
  readonly groups = SHOWCASE_GROUPS.map((g) => ({ ...g, items: SHOWCASES.filter((s) => s.group === g.id) }));
  readonly total = SHOWCASES.length;
  readonly toc = this.groups.map((g) => ({ id: g.id, label: `${g.label} (${g.items.length})` }));
}

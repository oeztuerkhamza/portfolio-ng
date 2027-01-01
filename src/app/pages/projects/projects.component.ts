import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PROJECTS, Project } from '../../core/data/project.data';
import { SeoService } from '../../core/seo/seo.service';
import { breadcrumbSchema, itemListSchema } from '../../core/seo/structured-data';
import { I18nService } from '../../core/i18n/i18n.service';
import { LocalizePipe } from '../../core/i18n/localize.pipe';
import { IconComponent } from '../../shared/icon/icon.component';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [RouterLink, LocalizePipe, IconComponent],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
})
export class ProjectsComponent implements OnInit {
  private readonly seo = inject(SeoService);
  readonly i18n = inject(I18nService);
  projects: Project[] = PROJECTS;

  ngOnInit(): void {
    this.seo.update({
      title: this.i18n.t('seo.projects.title'),
      description: this.i18n.t('seo.projects.desc'),
      path: '/projects',
      keywords: [
        'Referenzen Digitalagentur Freiburg',
        'Website Referenzen Freiburg',
        'Webdesign Beispiele Südbaden',
        'Kundenprojekte Breisgau Digital',
      ],
    });
    this.seo.setJsonLd(
      'breadcrumb',
      breadcrumbSchema([
        { name: 'Start', path: '/' },
        { name: 'Referenzen', path: '/projects' },
      ], this.i18n.lang()),
    );
    const lang = this.i18n.lang();
    this.seo.setJsonLd('list', itemListSchema(this.i18n.t('nav.references'), PROJECTS.map((p) => ({ name: p.title, path: `/${lang}/projects/${p.slug}` }))));
  }
}

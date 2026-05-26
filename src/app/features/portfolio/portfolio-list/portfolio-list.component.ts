import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicApiService, PublicProject } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { RevealDirective } from '../../../shared/animations/scroll-reveal.directive';

@Component({
  selector: 'app-portfolio-list',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective],
  templateUrl: './portfolio-list.component.html',
  styleUrl: './portfolio-list.component.css',
})
export class PortfolioListComponent implements OnInit {
  private api = inject(PublicApiService);
  private seo = inject(SeoService);

  projects     = signal<PublicProject[]>([]);
  sectors      = signal<string[]>([]);
  loading      = signal(true);
  loadingMore  = signal(false);
  activeFilter = signal('');
  currentPage  = 1;
  hasMore      = signal(false);

  filtered = () => {
    const f = this.activeFilter();
    return f ? this.projects().filter(p => p.sector === f) : this.projects();
  };

  gradients = [
    'from-nuit to-slate-700',
    'from-amber/60 to-nuit',
    'from-flamme/50 to-nuit',
    'from-slate-700 to-nuit',
  ];

  ngOnInit() {
    this.seo.setPage({
      title: 'Réalisations',
      description: 'Découvrez les projets réalisés par MICA Consult & Services - accompagnement d\'entreprises africaines dans leur transformation.',
    });
    this.loadProjects();
    this.api.getSectors().subscribe(s => this.sectors.set(s));
  }

  loadProjects(page = 1) {
    this.api.getProjects({ page, limit: 9, sector: this.activeFilter() || undefined }).subscribe({
      next: r => {
        if (page === 1) this.projects.set(r.data);
        else this.projects.update(p => [...p, ...r.data]);
        this.hasMore.set(page < r.pages);
        this.currentPage = page;
        this.loading.set(false);
        this.loadingMore.set(false);
      },
      error: () => { this.loading.set(false); this.loadingMore.set(false); },
    });
  }

  setFilter(f: string) {
    this.activeFilter.set(f);
    this.loading.set(true);
    this.loadProjects(1);
  }

  loadMore() {
    this.loadingMore.set(true);
    this.loadProjects(this.currentPage + 1);
  }
}
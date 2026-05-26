import { Component, inject, signal, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicApiService, PublicProject } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { RevealDirective } from '../../../shared/animations/scroll-reveal.directive';

@Component({
  selector: 'app-portfolio-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective],
  templateUrl: './portfolio-detail.component.html',
  styleUrl: './portfolio-detail.component.css',
})
export class PortfolioDetailComponent implements OnInit {
  @Input() slug!: string;
  private api = inject(PublicApiService);
  private seo = inject(SeoService);

  project    = signal<PublicProject | null>(null);
  loading    = signal(true);
  lightboxImg = signal<string | null>(null);

  ngOnInit() {
    this.api.getProjectBySlug(this.slug).subscribe({
      next: p => {
        this.project.set(p);
        this.loading.set(false);
        this.seo.setPage({ title: p.title, description: p.description?.slice(0, 160), image: p.coverImage });
      },
      error: () => this.loading.set(false),
    });
  }
}
import { Component, inject, signal, OnInit, OnDestroy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PublicApiService, PublicService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { RevealDirective } from '../../../shared/animations/scroll-reveal.directive';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'app-service-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective],
  templateUrl: './service-detail.component.html',
  styleUrl: './service-detail.component.css',
})
export class ServiceDetailComponent implements OnInit, OnDestroy {
  @Input() slug!: string;
  private api = inject(PublicApiService);
  private seo = inject(SeoService);
  private route = inject(ActivatedRoute);
  private destroy$ = new Subject<void>();

  service         = signal<PublicService | null>(null);
  relatedServices = signal<PublicService[]>([]);
  loading         = signal(true);

  ngOnInit() {
    // Écouter les changements de paramètres d'URL
    this.route.paramMap.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      const newSlug = params.get('slug');
      if (newSlug) {
        this.slug = newSlug;
        this.loadService();
      }
    });
  }

  private loadService() {
    this.loading.set(true);
    this.api.getServiceBySlug(this.slug).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: s => {
        this.service.set(s);
        this.loading.set(false);
        this.seo.setPage({ title: s.title, description: s.shortDescription, image: s.coverImage });
        this.api.getServices().pipe(
          takeUntil(this.destroy$)
        ).subscribe(all => this.relatedServices.set(all.filter(x => x.id !== s.id).slice(0, 3)));
      },
      error: () => this.loading.set(false),
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
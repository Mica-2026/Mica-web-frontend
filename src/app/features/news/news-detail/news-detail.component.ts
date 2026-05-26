import { Component, inject, signal, OnInit, Input } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicApiService, PublicArticle } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { RevealDirective } from '../../../shared/animations/scroll-reveal.directive';

@Component({
  selector: 'app-news-detail',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, RevealDirective],
  templateUrl: './news-detail.component.html',
  styleUrl: './news-detail.component.css',
})
export class NewsDetailComponent implements OnInit {
  @Input() slug!: string;
  private api = inject(PublicApiService);
  private seo = inject(SeoService);

  article = signal<PublicArticle | null>(null);
  related = signal<PublicArticle[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.api.getArticleBySlug(this.slug).subscribe({
      next: a => {
        this.article.set(a);
        this.loading.set(false);
        this.seo.setPage({ title: a.title, description: a.excerpt, image: a.ogImage || a.coverImage, type: 'article' });
        this.api.getRelatedArticles(a.id).subscribe(r => this.related.set(r));
      },
      error: () => this.loading.set(false),
    });
  }

  shareUrl(network: string): string {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(this.article()?.title ?? '');
    switch (network) {
      case 'linkedin':  return `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
      case 'whatsapp':  return `https://wa.me/?text=${title}%20${url}`;
      case 'twitter':   return `https://twitter.com/intent/tweet?text=${title}&url=${url}`;
      case 'facebook':  return `https://www.facebook.com/sharer/sharer.php?u=${url}`;
      default: return '#';
    }
  }
}
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PublicApiService, PublicArticle } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { RevealDirective } from '../../../shared/animations/scroll-reveal.directive';

@Component({
  selector: 'app-news-list',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, FormsModule, RevealDirective],
  templateUrl: './news-list.component.html',
  styleUrl: './news-list.component.css',
})
export class NewsListComponent implements OnInit {
  private api    = inject(PublicApiService);
  private seo    = inject(SeoService);
  private router = inject(Router);
  private route  = inject(ActivatedRoute);

  articles        = signal<PublicArticle[]>([]);
  categories      = signal<any[]>([]);
  loading         = signal(true);
  currentPage     = signal(1);
  totalPages      = signal(1);
  activeCategory  = signal('');
  searchQuery     = '';
  searchTimer: any;
  limit           = 9;

  ngOnInit() {
    this.seo.setPage({ title: 'Actualités', description: 'Suivez l\'actualité de MICA Consult & Services - articles, analyses et retours d\'expérience sur le développement africain.' });
    this.api.getCategories().subscribe(c => this.categories.set(c));
    this.loadArticles(1);
  }

  loadArticles(page: number) {
    this.loading.set(true);
    this.currentPage.set(page);
    this.api.getArticles({ page, limit: this.limit, search: this.searchQuery || undefined, categoryId: this.activeCategory() || undefined }).subscribe({
      next: r => { this.articles.set(r.data); this.totalPages.set(r.pages); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  setCategory(id: string) { this.activeCategory.set(id); this.loadArticles(1); }
  onSearch() { clearTimeout(this.searchTimer); this.searchTimer = setTimeout(() => this.loadArticles(1), 400); }
  goToPage(p: number) { if (p < 1 || p > this.totalPages()) return; this.loadArticles(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  resetFilters() { this.activeCategory.set(''); this.searchQuery = ''; this.loadArticles(1); }

  pageNumbers(): (number | string)[] {
    const total = this.totalPages(); const cur = this.currentPage();
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const r: (number | string)[] = [1];
    if (cur > 3) r.push('...');
    for (let i = Math.max(2, cur - 1); i <= Math.min(total - 1, cur + 1); i++) r.push(i);
    if (cur < total - 2) r.push('...');
    r.push(total);
    return r;
  }
}
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { PublicApiService, PublicForumCategory, PublicForumTopic } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { AuthPublicService } from '../../../core/services/auth-public.service';
import { RevealDirective } from '../../../shared/animations/scroll-reveal.directive';

@Component({
  selector: 'app-forum-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './forum-home.component.html',
  styleUrl: './forum-home.component.css',
})
export class ForumHomeComponent implements OnInit {
  private api  = inject(PublicApiService);
  private seo  = inject(SeoService);
  auth         = inject(AuthPublicService);
  router       = inject(Router);
  private route = inject(ActivatedRoute);

  categories   = signal<PublicForumCategory[]>([]);
  topics       = signal<PublicForumTopic[]>([]);
  loading      = signal(true);
  activeCategory = signal<PublicForumCategory | null>(null);
  currentPage  = signal(1);
  totalTopics  = signal(0);
  totalPages   = signal(1);
  searchQuery  = '';
  searchTimer: any;

  forumStats = [
    { icon: 'forum',         value: '-', label: 'sujets' },
    { icon: 'chat_bubble',   value: '-', label: 'réponses' },
    { icon: 'people',        value: '-', label: 'membres' },
  ];

  ngOnInit() {
    this.seo.setPage({ title: 'Forum', description: 'Rejoignez le forum MICA - échangez avec des professionnels africains, posez vos questions et partagez vos expériences.' });
    this.api.getForumCategories().subscribe(c => this.categories.set(c));
    this.loadTopics(1);
  }

  loadTopics(page: number) {
    this.loading.set(true);
    this.currentPage.set(page);
    this.api.getTopics({
      page, limit: 15,
      categoryId: this.activeCategory()?.id,
      search: this.searchQuery || undefined,
    }).subscribe({
      next: r => {
        this.topics.set(r.data);
        this.totalTopics.set(r.total);
        this.totalPages.set(r.pages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  setCategory(cat: PublicForumCategory | null) {
    this.activeCategory.set(cat);
    this.loadTopics(1);
  }

  onSearch() { clearTimeout(this.searchTimer); this.searchTimer = setTimeout(() => this.loadTopics(1), 400); }
  goToPage(p: number) { this.loadTopics(p); window.scrollTo({ top: 0, behavior: 'smooth' }); }
}
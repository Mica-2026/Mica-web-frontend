import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { PublicApiService, PublicArticle, PublicProject, PublicService, PublicForumTopic, PublicSettings } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { RevealDirective } from '../../shared/animations/scroll-reveal.directive';
import { CountUpDirective } from '../../shared/animations/countup.directive';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, RevealDirective],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit {
  private api  = inject(PublicApiService);
  private seo  = inject(SeoService);
  private http = inject(HttpClient);

  settings       = signal<PublicSettings | null>(null);

  services       = signal<PublicService[]>([]);
  projects       = signal<PublicProject[]>([]);
  articles       = signal<PublicArticle[]>([]);
  recentTopics   = signal<PublicForumTopic[]>([]);

  // Services chargés depuis le backend
  enterpriseServices = signal<PublicService[]>([]);
  imfServices        = signal<PublicService[]>([]);

  servicesLoading     = signal(true);
  projectsLoading     = signal(true);
  articlesLoading     = signal(true);
  recentTopicsLoading = signal(true);

  imfCount = signal(0);

  scanBenefits = [
    { icon: 'quiz',           label: '34 questions couvrant 9 domaines réglementaires' },
    { icon: 'timer',          label: 'Résultats en 15 minutes - aucune inscription requise' },
    { icon: 'picture_as_pdf', label: 'Rapport PDF personnalisé envoyé par email instantanément' },
    { icon: 'handshake',      label: 'Recommandations de missions MICA calibrées sur vos résultats' },
  ];

  scanPreviewDomains = [
    { label: 'Agrément',      pct: 67,  score: '4/6',  color: '#eab308' },
    { label: 'Gouvernance',   pct: 50,  score: '4/8',  color: '#f59e0b' },
    { label: 'KYC & LCB-FT', pct: 40,  score: '4/10', color: '#dc2626' },
    { label: 'Prudentiel',    pct: 100, score: '6/6',  color: '#16a34a' },
    { label: 'Contrôle int.', pct: 67,  score: '4/6',  color: '#eab308' },
    { label: 'Reporting',     pct: 83,  score: '5/6',  color: '#16a34a' },
  ];

  heroStats = [
    { value: 120, suffix: '+', label: 'Clients accompagnés' },
    { value: 8,   suffix: '',  label: 'Pays d\'intervention' },
    { value: 15,  suffix: '+', label: 'Années d\'expérience' },
    { value: 98,  suffix: '%', label: 'Satisfaction client' },
  ];

  keyStats = [
    { value: 120, suffix: '+', label: 'Projets réalisés',    icon: 'task_alt' },
    { value: 8,   suffix: '',  label: 'Pays couverts',       icon: 'public' },
    { value: 50,  suffix: '+', label: 'Experts mobilisés',   icon: 'group' },
    { value: 15,  suffix: '',  label: 'Années d\'expérience',icon: 'history_edu' },
  ];

  academyUrl = signal('https://academy.mica.tg');

  ngOnInit() {
    this.seo.setPage({
      title: 'Accueil',
      description: 'MICA Consult & Services accompagne les organisations africaines dans leur transformation, croissance et rayonnement.',
    });

    this.api.getScanCounter().subscribe({
      next: r => { this.imfCount.set(r.count); },
      error: () => this.servicesLoading.set(false),
    });

    this.api.getSettings().subscribe(s => {
      if (s?.academy_url) this.academyUrl.set(s.academy_url);
    });

    // Charger tous les services et les filtrer par type
    this.api.getServices().subscribe({
      next: (s: PublicService[]) => { 
        this.services.set(s.slice(0, 6));
        
        // Filtrer par type
        const enterprise = s.filter(srv => (srv as any).serviceType === 'entreprise');
        const imf = s.filter(srv => (srv as any).serviceType === 'microfinance');
        
        this.enterpriseServices.set(enterprise);
        this.imfServices.set(imf);
        this.servicesLoading.set(false);
      },
      error: () => this.servicesLoading.set(false),
    });

    this.api.getProjects({ limit: 3 }).subscribe({
      next: r => { this.projects.set(r.data ?? r); this.projectsLoading.set(false); },
      error: () => this.projectsLoading.set(false),
    });

    this.api.getArticles({ limit: 3 }).subscribe({
      next: r => { this.articles.set(r.data); this.articlesLoading.set(false); },
      error: () => this.articlesLoading.set(false),
    });

    this.api.getRecentTopics(3).subscribe({
      next: t => { this.recentTopics.set(t); this.recentTopicsLoading.set(false); },
      error: () => this.recentTopicsLoading.set(false),
    });
  }

  getWhatsappLink(): string {
    const number = this.settings()?.whatsapp_number || '';
    const clean = number.replace(/\D/g, '');
    return `https://wa.me/${clean}`;
  }
}
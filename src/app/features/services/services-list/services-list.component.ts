import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { PublicApiService, PublicService } from '../../../core/services/public-api.service';
import { SeoService } from '../../../core/services/seo.service';
import { RevealDirective } from '../../../shared/animations/scroll-reveal.directive';
import { environment } from '../../../../environments/environment';

type ServiceTab = 'entreprise' | 'microfinance' | 'general' | 'untyped';

interface TypeSummary {
  entreprise:   number;
  microfinance: number;
  general:      number;
  untyped:      number;
}

@Component({
  selector: 'app-services-list',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective],
  templateUrl: 'services-list.component.html',
  styleUrl: 'services-list.component.css',
})
export class ServicesListComponent implements OnInit {
  private api    = inject(PublicApiService);
  private http   = inject(HttpClient);
  private seo    = inject(SeoService);
  private route  = inject(ActivatedRoute);

  // État
  allServices    = signal<PublicService[]>([]);
  summary        = signal<TypeSummary | null>(null);
  loading        = signal(true);
  summaryLoading = signal(true);
  activeTab      = signal<ServiceTab>('entreprise');

  // Services filtrés selon l'onglet actif
  currentServices = computed<PublicService[]>(() => {
    const tab = this.activeTab();
    const all = this.allServices();
    if (tab === 'untyped') return all.filter(s => !(s as any).serviceType);
    return all.filter(s => (s as any).serviceType === tab);
  });

  // Tabs disponibles (seulement ceux qui ont au moins 1 service)
  availableTabs = computed(() => {
    const s = this.summary();
    if (!s) return [];
    const tabs = [
      { key: 'entreprise'   as ServiceTab, label: 'Entreprises',     icon: 'business_center',  count: s.entreprise,   show: s.entreprise > 0 },
      { key: 'microfinance' as ServiceTab, label: 'Microfinances',   icon: 'account_balance',  count: s.microfinance, show: s.microfinance > 0 },
      { key: 'general'      as ServiceTab, label: 'Général',         icon: 'public',            count: s.general,      show: s.general > 0 },
      { key: 'untyped'      as ServiceTab, label: 'Autres services', icon: 'category',          count: s.untyped,      show: s.untyped > 0 },
    ];
    return tabs.filter(t => t.show);
  });

  // Méta de l'onglet courant
  currentTabMeta = computed(() => {
    return this.tabsMeta[this.activeTab()] ?? null;
  });

  defaultIcon = computed(() => {
    const map: Record<string, string> = {
      entreprise:   'trending_up',
      microfinance: 'account_balance',
      general:      'public',
      untyped:      'business_center',
    };
    return map[this.activeTab()] ?? 'business_center';
  });

  tabsMeta: Record<ServiceTab, { title: string; description: string; icon: string; color: string; bg: string }> = {
    entreprise: {
      title:       'Services aux Entreprises (PME / PMI)',
      description: 'MICA Consult & Services propose une gamme de services à forte valeur ajoutée, conçus pour répondre aux enjeux stratégiques, financiers et opérationnels des entreprises. Chaque prestation est calibrée selon le secteur d\'activité, la taille et les objectifs de croissance du client.',
      icon:        'business_center',
      color:       '#1B263B',
      bg:          'rgba(27,38,59,0.06)',
    },
    microfinance: {
      title:       'Services aux Institutions de Microfinance (IMF)',
      description: 'Conformément aux dispositions de loi n° 2026-005 du 24 mars 2026 portant réglementation de la microfinance en République togolaise, MICA Finance intervient auprès des IMF de catégorie 1, 2 et 3 pour les accompagner dans le processus de mise en conformité avec les dispositions de la loi uniforme et les instructions.',
      icon:        'account_balance',
      color:       '#E68A00',
      bg:          'rgba(230,138,0,0.08)',
    },
    general: {
      title:       'Services généraux',
      description: 'Des services transversaux adaptés à diverses organisations, quelle que soit leur taille ou leur secteur.',
      icon:        'public',
      color:       '#16a34a',
      bg:          '#f0fdf4',
    },
    untyped: {
      title:       'Autres services',
      description: 'L\'ensemble de nos autres offres d\'accompagnement.',
      icon:        'category',
      color:       '#64748b',
      bg:          '#f8fafc',
    },
  };

  imfBadges = [
    'Catégorie 1', 'Catégorie 2', 'Catégorie 3',
    'Mutuelles d\'épargne', 'Sociétés anonymes de microfinance',
    'Structures associatives agréées',
  ];

  ngOnInit() {
    this.seo.setPage({
      title:       'Nos Services',
      description: 'Découvrez les services MICA Consult & Services pour les entreprises et institutions de microfinance',
    });

    // Charger le résumé pour savoir quels tabs afficher
    this.api.getServicesTypesSummary().subscribe({
      next: summary => {
        this.summary.set(summary);
        this.summaryLoading.set(false);

        // Écouter les changements de paramètres query
        this.route.queryParams.subscribe(params => {
          const typeParam = params['type'] as ServiceTab | null;
          let initialTab: ServiceTab = 'entreprise';

          // Vérifier que le tab demandé existe et a des services
          if (typeParam && ((typeParam === 'entreprise' && summary.entreprise > 0) ||
                            (typeParam === 'microfinance' && summary.microfinance > 0) ||
                            (typeParam === 'general' && summary.general > 0) ||
                            (typeParam === 'untyped' && summary.untyped > 0))) {
            initialTab = typeParam;
          } else {
            // Sinon, activer le premier tab disponible
            if (summary.entreprise > 0)   initialTab = 'entreprise';
            else if (summary.microfinance > 0) initialTab = 'microfinance';
            else if (summary.general > 0) initialTab = 'general';
            else if (summary.untyped > 0) initialTab = 'untyped';
          }

          this.activeTab.set(initialTab);
        });
      },
    });

    // Charger tous les services en une fois
    this.api.getServices().subscribe({
      next: services => {
        this.allServices.set(services);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  setTab(tab: ServiceTab) {
    this.activeTab.set(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PublicApiService } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { RevealDirective } from '../../shared/animations/scroll-reveal.directive';

@Component({
  selector: 'app-academy',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective],
  templateUrl: './academy.component.html',
  styleUrl: './academy.component.css',
})
export class AcademyComponent implements OnInit {
  private api = inject(PublicApiService);
  private seo = inject(SeoService);

  academyUrl = signal('https://academy.mica.tg');

  ngOnInit() {
    this.seo.setPage({ title: 'MICA Academy', description: 'MICA Academy - formations certifiantes pour les professionnels africains. Développez vos compétences à votre rythme.' });
    this.api.getSettings().subscribe(s => {
      if (s?.academy_url) this.academyUrl.set(s.academy_url);
    });
  }

  features = [
    { icon: 'play_circle', title: 'Formations', desc: 'Contenu de haute qualité accessible 24h/24.' },
    { icon: 'verified',    title: 'Certifications',   desc: 'Obtenez des certificats authentiques.' },
    { icon: 'group',       title: 'Communauté',       desc: 'Apprenez avec d\'autres professionnels africains.' },
    { icon: 'devices',     title: 'Multi-support',    desc: 'Accès sur mobile, tablette et ordinateur.' },
  ];

  whyUs = [
    { icon: 'public',       title: 'Ancrés en Afrique',       desc: 'Nos formations partent des réalités concrètes du marché africain.' },
    { icon: 'workspace_premium', title: 'Formateurs experts',  desc: 'Chaque formateur est un praticien reconnu dans son domaine.' },
    { icon: 'trending_up',  title: 'Résultats mesurables',    desc: 'Nos apprenants constatent des améliorations concrètes dans leur pratique.' },
  ];
}
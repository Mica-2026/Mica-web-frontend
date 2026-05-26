import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { SeoService } from '../../core/services/seo.service';
import { RevealDirective } from '../../shared/animations/scroll-reveal.directive';
import { environment } from '../../../environments/environment';

interface Testimonial {
  id: string; content: string;
  authorName: string; authorRole: string; authorCompany: string;
  authorAvatar: string; rating: number;
}

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
})
export class AboutComponent implements OnInit {
  private http = inject(HttpClient);
  private seo  = inject(SeoService);

  testimonials        = signal<Testimonial[]>([]);
  testimonialsLoading = signal(true);

  ngOnInit() {
    this.seo.setPage({
      title:       'À Propos - MICA Consult & Services',
      description: 'Découvrez la vision, la mission et la démarche de MICA Consult & Services - cabinet de conseil en stratégie et microfinance en Afrique de l\'Ouest.',
    });
    this.http.get<Testimonial[]>(`${environment.apiUrl}/testimonials`)
      .subscribe({
        next: t => { this.testimonials.set(t); this.testimonialsLoading.set(false); },
        error: () => this.testimonialsLoading.set(false),
      });
  }

  // valeurs = [
  //   { label: 'Innovation',  icon: 'auto_fix_high' },
  //   { label: 'Proximité',   icon: 'handshake' },
  //   { label: 'Intégrité',   icon: 'verified_user' },
  //   { label: 'Excellence',  icon: 'workspace_premium' },
  //   { label: 'Impact',      icon: 'trending_up' },
  // ];

  valeurs = [
     {
      label: 'Intégrité',
      emoji: '🛡️',
      bg:   'rgba(27,38,59,0.4)',
      desc: 'Transparence, honnêteté et respect de nos engagements - sans compromis, en toutes circonstances.',
    },
    {
      label: 'Excellence',
      emoji: '⭐',
      bg:   'rgba(230,138,0,0.15)',
      desc: 'Nous visons le meilleur résultat possible à chaque mission, avec rigueur et exigence constante.',
    },
    {
      label: 'Proximité',
      emoji: '🤝',
      bg:   'rgba(255,103,31,0.12)',
      desc: 'Nous sommes présents à chaque étape, disponibles, à l\'écoute et engagés dans votre réussite.',
    },
    {
      label: 'Innovation',
      emoji: '💡',
      bg:   'rgba(230,138,0,0.15)',
      desc: 'Nous intégrons en permanence de nouvelles approches pour vous garder en avance sur votre marché.',
    },
    {
      label: 'Impact',
      emoji: '🚀',
      bg:   'rgba(255,103,31,0.12)',
      desc: 'Chaque intervention est mesurée à l\'aune des résultats concrets qu\'elle produit pour vous.',
    },
  ];

  piliers = [
    {
      letter: 'M', tag: 'Mobilisation', color: '#1B263B',
      title:  'Mobilisation de ressources',
      desc:   'Nous identifions et mobilisons les financements, partenariats et ressources humaines nécessaires à la concrétisation de vos projets d\'entreprise.',
    },
    {
      letter: 'I', tag: 'Innovation', color: '#E68A00',
      title:  'Innovation',
      desc:   'Nous intégrons des approches innovantes dans vos processus, modèles d\'affaires et offres pour vous positionner en avance sur votre marché.',
    },
    {
      letter: 'C', tag: 'Conseil', color: '#FF671F',
      title:  'Conseil stratégique',
      desc:   'Des diagnostics précis, des recommandations actionnables et une expertise sectorielle pointue pour orienter vos décisions stratégiques majeures.',
    },
    {
      letter: 'A', tag: 'Accompagnement', color: '#0d1927',
      title:  'Accompagnement',
      desc:   'Nous restons à vos côtés dans l\'exécution de la planification à la mise en œuvre jusqu\'à ce que les résultats soient au rendez-vous.',
    },
  ];

  demarche = [
    {
      num: '01',
      title: 'Diagnostic & compréhension',
      desc:  'Nous commençons par comprendre votre entreprise, vos enjeux réels et vos objectifs à court, moyens et long terme.',
    },
    {
      num: '02',
      title: 'Stratégie sur mesure',
      desc:  'Chaque mission est construite spécifiquement pour vous. Pas de solutions génériques, des réponses adaptées à votre réalité.',
    },
    {
      num: '03',
      title: 'Exécution & suivi',
      desc:  'Nous accompagnons la mise en œuvre et mesurons les résultats à chaque étape pour garantir l\'atteinte des objectifs.',
    },
  ];

  teamStats = [
    { value: '20+', label: 'Années d\'expérience cumulée' },
    // { value: '120+', label: 'Clients accompagnés' },
    { value: '8',    label: 'Pays en Afrique de l\'Ouest' },
    // { value: '98%',  label: 'Taux de satisfaction client' },
  ];

  heroValues = [
    { emoji: '💡', label: 'Innovation' },
    { emoji: '🤝', label: 'Proximité' },
    { emoji: '🛡️', label: 'Intégrité' },
    { emoji: '📈', label: 'Excellence' },
    { emoji: '🌍', label: 'Impact' },
  ];

   timeline = [
    { year: '2025', title: 'Fondation de MICA',          description: 'Création de MICA Consult & Services à Lomé, Togo, avec une vision claire : accompagner les PME africaines.' },
    { year: '2026', title: 'Lancement MICA Academy',      description: 'Création de l\'entité formation pour renforcer les capacités des professionnels africains.' },
    // { year: '2026', title: 'Expansion régionale',         description: 'Extension des activités au Bénin, au Ghana et au Sénégal. Ouverture des premiers partenariats institutionnels.' },
    // { year: '2016', title: 'Lancement MICA Academy',      description: 'Création de l\'entité formation pour renforcer les capacités des professionnels africains.' },
    // { year: '2019', title: 'Certification internationale', description: 'Obtention de certifications qualité et partenariats avec des institutions internationales de référence.' },
    // { year: '2023', title: 'Transformation digitale',     description: 'Lancement de la plateforme e-learning et digitalisation complète de l\'offre de services.' },
    // { year: '2025', title: 'Cap 100+ clients',            description: 'Franchissement du cap symbolique de 100 clients actifs accompagnés sur le continent.' },
  ];

  avatarBg(i: number): string {
    return ['#1B263B', '#E68A00', '#FF671F', '#0ea5e9', '#8b5cf6'][i % 5];
  }
}
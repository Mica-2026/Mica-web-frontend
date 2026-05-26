import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PublicApiService, PublicSettings } from '../../../core/services/public-api.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent implements OnInit {
  private api   = inject(PublicApiService);
  private toast = inject(ToastService);

  settings    = signal<PublicSettings | null>(null);
  nlEmail     = '';
  nlLoading   = signal(false);
  currentYear = new Date().getFullYear();

  footerLinks = [
    { path: '/',             label: 'Accueil' },
    { path: '/a-propos',     label: 'À Propos' },
    { path: '/nos-services', label: 'Services' },
    // { path: '/realisations', label: 'Réalisations' },
    // { path: '/actualites',   label: 'Actualités' },
    { path: '/references',     label: 'Références' },
    { path: '/forum',        label: 'Forum' },
    { path: '/contact',      label: 'Contact' },
  ];

  serviceLinks = [
    { path: '/nos-services', queryParams: { type: 'entreprise' }, label: 'Services pour les entreprises' },
    { path: '/nos-services', queryParams: { type: 'microfinance' }, label: 'Services pour les Institution de Microfinance' },
    { path: '/mica-scan', label: 'Scan IMF' },
    { path: '/academy', label: 'Mica Academy' },
  ];

  legalLinks = [
    { path: '/mentions-legales',    label: 'Mentions légales' },
    { path: '/politique-de-cookies',label: 'Cookies' },
    { path: '/cgu-forum',           label: 'CGU Forum' },
  ];

  ngOnInit() {
    this.api.getSettings().subscribe({ next: s => this.settings.set(s) });
  }

  onSubscribe() {
    if (!this.nlEmail) return;
    this.nlLoading.set(true);
    this.api.subscribe({ email: this.nlEmail }).subscribe({
      next: (r) => {
        this.toast.success(r.message);
        this.nlEmail = '';
        this.nlLoading.set(false);
      },
      error: () => this.nlLoading.set(false),
    });
  }

  getWhatsappLink(): string {
    const number = this.settings()?.whatsapp_number || '';
    const clean = number.replace(/\D/g, '');
    return `https://wa.me/${clean}`;
  }
}
import {
  Component, inject, signal, HostListener, OnInit, computed
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PublicApiService, PublicSettings } from '../../../core/services/public-api.service';
import { AuthPublicService } from '../../../core/services/auth-public.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent {
  scrolled   = signal(false);
  mobileOpen = signal(false);
  auth = inject(AuthPublicService);
  userMenuOpen = signal(false);

  user = this.auth.currentUser;

  navLinks = [
    { path: '/',            label: 'Accueil',      icon: 'home' },
    { path: '/a-propos',    label: 'À Propos',     icon: 'info' },
    { path: '/nos-services',label: 'Services',     icon: 'business_center' },
    { path: '/references',  label: 'Références', icon: 'format_quote' },
    // { path: '/realisations',label: 'Réalisations', icon: 'work_history' },
    // { path: '/actualites',  label: 'Actualités',   icon: 'article' },
    { path: '/forum',       label: 'Forum',        icon: 'forum' },
    
  ];

  initials = computed(() => {
    const u = this.user();
    if (!u) return 'AD';
    return (u.firstName[0] + u.lastName[0]).toUpperCase();
  });

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 60); }
}
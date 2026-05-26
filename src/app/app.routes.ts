import { Routes } from '@angular/router';
import { memberGuard } from './core/guards/member.guard';


export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    children: [
      { path: '', loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent) },
      { path: 'auth', loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES), },
      { path: 'mon-compte', loadComponent: () => import('./features/account/my-account-public/my-account-public.component').then(m => m.MyAccountPublicComponent), canActivate: [memberGuard] },
      { path: 'a-propos', loadComponent: () => import('./features/about/about.component').then(m => m.AboutComponent) },
      { path: 'nos-services', loadComponent: () => import('./features/services/services-list/services-list.component').then(m => m.ServicesListComponent) },
      { path: 'nos-services/:slug', loadComponent: () => import('./features/services/service-detail/service-detail.component').then(m => m.ServiceDetailComponent) },
      { path: 'realisations', loadComponent: () => import('./features/portfolio/portfolio-list/portfolio-list.component').then(m => m.PortfolioListComponent) },
      { path: 'realisations/:slug', loadComponent: () => import('./features/portfolio/portfolio-detail/portfolio-detail.component').then(m => m.PortfolioDetailComponent) },
      { path: 'actualites', loadComponent: () => import('./features/news/news-list/news-list.component').then(m => m.NewsListComponent) },
      { path: 'actualites/:slug', loadComponent: () => import('./features/news/news-detail/news-detail.component').then(m => m.NewsDetailComponent) },
      { path: 'forum/nouveau', loadComponent: () => import('./features/forum/new-topic/new-topic.component').then(m => m.NewTopicComponent), canActivate: [memberGuard] },
      { path: 'forum', loadComponent: () => import('./features/forum/forum-home/forum-home.component').then(m => m.ForumHomeComponent) },
      { path: 'forum/topic/:slug', loadComponent: () => import('./features/forum/topic-detail/topic-detail.component').then(m => m.TopicDetailComponent) },
      { path: 'academy', loadComponent: () => import('./features/academy/academy.component').then(m => m.AcademyComponent) },
      { path: 'newsletter/confirmation', loadComponent: () => import('./features/newsletter/newsletter-confirm/newsletter-confirm.component').then(m => m.NewsletterConfirmComponent), },
      { path: 'newsletter/desabonnement', loadComponent: () => import('./features/newsletter/newsletter-unsubscribe/newsletter-unsubscribe.component').then(m => m.NewsletterUnsubscribeComponent), },
      { path: 'contact', loadComponent: () => import('./features/contact/contact.component').then(m => m.ContactComponent) },
      { path: 'mentions-legales', loadComponent: () => import('./features/legal/legal.component').then(m => m.LegalComponent) },
      { path: 'politique-de-cookies', loadComponent: () => import('./features/legal/cookies/cookies.component').then(m => m.CookiesComponent) },
      { path: 'cgu-forum', loadComponent: () => import('./features/legal/cgu-forum/cgu-forum.component').then(m => m.CguForumComponent) },
      { path: 'mica-scan', loadChildren: () => import('./features/scan/scan.routes').then(m => m.SCAN_ROUTES)},
      {
        path: 'references',
        loadComponent: () =>
          import('./features/testimonials-page/testimonials-page.component')
            .then(m => m.TestimonialsPageComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
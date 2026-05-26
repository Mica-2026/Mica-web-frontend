import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { WhatsappBtnComponent } from '../../shared/components/whatsapp-btn/whatsapp-btn.component';
import { CookieBannerComponent } from '../../shared/components/cookie-banner/cookie-banner.component';
import { ToastContainerComponent } from '../../shared/components/toast-container/toast-container.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent, WhatsappBtnComponent, CookieBannerComponent, ToastContainerComponent],
  template: `
    <app-navbar />
    <main>
      <router-outlet />
    </main>
    <app-footer />
    <app-whatsapp-btn />
    <app-cookie-banner />
    <app-toast-container />
  `,
})
export class MainLayoutComponent {}
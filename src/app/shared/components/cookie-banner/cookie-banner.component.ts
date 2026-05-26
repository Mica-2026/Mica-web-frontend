import { Component, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="cookie-bar" [class.visible]="visible()">
      <div class="flex items-start gap-4 flex-1 min-w-0">
        <span class="icon text-amber flex-shrink-0" style="font-size:24px">cookie</span>
        <div>
          <p class="text-white font-semibold text-smt mb-1">Nous utilisons des cookies</p>
          <p class="text-slate-400 text-sm leading-relaxed">
            {{ bannerText }}
            <a routerLink="/politique-de-cookies" class="text-amber hover:underline ml-1">En savoir plus</a>
          </p>
        </div>
      </div>
      <div class="flex items-center gap-3 flex-shrink-0">
        <button (click)="decline()"
          class="px-4 py-2 text-sm font-bold text-slate-400 hover:text-white border border-white/10 rounded-xl transition-colors">
          Refuser
        </button>
        <button (click)="accept()"
          class="px-5 py-2 bg-amber text-white text-sm font-black uppercase tracking-wider rounded-xl hover:bg-amber/90 transition-colors">
          Accepter
        </button>
      </div>
    </div>
  `,
})
export class CookieBannerComponent implements OnInit {
  visible    = signal(false);
  bannerText = 'Nous utilisons des cookies pour améliorer votre expérience. En continuant, vous acceptez notre politique de cookies.';

  ngOnInit() {
    const consent = localStorage.getItem('mica_cookie_consent');
    if (!consent) setTimeout(() => this.visible.set(true), 1500);
  }

  accept() {
    localStorage.setItem('mica_cookie_consent', 'accepted');
    this.visible.set(false);
  }

  decline() {
    localStorage.setItem('mica_cookie_consent', 'declined');
    this.visible.set(false);
  }
}
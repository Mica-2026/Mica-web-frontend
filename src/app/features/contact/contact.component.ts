import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { PublicApiService, PublicSettings } from '../../core/services/public-api.service';
import { SeoService } from '../../core/services/seo.service';
import { ToastService } from '../../core/services/toast.service';
import { RevealDirective } from '../../shared/animations/scroll-reveal.directive';
import { environment } from '../../../environments/environment';
import { Subject, takeUntil } from 'rxjs';

// Déclaration globale pour TypeScript
declare const grecaptcha: {
  ready: (cb: () => void) => void;
  execute: (siteKey: string, options: { action: string }) => Promise<string>;
};

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, RevealDirective],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent implements OnInit, OnDestroy {
  private api       = inject(PublicApiService);
  private seo       = inject(SeoService);
  private toast     = inject(ToastService);
  private fb        = inject(FormBuilder);
  private route     = inject(ActivatedRoute);
  private destroy$  = new Subject<void>();

  settings = signal<PublicSettings | null>(null);
  loading  = signal(false);
  success  = signal(false);
  prefilledSubject = signal<string | null>(null);

  private readonly siteKey = environment.recaptchaSiteKey;
  private scriptEl: HTMLScriptElement | null = null;

  form = this.fb.group({
    firstName:    ['', [Validators.required, Validators.minLength(2)]],
    lastName:     ['', [Validators.required, Validators.minLength(2)]],
    email:        ['', [Validators.required, Validators.email]],
    phone:        [''],
    subject:      ['', Validators.required],
    message:      ['', [Validators.required, Validators.minLength(10), Validators.maxLength(5000)]],
    captchaToken: [''], // sera rempli automatiquement
  });

  ngOnInit() {
    this.seo.setPage({
      title: 'Contact',
      description: 'Contactez MICA Consult & Services - notre équipe vous répond sous 48h pour étudier votre projet.',
    });
    
    this.api.getSettings().subscribe(s => this.settings.set(s));
    this.loadRecaptchaScript();

    // ── Écouter le queryParam 'service' depuis services-list ──
    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        if (params['service']) {
          this.api.getServiceBySlug(params['service'])
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (service) => {
                // Pré-remplir le subject avec "Demande de devis pour [titre du service]"
                const subjectText = `Demande de devis pour ${service.title}`;
                this.prefilledSubject.set(subjectText);
                this.form.patchValue({ subject: subjectText });
              },
              error: () => {
                // Si le service n'existe pas, garder l'option par défaut
                console.warn('Service non trouvé');
              }
            });
        }
      });
  }

  ngOnDestroy() {
    // Nettoyer le script et le badge reCAPTCHA au départ de la page
    this.scriptEl?.remove();
    document.querySelector('.grecaptcha-badge')?.parentElement?.remove();
    
    // Nettoyer les subscriptions
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadRecaptchaScript(): void {
    // Evite de charger deux fois si déjà présent
    if (document.querySelector(`script[src*="recaptcha"]`)) {
      return;
    }
    this.scriptEl = document.createElement('script');
    this.scriptEl.src = `https://www.google.com/recaptcha/api.js?render=${this.siteKey}`;
    this.scriptEl.async = true;
    document.head.appendChild(this.scriptEl);
  }

  private getRecaptchaToken(): Promise<string> {
    return new Promise((resolve, reject) => {
      grecaptcha.ready(async () => {
        try {
          const token = await grecaptcha.execute(this.siteKey, { action: 'contact' });
          resolve(token);
        } catch {
          reject(new Error('reCAPTCHA échoué'));
        }
      });
    });
  }

  async onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);

    try {
      // Obtenir un token frais juste avant l'envoi (valable 2 min)
      const token = await this.getRecaptchaToken();
      this.form.patchValue({ captchaToken: token });

      this.api.sendContact(this.form.value).subscribe({
        next: () => {
          this.success.set(true);
          this.loading.set(false);
          this.form.reset();
        },
        error: () => {
          this.toast.error('Une erreur est survenue. Veuillez réessayer.');
          this.loading.set(false);
        },
      });

    } catch {
      this.toast.error('Vérification anti-spam échouée. Veuillez réessayer.');
      this.loading.set(false);
    }
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }

  getWhatsappLink(): string {
    const number = this.settings()?.whatsapp_number || '';
    const clean = number.replace(/\D/g, '');
    return `https://wa.me/${clean}`;
  }
}
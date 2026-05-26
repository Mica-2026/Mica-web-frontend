import { Component, inject, signal, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { SeoService } from '../../../core/services/seo.service';
import { RevealDirective } from '../../../shared/animations/scroll-reveal.directive';
import { CountUpDirective } from '../../../shared/animations/countup.directive';
import { environment } from '../../../../environments/environment';
import { catchError, of, retry, timeout } from 'rxjs';

@Component({
  selector: 'app-scan-home',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective, CountUpDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <!-- ── HERO ──────────────────────────────────────────── -->
    <section class="relative min-h-screen flex items-center overflow-hidden bg-nuit">
      <div class="absolute inset-0">
        <div class="absolute top-0 right-0 w-[500px] h-[500px] bg-amber/10 rounded-full blur-3xl"></div>
        <div class="absolute bottom-0 left-0 w-96 h-96 bg-flamme/5 rounded-full blur-3xl"></div>
        <!-- Grille de fond -->
        <!-- <div class="absolute inset-0 opacity-[0.03]"
             style="background-image:linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px);background-size:60px 60px"></div> -->
      </div>

      <div class="container-mica relative z-10 py-32">
        <div class="max-w-4xl mx-auto text-center">

          <!-- Badge MICA SCAN -->
          <div class="inline-flex items-center gap-3 px-5 py-2.5 bg-amber/10 border border-amber/20 rounded-full mb-8">
            <div class="w-2 h-2 bg-amber rounded-full animate-pulse"></div>
            <span class="text-amber font-black text-xs uppercase tracking-[0.3em]">SCAN IMF - Outil gratuit</span>
          </div>

          <h1 class="heading-display text-5xl md:text-2xl lg:text-4xl text-white mb-6 leading-none">
            Évaluez gratuitement votre conformité à la loi n° 2026-005 du 24 mars 2026 portant <br/>
            <span class="text-gradient-amber">réglementation de la microfinance en République togolaise.</span>
          </h1>

          <p class="text-slate-300 text-xl leading-relaxed max-w-2xl mx-auto mb-10">
            34 questions · 9 domaines · 15 minutes · Rapport PDF instantané · 100% gratuit
          </p>

          <!-- Stats -->
          <div class="flex flex-wrap items-center justify-center gap-8 mb-12">
            <div class="text-center">
              <p class="text-4xl font-black text-white" [countUp]="imfCount()" countSuffix=" IMF">0</p>
              <p class="text-slate-400 text-xs mt-1 uppercase tracking-wider">ont utilisé l'outil</p>
            </div>
            <div class="w-px h-10 bg-white/10"></div>
            <div class="text-center">
              <p class="text-4xl font-black text-white">9</p>
              <p class="text-slate-400 text-xs mt-1 uppercase tracking-wider">domaines évalués</p>
            </div>
            <div class="w-px h-10 bg-white/10"></div>
            <div class="text-center">
              <p class="text-4xl font-black text-white">15'</p>
              <p class="text-slate-400 text-xs mt-1 uppercase tracking-wider">durée moyenne</p>
            </div>
          </div>

          <!-- CTA principal -->
          <a routerLink="/mica-scan/identification"
            class="inline-flex items-center gap-4 px-10 py-5 bg-amber text-white font-black text-xl rounded-2xl hover:bg-amber/90 active:scale-[0.98] transition-all shadow-2xl shadow-amber/30 group">
            <span class="icon icon-filled" style="font-size:28px">play_circle</span>
            Commencer mon diagnostic maintenant
            <span class="icon group-hover:translate-x-2 transition-transform" style="font-size:24px">arrow_forward</span>
          </a>

          <p class="text-slate-500 text-base mt-5 flex items-center justify-center gap-2">
            <span class="icon" style="font-size:16px">lock</span>
            Vos données sont confidentielles · Pas d'inscription requise
          </p>
        </div>
      </div>

      <!-- Scroll indicator -->
      <div class="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        <p class="text-white/30 text-xs tracking-widest uppercase">Découvrir</p>
        <div class="w-0.5 h-10 bg-gradient-to-b from-white/20 to-transparent"></div>
      </div>
    </section>

    <!-- ── DOMAINES ÉVALUÉS ────────────────────────────── -->
    <section class="section bg-white">
      <div class="container-mica">
        <div class="text-center mb-14" reveal>
          <div class="badge-mica mb-4">9 domaines réglementaires</div>
          <h2 class="heading-display text-3xl md:text-4xl text-nuit">
            Cet outil évalue votre IMF sur<br/>
            <span class="text-gradient-amber">9 domaines clés de la Loi 2026-005.</span>
          </h2>
          <p class="text-slate-400 text-base mt-4 max-w-lg mx-auto">
            Le domaine <strong>Finance islamique (D9)</strong> est conditionnel, il s'affiche dans le test de conformité uniquement si votre institution exerce des activités de finance islamique (Titre IV, Art. 54-59).
          </p>
        </div>

        @if (domainsLoading()) {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            @for (i of [1,2,3,4,5,6,7,8,9]; track i) {
              <div class="skeleton h-28 rounded-2xl"></div>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            @for (d of domains(); track d.code; let i = $index) {
              <div reveal [revealDelay]="i * 60"
                class="group rounded-2xl p-6 border-2 border-slate-100 transition-all duration-300 cursor-default hover:border-amber hover:shadow-lg">

                <div class="flex items-start justify-between mb-5">
                  <div class="w-12 h-12 rounded-xl flex items-center justify-center bg-amber/10 group-hover:bg-amber transition-all duration-300">
                    <span class="icon text-amber group-hover:text-white transition-colors" style="font-size:22px">{{ d.icon }}</span>
                  </div>
                  @if (d.isConditional) {
                    <span class="px-2.5 py-1 bg-slate-500/20 text-slate-400 text-[9px] font-black uppercase tracking-wider rounded-full">
                      Conditionnel
                    </span>
                  }
                </div>

                <p class="font-black text-base leading-snug text-nuit">
                  {{ d.code }} — {{ d.label }}
                </p>
              </div>
            }
          </div>
        }
      </div>
    </section>

    <!-- ── COMMENT ÇA MARCHE ──────────────────────────── -->
    <section class="section bg-creme">
      <div class="container-mica">
        <div class="text-center mb-14" reveal>
          <div class="badge-mica mb-4">Simple & rapide</div>
          <h2 class="heading-display text-3xl md:text-4xl text-nuit">Comment fonctionne l'outil de Scan IMF ?</h2>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          @for (step of steps; track step.num; let i = $index) {
            <div reveal [revealDelay]="i * 100" class="text-center">
              <div class="relative w-16 h-16 mx-auto mb-5">
                <div class="w-full h-full bg-nuit rounded-2xl flex items-center justify-center">
                  <span class="icon text-amber icon-filled" style="font-size:26px">{{ step.icon }}</span>
                </div>
                <span class="absolute -top-2 -right-2 w-7 h-7 bg-amber text-white text-xs font-black rounded-full flex items-center justify-center">
                  {{ step.num }}
                </span>
              </div>
              <h3 class="font-bold text-nuit text-base mb-2">{{ step.title }}</h3>
              <p class="text-slate-500 text-sm leading-relaxed">{{ step.desc }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- ── CE QUE VOUS OBTENEZ ─────────────────────────── -->
    <section class="section bg-white">
      <div class="container-mica">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div reveal>
            <div class="badge-mica mb-5">Résultats immédiats</div>
            <h2 class="heading-display text-3xl text-nuit mb-6">
              En 15 minutes, votre IMF obtient
            </h2>
            <div class="space-y-5">
              @for (item of benefits; track item.title) {
                <div class="flex items-start gap-4">
                  <div class="w-10 h-10 bg-amber/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <span class="icon text-amber" style="font-size:20px">{{ item.icon }}</span>
                  </div>
                  <div>
                    <p class="font-bold text-nuit text-base">{{ item.title }}</p>
                    <p class="text-slate-500 text-base mt-1 leading-relaxed">{{ item.desc }}</p>
                  </div>
                </div>
              }
            </div>
          </div>

          <!-- Aperçu score simulé -->
          <div reveal class="bg-nuit rounded-3xl p-8 relative overflow-hidden">
            <div class="absolute top-0 right-0 w-48 h-48 bg-amber/10 rounded-full blur-3xl"></div>
            <div class="relative z-10">
              <p class="text-slate-400 text-xs uppercase tracking-widest mb-3">Exemple de résultat</p>
              <div class="text-center mb-8">
                <div class="text-7xl font-black text-amber leading-none">68%</div>
                <p class="text-slate-400 mt-1">36 / 54 points</p>
              </div>
              <div class="inline-block px-4 py-2 bg-yellow-500/20 border border-yellow-500/30 rounded-xl text-yellow-400 font-black text-base mb-6">
                EN COURS - 3 lacunes prioritaires
              </div>
              <div class="space-y-3">
                @for (d of previewDomains; track d.label) {
                  <div class="flex items-center gap-3">
                    <p class="text-slate-400 text-xs w-28 flex-shrink-0">{{ d.label }}</p>
                    <div class="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div class="h-full rounded-full transition-all duration-700"
                           [style.width]="d.pct + '%'"
                           [style.background]="d.color"></div>
                    </div>
                    <p class="text-white text-xs font-bold w-10 text-right">{{ d.score }}</p>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── CTA FINAL ─────────────────────────────────────── -->
    <section class="section-sm bg-amber relative overflow-hidden">
      <div class="absolute inset-0 opacity-10"
           style="background-image:repeating-linear-gradient(45deg,#fff 0,#fff 1px,transparent 0,transparent 40px);background-size:56px 56px"></div>
      <div class="container-mica relative z-10 text-center" reveal>
        <h2 class="heading-display text-4xl text-white mb-4">
          Prêt à évaluer votre conformité ?
        </h2>
        <p class="text-white/80 text-lg max-w-xl mx-auto mb-10">
          Gratuit, immédiat, sans inscription. Obtenez votre score et votre rapport PDF en 15 minutes.
        </p>
        <a routerLink="/mica-scan/identification"
          class="inline-flex items-center gap-3 px-10 py-5 bg-white text-amber font-black text-xl rounded-2xl hover:bg-white/90 active:scale-[0.98] transition-all shadow-xl group">
          <span class="icon icon-filled" style="font-size:26px">play_circle</span>
          Commencer maintenant - Gratuit
          <span class="icon group-hover:translate-x-2 transition-transform" style="font-size:22px">arrow_forward</span>
        </a>
        <p class="text-white/60 text-sm mt-4">Un outil de MICA Consult & Services · secretaria&#64;mica.tg</p>
      </div>
    </section>
  `,
})
export class ScanHomeComponent implements OnInit {
  private http = inject(HttpClient);
  private seo  = inject(SeoService);

  imfCount       = signal(0);
  domains        = signal<any[]>([]);
  domainsLoading = signal(true);

  steps = [
    { num: 1, icon: 'edit_note',      title: 'Identifiez votre IMF',       desc: 'Nom, pays, email, taille et activité finance islamique. Aucun compte requis.' },
    { num: 2, icon: 'quiz',           title: 'Répondez aux 34 questions',  desc: '9 domaines réglementaires (D9 conditionnel), 15 minutes maximum.' },
    { num: 3, icon: 'preview',        title: 'Prévisualisez vos réponses', desc: 'Relisez et corrigez avant de soumettre définitivement.' },
    { num: 4, icon: 'picture_as_pdf', title: 'Téléchargez le rapport PDF', desc: 'Rapport personnalisé avec références à la Loi 2026-005, envoyé par email.' },
  ];

  benefits = [
    { icon: 'score',          title: 'Score global sur 68 points',        desc: 'Décomposé par domaine réglementaire. Score max 64 pts si D9 non applicable.' },
    { icon: 'picture_as_pdf', title: 'Rapport PDF avec sanctions',         desc: 'Références à la Loi n° 2026-005, page risques & sanctions (Art. 148-161).' },
    { icon: 'warning',        title: 'Points critiques identifiés',        desc: '16 questions critiques — non-conformités graves exposant à des sanctions pénales.' },
    { icon: 'handshake',      title: 'Recommandations de missions MICA',   desc: 'Missions calibrées sur vos résultats réels par domaine.' },
  ];

  previewDomains = [
    { label: 'D1 — Agrément',     pct: 75,  score: '6/8',   color: '#16a34a' },
    { label: 'D2 — Gouvernance',  pct: 50,  score: '5/10',  color: '#f59e0b' },
    { label: 'D3 — KYC & LCB-FT',pct: 40,  score: '4/10',  color: '#dc2626' },
    { label: 'D4 — Prudentiel',   pct: 100, score: '8/8',   color: '#16a34a' },
    { label: 'D5 — Contrôle int.',pct: 62,  score: '5/8',   color: '#eab308' },
    { label: 'D6 — Reporting',    pct: 67,  score: '4/6',   color: '#eab308' },
  ];

  ngOnInit() {
    this.seo.setPage({
      title:       'Scan IMF — Auto-évaluation réglementaire Loi n° 2026-005',
      description: 'Évaluez gratuitement le niveau de conformité de votre IMF à la Loi n° 2026-005 du 24 mars 2026. 34 questions, 9 domaines, rapport PDF instantané.',
    });

    // Compteur IMF
    this.http.get<{ count: number }>(`${environment.apiUrl}/scan/counter`)
      .pipe(
        timeout(5000),
        retry({ count: 2, delay: 1000 }),
        catchError(() => of({ count: 0 }))
      )
      .subscribe({ next: r => this.imfCount.set(r.count) });


    this.http.get<any[]>(`${environment.apiUrl}/scan/domains/all`)
      .pipe(catchError(() => of([])))
      .subscribe({
        next: d => { this.domains.set(d); this.domainsLoading.set(false); },
        error: () => this.domainsLoading.set(false),
      });
      }
}
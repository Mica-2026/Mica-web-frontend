import { Component, inject, signal, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { SeoService } from '../../../core/services/seo.service';
import { ToastService } from '../../../core/services/toast.service';
import { environment } from '../../../../environments/environment';

type Level = 'CRITIQUE' | 'INSUFFISANT' | 'EN_COURS' | 'CONFORME';

@Component({
  selector: 'app-scan-results',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    @if (loading()) {
      <div class="min-h-screen flex items-center justify-center bg-creme">
        <div class="text-center">
          <span class="icon text-amber animate-spin block mb-4" style="font-size:48px">progress_activity</span>
          <p class="text-slate-500 font-medium">Chargement de vos résultats...</p>
        </div>
      </div>
    } @else if (result()) {
      <div class="min-h-screen bg-creme" style="margin-top:5rem">

        <!-- ── HERO RÉSULTATS ──────────────────────────── -->
        <section class="relative pt-16 pb-20 overflow-hidden" [style.background]="levelBg()">
          <div class="absolute inset-0 opacity-10"
               style="background-image:repeating-linear-gradient(45deg,#fff 0,#fff 1px,transparent 0,transparent 40px);background-size:56px 56px"></div>
          <div class="container-mica relative z-10 text-center">

            <!-- Référence + loi -->
            <div class="flex flex-wrap items-center justify-center gap-3 mb-8">
              <div class="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full">
                <span class="icon" style="font-size:16px;color:white">verified</span>
                <span class="text-white text-sm font-black uppercase tracking-wider">
                  {{ result()!.session.referenceNumber }}
                </span>
              </div>
              <div class="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full">
                <span class="text-white/70 text-sm">Loi n° 2026-005 du 24 mars 2026</span>
              </div>
            </div>

            <h1 class="heading-display text-4xl md:text-5xl text-white mb-3">
              Résultats de votre évaluation de conformité
            </h1>
            <p class="text-white/70 text-lg mb-10">
              {{ result()!.session.imfName }} · {{ result()!.session.pays }}
            </p>

            <!-- Score principal -->
            <div class="w-48 h-48 rounded-full border-8 border-white/30 flex flex-col items-center justify-center mx-auto"
                 style="background:rgba(0,0,0,0.2)">
              <span class="font-display text-6xl font-black text-white leading-none">
                {{ result()!.percentage }}%
              </span>
              <span class="text-white/70 text-base mt-1">
                {{ result()!.totalScore }} / {{ result()!.maxScore }} pts
              </span>
              @if (result()!.maxScore === 64) {
                <span class="text-white/40 text-[10px] mt-1">D9 non applicable</span>
              }
            </div>

            <!-- Niveau -->
            <div class="inline-flex items-center gap-3 mt-8 px-6 py-3 bg-white rounded-2xl shadow-xl">
              <span class="w-4 h-4 rounded-full" [style.background]="levelColor()"></span>
              <span class="font-black text-nuit text-lg">{{ levelLabel() }}</span>
            </div>

            <p class="text-white/80 max-w-xl mx-auto mt-5 text-base leading-relaxed">
              {{ levelMessage() }}
            </p>

            <!-- Alerte LCB-FT urgence -->
            @if (result()!.urgenceLcbFt) {
              <div class="inline-flex items-center gap-3 mt-6 px-5 py-3 bg-red-900/60 border border-red-400/40 rounded-xl">
                <span class="icon text-red-300 icon-filled" style="font-size:20px">warning</span>
                <p class="text-red-200 text-base font-bold">
                  URGENCE LCB-FT — Note D3 insuffisante — Sanctions pénales encourues (Art. 157)
                </p>
              </div>
            }
          </div>
        </section>

        <div class="container-mica py-12">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <!-- Colonne principale -->
            <div class="lg:col-span-2 space-y-8">

              <!-- Scores par domaine — depuis DB -->
              <div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                <h2 class="font-bold text-nuit text-lg mb-6 flex items-center gap-2">
                  <span class="icon text-amber" style="font-size:22px">analytics</span>
                  Détail par domaine ({{ result()!.session.financeIslamique !== 'non' ? '9' : '8' }} domaines actifs)
                </h2>
                <div class="space-y-5">
                  @for (entry of domainEntries(); track entry.code) {
                    <div>
                      <div class="flex items-center justify-between mb-2 flex-wrap gap-2">
                        <div class="flex items-center gap-2 flex-wrap">
                          <span class="icon" style="font-size:16px;color:#64748b">{{ entry.icon }}</span>
                          <p class="font-bold text-nuit text-base">{{ entry.code }} — {{ entry.label }}</p>
                          @if (entry.isPriority) {
                            <span class="px-2 py-0.5 bg-amber/10 text-amber text-[9px] font-black rounded-full border border-amber/20">
                              PRIORITAIRE 20%
                            </span>
                          }
                          @if (entry.isConditional) {
                            <span class="px-2 py-0.5 bg-purple-100 text-purple-700 text-[9px] font-black rounded-full">
                              Finance islamique
                            </span>
                          }
                        </div>
                        <div class="flex items-center gap-3">
                          @if (!entry.applicable) {
                            <span class="text-slate-400 text-sm font-bold">N/A</span>
                          } @else {
                            <span class="text-sm font-black" [style.color]="getDomainColor(entry.score, entry.max)">
                              {{ getDomainLevelLabel(entry.score, entry.max) }}
                            </span>
                            <span class="font-black text-nuit text-base">{{ entry.score }}/{{ entry.max }}</span>
                          }
                        </div>
                      </div>
                      <div class="h-3 bg-slate-100 rounded-full overflow-hidden">
                        @if (entry.applicable) {
                          <div class="h-full rounded-full transition-all duration-700"
                               [style.width]="(entry.score / entry.max * 100) + '%'"
                               [style.background]="getDomainColor(entry.score, entry.max)">
                          </div>
                        } @else {
                          <div class="h-full bg-slate-200 rounded-full flex items-center pl-3">
                            <span class="text-[9px] text-slate-400 font-bold">Non applicable</span>
                          </div>
                        }
                      </div>
                    </div>
                  }
                </div>
              </div>

              <!-- Points critiques -->
              @if (result()!.criticalFailures?.length > 0) {
                <div class="bg-red-50 rounded-3xl border border-red-200 p-8">
                  <h2 class="font-bold text-red-700 text-lg mb-4 flex items-center gap-2">
                    <span class="icon text-red-500 icon-filled" style="font-size:22px">warning</span>
                    Non-conformités critiques identifiées
                  </h2>
                  <p class="text-red-600 text-base mb-3 leading-relaxed">
                    Ces points exposent votre institution à des sanctions en vertu des
                    <strong>Art. 148 (disciplinaires)</strong> et <strong>153–158 (pénales)</strong>
                    de la Loi n° 2026-005 du 24 mars 2026.
                  </p>
                  <div class="space-y-2">
                    @for (qid of result()!.criticalFailures; track qid) {
                      <div class="flex items-center gap-3 px-4 py-3 bg-white rounded-xl border border-red-200">
                        <span class="icon text-red-400" style="font-size:16px">cancel</span>
                        <span class="text-red-700 text-base font-bold">
                          {{ qid }} — Score insuffisant (< 2/2) — Action corrective urgente requise
                        </span>
                      </div>
                    }
                  </div>
                </div>
              }

              <!-- Recommandations -->
              <div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                <h2 class="font-bold text-nuit text-lg mb-6 flex items-center gap-2">
                  <span class="icon text-amber" style="font-size:22px">handshake</span>
                  Missions recommandées par MICA Consults & Services
                </h2>
                @if (!result()!.recommendations?.length) {
                  <p class="text-slate-400 text-base italic">Aucune mission spécifique recommandée pour ce profil.</p>
                } @else {
                  <div class="space-y-3">
                    @for (rec of result()!.recommendations; track rec; let i = $index) {
                      <!-- <div class="flex items-center gap-4 p-4 rounded-2xl border transition-all"
                           [class.border-red-200]="rec.includes('URGENT') || rec.includes('Urgente')"
                           [class.bg-red-50]="rec.includes('URGENT') || rec.includes('Urgente')"
                           [class.border-amber]="!rec.includes('URGENT') && !rec.includes('Urgente') && !rec.includes('Retainer')"
                           [class.bg-amber/5]="!rec.includes('URGENT') && !rec.includes('Urgente') && !rec.includes('Retainer')"
                           [class.border-green-200]="rec.includes('Retainer')"
                           [class.bg-green-50]="rec.includes('Retainer')"> -->
                        <div
                          class="flex items-center gap-4 p-4 rounded-2xl border transition-all"
                          [ngClass]="{
                            'border-red-200 bg-red-50':
                              rec.includes('URGENT') || rec.includes('Urgente'),

                            'border-amber bg-amber/5':
                              !rec.includes('URGENT') &&
                              !rec.includes('Urgente') &&
                              !rec.includes('Retainer'),

                            'border-green-200 bg-green-50':
                              rec.includes('Retainer')
                          }"
                        >
                        <span class="w-8 h-8 text-white font-black text-base rounded-full flex items-center justify-center flex-shrink-0"
                              [class.bg-red-500]="rec.includes('URGENT') || rec.includes('Urgente')"
                              [class.bg-amber]="!rec.includes('URGENT') && !rec.includes('Urgente') && !rec.includes('Retainer')"
                              [class.bg-green-500]="rec.includes('Retainer')">
                          {{ i + 1 }}
                        </span>
                        <p class="font-bold text-base"
                           [class.text-red-700]="rec.includes('URGENT') || rec.includes('Urgente')"
                           [class.text-nuit]="!rec.includes('URGENT') && !rec.includes('Urgente') && !rec.includes('Retainer')"
                           [class.text-green-700]="rec.includes('Retainer')">
                          {{ rec }}
                        </p>
                        @if (rec.includes('URGENT') || rec.includes('Urgente')) {
                          <span class="ml-auto text-[9px] font-black bg-red-200 text-red-700 px-2 py-0.5 rounded-full flex-shrink-0">
                            PRIORITÉ HAUTE
                          </span>
                        }
                      </div>
                    }
                  </div>
                }
              </div>

              <!-- Info sur la loi -->
              <div class="bg-nuit/4 rounded-2xl border border-nuit/10 p-5">
                <p class="text-sm text-slate-500 leading-relaxed">
                  <span class="font-bold text-nuit">Base légale :</span>
                  Ce rapport est établi sur la base de la Loi n° 2026-005 du 24 mars 2026 portant réglementation de la microfinance en République togolaise (JO N° 25 Bis — 09 avril 2026), texte de 174 articles qui abroge et remplace la Loi n° 2011-009 du 12 mai 2011. Il ne constitue pas un audit officiel.
                </p>
              </div>
            </div>

            <!-- Sidebar actions -->
            <div class="space-y-6">

              <!-- Télécharger rapport -->
              <div class="bg-nuit rounded-3xl p-7 text-white">
                <div class="w-14 h-14 bg-amber/20 rounded-2xl flex items-center justify-center mb-5">
                  <span class="icon text-amber icon-filled" style="font-size:28px">picture_as_pdf</span>
                </div>
                <h3 class="font-bold text-xl mb-2">Rapport PDF complet</h3>
                <p class="text-slate-400 text-base leading-relaxed mb-2">
                  Votre rapport a été envoyé à<br/>
                  <strong class="text-amber">{{ result()!.session.email }}</strong>
                </p>
                <p class="text-slate-500 text-sm mb-6">
                  Inclut : scores détaillés, points critiques, risques & sanctions (Art. 148-161), recommandations MICA
                </p>
                <a [href]="pdfUrl()" download target="_blank"
                  class="w-full flex items-center justify-center gap-2 py-4 bg-amber text-white font-black rounded-xl hover:bg-amber/90 transition-all">
                  <span class="icon" style="font-size:20px">download</span>
                  Télécharger mon rapport
                </a>
              </div>

              <!-- Synthèse score -->
              <div class="bg-white rounded-2xl border border-slate-100 p-5">
                <h4 class="font-bold text-nuit text-base mb-4">Synthèse du score</h4>
                <div class="space-y-3">
                  <div class="flex justify-between items-center py-2 border-b border-slate-50">
                    <span class="text-sm text-slate-500">Score obtenu</span>
                    <span class="font-black text-nuit">{{ result()!.totalScore }} pts</span>
                  </div>
                  <div class="flex justify-between items-center py-2 border-b border-slate-50">
                    <span class="text-sm text-slate-500">Score maximum</span>
                    <span class="font-black text-nuit">{{ result()!.maxScore }} pts</span>
                  </div>
                  <div class="flex justify-between items-center py-2 border-b border-slate-50">
                    <span class="text-sm text-slate-500">D9 Finance islamique</span>
                    <span class="font-bold text-sm"
                          [class.text-purple-600]="result()!.session.financeIslamique !== 'non'"
                          [class.text-slate-400]="result()!.session.financeIslamique === 'non'">
                      {{ result()!.session.financeIslamique !== 'non' ? 'Inclus (' + result()!.session.financeIslamique + ')' : 'Non applicable' }}
                    </span>
                  </div>
                  <div class="flex justify-between items-center py-2 border-b border-slate-50">
                    <span class="text-sm text-slate-500">Questions critiques</span>
                    <span class="font-black"
                          [class.text-red-500]="result()!.criticalFailures?.length > 0"
                          [class.text-green-500]="!result()!.criticalFailures?.length">
                      {{ result()!.criticalFailures?.length ?? 0 }} / 16
                    </span>
                  </div>
                  <div class="flex justify-between items-center py-2">
                    <span class="text-sm text-slate-500">Niveau</span>
                    <span class="font-black text-base px-2 py-0.5 rounded-full"
                          [style.background]="levelColor() + '20'"
                          [style.color]="levelColor()">
                      {{ levelLabel() }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Contacter MICA -->
              @if (!contactSent()) {
                <div class="bg-white rounded-3xl border border-slate-100 shadow-sm p-7">
                  <h3 class="font-bold text-nuit text-base mb-2">Être accompagné par MICA</h3>
                  <p class="text-slate-500 text-base leading-relaxed mb-5">
                    Un expert MICA vous contacte pour discuter de vos résultats et proposer un accompagnement adapté à la Loi n° 2026-005.
                  </p>
                  <div class="space-y-3">
                    <input type="tel" [(ngModel)]="contactPhone"
                      placeholder="Votre numéro WhatsApp"
                      class="w-full px-4 py-3 border border-slate-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber transition-all" />
                    <textarea [(ngModel)]="contactMessage" rows="3"
                      placeholder="Décrivez votre situation ou posez une question..."
                      class="w-full px-4 py-3 border border-slate-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber transition-all resize-none">
                    </textarea>
                    <button (click)="requestContact()" [disabled]="sendingContact()"
                      class="w-full py-3.5 bg-amber text-white font-black rounded-xl hover:bg-amber/90 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
                      @if (sendingContact()) {
                        <span class="icon animate-spin" style="font-size:18px">progress_activity</span>
                      } @else {
                        <span class="icon" style="font-size:18px">send</span>
                      }
                      Demander un contact MICA
                    </button>
                  </div>
                </div>
              } @else {
                <div class="bg-green-50 rounded-3xl border border-green-200 p-7 text-center">
                  <span class="icon text-green-500 icon-filled block mb-3" style="font-size:40px">check_circle</span>
                  <h3 class="font-bold text-green-700 mb-2">Demande envoyée !</h3>
                  <p class="text-green-600 text-base">L'équipe MICA vous contactera dans les 48h ouvrées.</p>
                </div>
              }

              <a routerLink="/mica-scan"
                class="flex items-center justify-center gap-2 w-full py-3.5 border-2 border-slate-200 text-nuit font-bold text-base rounded-xl hover:border-amber hover:text-amber transition-all">
                <span class="icon" style="font-size:18px">refresh</span>
                Refaire l'évaluation
              </a>

              <a routerLink="/nos-services" [queryParams]="{type:'microfinance'}"
                class="flex items-center justify-center gap-2 w-full py-3.5 border-2 border-nuit text-nuit font-bold text-base rounded-xl hover:bg-nuit hover:text-white transition-all">
                <span class="icon" style="font-size:18px">business_center</span>
                Voir nos services IMF
              </a>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class ScanResultsComponent implements OnInit {
  @Input() sessionId!: string;
  private http   = inject(HttpClient);
  private seo    = inject(SeoService);
  private toast  = inject(ToastService);
  private router = inject(Router);

  loading        = signal(true);
  result         = signal<any>(null);
  contactPhone   = '';
  contactMessage = '';
  sendingContact = signal(false);
  contactSent    = signal(false);

  // Domaines enrichis depuis DB + résultats
  domainEntries = () => {
    const r = this.result();
    if (!r) return [];
    const scores = r.domainScores ?? {};
    return Object.entries(scores).map(([code, data]: [string, any]) => ({
      code,
      score:       data.score,
      max:         data.max,
      applicable:  data.applicable,
      level:       data.level,
      label:       data.label     ?? code,
      icon:        data.icon      ?? 'category',
      isPriority:  data.isPriority ?? false,
      isConditional: data.isConditional ?? false,
    })).sort((a, b) => a.code.localeCompare(b.code));
  };

  levelColors: Record<Level, string> = {
    CRITIQUE:    '#dc2626',
    INSUFFISANT: '#f59e0b',
    EN_COURS:    '#eab308',
    CONFORME:    '#16a34a',
  };

  levelBgs: Record<Level, string> = {
    CRITIQUE:    'linear-gradient(135deg,#7f1d1d,#991b1b)',
    INSUFFISANT: 'linear-gradient(135deg,#78350f,#92400e)',
    EN_COURS:    'linear-gradient(135deg,#713f12,#854d0e)',
    CONFORME:    'linear-gradient(135deg,#14532d,#166534)',
  };

  levelLabels: Record<Level, string> = {
    CRITIQUE:    'CRITIQUE',
    INSUFFISANT: 'INSUFFISANT',
    EN_COURS:    'EN COURS',
    CONFORME:    'CONFORME',
  };

  levelMessages: Record<Level, string> = {
    CRITIQUE:    'Non-conformités graves exposant à des sanctions (Art. 148-161, Loi 2026-005). Mission urgente indispensable.',
    INSUFFISANT: 'Lacunes significatives sur plusieurs domaines. Un accompagnement structuré est fortement recommandé.',
    EN_COURS:    'Base de conformité existante mais domaines spécialisés déficients. Une mission ciblée est recommandée.',
    CONFORME:    'Niveau satisfaisant. Un retainer de veille réglementaire MICA est recommandé pour maintenir ce niveau.',
  };

  levelColor   = () => this.levelColors[this.result()?.level as Level] ?? '#64748b';
  levelBg      = () => this.levelBgs[this.result()?.level as Level]    ?? 'linear-gradient(135deg,#1B263B,#0d1927)';
  levelLabel   = () => this.levelLabels[this.result()?.level as Level]  ?? '';
  levelMessage = () => this.levelMessages[this.result()?.level as Level] ?? '';
  pdfUrl       = () => `${environment.apiUrl}/scan/sessions/${this.sessionId}/pdf`;

  ngOnInit() {
    this.seo.setPage({ title: 'Résultats — Scan IMF Conformité' });
    this.http.get<any>(`${environment.apiUrl}/scan/sessions/${this.sessionId}`)
      .subscribe({
        next: r => {
          // Enrichir les domainScores avec les infos des domaines
          // Le backend retourne déjà les infos enrichies via getSessionResult()
          this.result.set(r);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.toast.error('Session introuvable ou non complétée.');
          this.router.navigate(['/mica-scan']);
        },
      });
  }

  getDomainColor(score: number, max: number): string {
    const pct = max > 0 ? score / max : 0;
    if (pct < 0.33) return '#dc2626';
    if (pct < 0.54) return '#f59e0b';
    if (pct < 0.75) return '#eab308';
    return '#16a34a';
  }

  getDomainLevelLabel(score: number, max: number): string {
    const pct = max > 0 ? score / max : 0;
    if (pct < 0.33) return 'CRITIQUE';
    if (pct < 0.54) return 'INSUFFISANT';
    if (pct < 0.75) return 'EN COURS';
    return 'CONFORME';
  }

  requestContact() {
    this.sendingContact.set(true);
    this.http.post(`${environment.apiUrl}/scan/contact`, {
      sessionId: this.sessionId,
      message:   this.contactMessage,
      phone:     this.contactPhone,
    }).subscribe({
      next:  () => { this.contactSent.set(true);  this.sendingContact.set(false); },
      error: () => { this.toast.error('Erreur lors de l\'envoi'); this.sendingContact.set(false); },
    });
  }
}
import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '../../../core/services/toast.service';
import { environment } from '../../../../environments/environment';

type Phase = 'identification' | 'questions' | 'preview' | 'submitting';

interface LocalAnswer { questionCode: string; domaineCode: string; score: number; optionIdx: number; }

@Component({
  selector: 'app-scan-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-creme flex flex-col">

      <!-- Barre de progression globale -->
      <div class="h-1 bg-slate-200 fixed top-20 left-0 right-0 z-50">
        <div class="h-full bg-amber transition-all duration-500" [style.width]="globalProgress() + '%'"></div>
      </div>

      <!-- ── IDENTIFICATION ─────────────────────────────── -->
      @if (phase() === 'identification') {
        <div class="flex-1 flex items-center justify-center p-6 pt-16">
          <div class="w-full max-w-xl">
            <div class="text-center mb-10">
              <a routerLink="/mica-scan" class="inline-flex items-center gap-2 text-slate-400 hover:text-amber transition-colors text-base mb-6">
                <span class="icon" style="font-size:16px">arrow_back</span>
                Retour à l'accueil MICA SCAN
              </a>
              <div class="w-16 h-16 bg-nuit rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-xl">
                <span class="icon text-amber icon-filled" style="font-size:28px">business</span>
              </div>
              <h1 class="heading-display text-3xl text-nuit italic mb-2">Parlez-nous de votre IMF</h1>
              <p class="text-slate-500 text-base">Étape 1 / 11 · Loi n° 2026-005 du 24 mars 2026</p>
            </div>

            <div class="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
              <form [formGroup]="idForm" (ngSubmit)="startScan()" class="space-y-5">

                <div>
                  <label class="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Nom de l'institution *</label>
                  <input type="text" formControlName="imfName" placeholder="Ex : COOPEC Nord-Lomé"
                    class="w-full px-4 py-4 border border-slate-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber transition-all" />
                </div>

                <div class="grid grid-cols-2 gap-4">
                  <div>
                    <label class="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Pays UMOA *</label>
                    <select formControlName="pays"
                      class="w-full px-4 py-4 border border-slate-200 rounded-xl text-base bg-white focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber transition-all appearance-none cursor-pointer">
                      <option value="">Sélectionner...</option>
                      @for (p of paysList; track p) { <option [value]="p">{{ p }}</option> }
                    </select>
                  </div>
                  <div>
                    <label class="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Taille IMF *</label>
                    <select formControlName="imfSize"
                      class="w-full px-4 py-4 border border-slate-200 rounded-xl text-base bg-white focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber transition-all appearance-none cursor-pointer">
                      <option value="">Sélectionner...</option>
                      <option value="small">Moins de 500 membres</option>
                      <option value="medium">500 à 2 000 membres</option>
                      <option value="large">Plus de 2 000 membres</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Email de contact *</label>
                  <div class="relative">
                    <span class="icon absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" style="font-size:18px">email</span>
                    <input type="email" formControlName="email" placeholder="direction@votre-imf.tg"
                      class="w-full pl-11 pr-4 py-4 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber transition-all" />
                  </div>
                  <p class="text-xs text-slate-400 mt-1 flex items-center gap-1">
                    <span class="icon" style="font-size:13px">info</span>
                    Votre rapport PDF sera envoyé à cette adresse
                  </p>
                </div>

                <div>
                  <label class="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                    Votre nom <span class="font-normal normal-case text-slate-300">(optionnel)</span>
                  </label>
                  <input type="text" formControlName="respondentName" placeholder="Ex : Jean Kodjo — Directeur Général"
                    class="w-full px-4 py-4 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber/30 focus:border-amber transition-all" />
                </div>

                <!-- Finance islamique — NOUVEAU V2.0 -->
                <div class="p-5 bg-amber/5 border border-amber/20 rounded-2xl">
                  <label class="block text-xs font-black text-amber uppercase tracking-widest mb-3 flex items-center gap-2">
                    <span class="icon" style="font-size:14px">mosque</span>
                    Activités de finance islamique ? *
                  </label>
                  <!-- <p class="text-xs text-slate-500 mb-4 leading-relaxed">
                    Si oui, le Domaine 9 (Titre IV, Art. 54-59, Loi n° 2026-005) s'affichera dans le questionnaire.
                  </p> -->
                  <div class="space-y-2">
                    @for (opt of fiOptions; track opt.value) {
                      <!-- <label class="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-amber/5"
                             [class.bg-amber/8]="idForm.get('financeIslamique')?.value === opt.value"
                             [class.border]="idForm.get('financeIslamique')?.value === opt.value"
                             [class.border-amber]="idForm.get('financeIslamique')?.value === opt.value">

                        <input type="radio" formControlName="financeIslamique" [value]="opt.value"
                          class="w-4 h-4 accent-amber" />
                        <span class="text-sm font-medium text-nuit">{{ opt.label }}</span>
                      </label> -->

                      <label
                        class="flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all hover:bg-amber/5"
                        [ngClass]="{
                          'bg-amber/8 border border-amber': idForm.get('financeIslamique')?.value === opt.value
                        }"
                      >
                        <input
                          type="radio"
                          formControlName="financeIslamique"
                          [value]="opt.value"
                          class="w-4 h-4 accent-amber"
                        />

                        <span class="text-sm font-medium text-nuit">
                          {{ opt.label }}
                        </span>
                      </label>
                    }
                  </div>
                </div>

                <div class="flex items-start gap-3 p-4 bg-slate-50 rounded-xl">
                  <span class="icon text-slate-400 flex-shrink-0" style="font-size:18px">lock</span>
                  <p class="text-xs text-slate-500 leading-relaxed">
                    Vos données sont confidentielles et utilisées uniquement pour générer votre rapport personnalisé. Aucune inscription ni paiement requis.
                  </p>
                </div>

                <button type="submit" [disabled]="idForm.invalid || loadingDomains()"
                  class="w-full py-4 bg-amber text-white font-black text-base rounded-xl hover:bg-amber/90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3">
                  @if (loadingDomains()) {
                    <span class="icon animate-spin" style="font-size:20px">progress_activity</span>
                    Chargement du questionnaire...
                  } @else {
                    <span class="icon" style="font-size:20px">play_arrow</span>
                    Commencer l'évaluation
                    <span class="icon" style="font-size:20px">arrow_forward</span>
                  }
                </button>
              </form>
            </div>
          </div>
        </div>
      }

      <!-- ── QUESTIONS ────────────────────────────────────── -->
      @if (phase() === 'questions' && currentQuestion()) {
        <div class="flex-1 flex flex-col">

          <!-- Header sticky -->
          <div class="bg-white border-b border-slate-100 shadow-sm sticky top-1 z-40">
            <div class="container-mica py-4">
              <div class="flex items-center justify-between gap-4 flex-wrap">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 bg-nuit rounded-xl flex items-center justify-center">
                    <span class="icon text-amber" style="font-size:18px">{{ currentDomain()?.icon }}</span>
                  </div>
                  <div>
                    <p class="font-black text-nuit text-base">{{ currentDomain()?.label }}</p>
                    <p class="text-slate-400 text-xs">
                      Domaine {{ currentDomainIdx() + 1 }}/{{ activeDomains().length }} ·
                      Question {{ currentQIdxInDomain() + 1 }}/{{ currentDomainQuestions().length }}
                    </p>
                  </div>
                </div>
                <div class="flex items-center gap-4">
                  @if (currentDomain()?.isPriority) {
                    <span class="px-3 py-1 bg-amber/10 text-amber text-xs font-black rounded-full border border-amber/20 flex items-center gap-1">
                      <span class="icon" style="font-size:12px">priority_high</span>
                      Domaine prioritaire — 20%
                    </span>
                  }
                  @if (currentDomain()?.isConditional) {
                    <span class="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-black rounded-full">
                      Finance islamique
                    </span>
                  }
                  <div class="text-right">
                    <p class="text-xs text-slate-400">Score domaine</p>
                    <p class="font-black text-nuit">{{ currentDomainScore() }} / {{ currentDomain()?.maxScore }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Question -->
          <div class="flex-1 flex items-center justify-center p-6">
            <div class="w-full max-w-2xl">
              <div class="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">

                <!-- En-tête question -->
                <div class="p-8 pb-4">
                  @if (currentQuestion()!.isCritical) {
                    <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-lg mb-5">
                      <span class="icon text-red-500" style="font-size:14px">warning</span>
                      <span class="text-red-600 text-[10px] font-black uppercase tracking-wider">Question critique</span>
                    </div>
                  }
                  <h2 class="font-bold text-nuit text-lg leading-relaxed mb-3">
                    {{ currentQuestion()!.question }}
                  </h2>
                  @if (currentQuestion()!.legalRef) {
                    <div class="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg">
                      <span class="icon text-slate-400" style="font-size:14px">gavel</span>
                      <span class="text-slate-500 text-xs font-medium">{{ currentQuestion()!.legalRef }}</span>
                    </div>
                  }
                </div>

                <!-- Options -->
                <div class="p-8 pt-4 space-y-3">
                  @for (option of currentQuestion()!.options; track option.label; let idx = $index) {
                    <label (click)="selectOption(option.score, idx)"
                      class="flex items-start gap-4 p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200"
                      [class.border-nuit]="selectedScore() !== null && selectedOptIdx() === idx"
                      [class.bg-nuit]="selectedScore() !== null && selectedOptIdx() === idx"
                      [class.border-slate-200]="selectedOptIdx() !== idx"
                      [class.hover:border-slate-300]="selectedOptIdx() !== idx">
                      <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all"
                           [class.border-amber]="selectedOptIdx() === idx"
                           [class.bg-amber]="selectedOptIdx() === idx"
                           [class.border-slate-300]="selectedOptIdx() !== idx">
                        @if (selectedOptIdx() === idx) {
                          <span class="icon text-white" style="font-size:14px">check</span>
                        }
                      </div>
                      <p class="text-base leading-relaxed flex-1"
                         [class.text-white]="selectedOptIdx() === idx"
                         [class.text-slate-600]="selectedOptIdx() !== idx">
                        {{ option.label }}
                      </p>
                      <!-- <span class="text-xs font-black flex-shrink-0 mt-0.5"
                            [class.text-amber]="selectedOptIdx() === idx"
                            [class.text-slate-300]="selectedOptIdx() !== idx">
                        {{ option.score }} pt{{ option.score > 1 ? 's' : '' }}
                      </span> -->
                    </label>
                  }
                </div>

                <!-- Navigation -->
                <div class="px-8 pb-8 flex items-center justify-between gap-4">
                  <button (click)="goBack()"
                    class="flex items-center gap-2 px-5 py-3 border border-slate-200 rounded-xl text-slate-500 font-bold text-base hover:bg-slate-50 transition-all">
                    <span class="icon" style="font-size:18px">arrow_back</span>
                    Retour
                  </button>
                  <button (click)="goNext()" [disabled]="selectedScore() === null"
                    class="flex items-center gap-2 px-7 py-3 bg-amber text-white font-black text-base rounded-xl hover:bg-amber/90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                    @if (isLastQuestion()) {
                      <span class="icon" style="font-size:18px">preview</span>
                      Prévisualiser mes réponses
                    } @else {
                      Question suivante
                      <span class="icon" style="font-size:18px">arrow_forward</span>
                    }
                  </button>
                </div>
              </div>

              <!-- Indicateur progression -->
              <div class="mt-4 text-center text-xs text-slate-400">
                {{ answeredCount() }} / {{ totalQuestions() }} questions répondues
              </div>
            </div>
          </div>
        </div>
      }

      <!-- ── PRÉVISUALISATION ────────────────────────────── -->
      @if (phase() === 'preview') {
        <div class="flex-1 p-6 pt-16 max-w-4xl mx-auto w-full mt-10">
          <div class="text-center mb-10">
            <div class="w-16 h-16 bg-amber/10 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <span class="icon text-amber" style="font-size:28px">preview</span>
            </div>
            <h1 class="heading-display text-3xl text-nuit italic mb-2">Vérifiez vos réponses</h1>
            <p class="text-slate-500 text-base max-w-lg mx-auto">
              Relisez attentivement toutes vos réponses. Vous pouvez en modifier avant de soumettre définitivement.
            </p>

            <!-- Score préliminaire -->
            <div class="inline-flex items-center gap-6 mt-6 px-8 py-4 bg-nuit rounded-2xl">
              <div>
                <p class="text-slate-400 text-xs">Score préliminaire</p>
                <p class="font-black text-white text-2xl">{{ previewScore() }} / {{ previewMaxScore() }}</p>
              </div>
              <div class="w-px h-10 bg-white/20"></div>
              <div>
                <p class="text-slate-400 text-xs">Pourcentage</p>
                <p class="font-black text-amber text-2xl">{{ previewPct() }}%</p>
              </div>
            </div>
          </div>

          <!-- Réponses par domaine -->
          @for (domain of activeDomains(); track domain.id) {
            <div class="bg-white rounded-2xl border border-slate-100 overflow-hidden mb-5 shadow-sm">
              <!-- En-tête domaine -->
              <div class="flex items-center gap-3 px-6 py-4 bg-nuit/4 border-b border-slate-100">
                <span class="icon text-amber" style="font-size:20px">{{ domain.icon }}</span>
                <h3 class="font-bold text-nuit text-base">{{ domain.label }}</h3>
                <!-- <span class="ml-auto text-xs font-bold text-slate-400">
                  {{ getDomainScoreFromAnswers(domain.code) }} / {{ domain.maxScore }} pts
                </span> -->
              </div>

              <!-- Questions du domaine -->
              @for (q of domain.questions; track q.id; let qi = $index) {
                <div class="px-6 py-4 border-b border-slate-50 last:border-0">
                  <div class="flex items-start gap-3">
                    <span class="text-xs font-black text-slate-300 flex-shrink-0 mt-1">{{ q.questionCode }}</span>
                    <div class="flex-1 min-w-0">
                      <p class="text-base text-slate-600 mb-3 leading-relaxed">{{ q.question }}</p>
                      <!-- Réponse sélectionnée -->
                      @if (getAnswer(q.questionCode); as ans) {
                          <div
                            class="flex items-center gap-3 p-3 rounded-xl"
                            [ngClass]="{
                              'bg-red-50': ans.score === 0,
                              'bg-amber/8': ans.score === 1,
                              'bg-green-50': ans.score === 2
                            }"
                          >
                          <span class="icon flex-shrink-0"
                                [class.text-red-400]="ans.score === 0"
                                [class.text-amber]="ans.score === 1"
                                [class.text-green-500]="ans.score === 2"
                                style="font-size:16px">
                            {{ ans.score === 2 ? 'check_circle' : ans.score === 1 ? 'pending' : 'cancel' }}
                          </span>
                          <p class="text-sm font-medium flex-1"
                             [class.text-red-600]="ans.score === 0"
                             [class.text-amber]="ans.score === 1"
                             [class.text-green-700]="ans.score === 2">
                            {{ q.options[ans.optionIdx]?.label ?? '—' }}
                          </p>
                          <!-- <span class="text-xs font-black flex-shrink-0"
                                [class.text-red-400]="ans.score === 0"
                                [class.text-amber]="ans.score === 1"
                                [class.text-green-500]="ans.score === 2">
                            {{ ans.score }}/2
                          </span> -->
                        </div>
                      } @else {
                        <div class="p-3 bg-slate-50 rounded-xl">
                          <p class="text-xs text-slate-400">Pas de réponse</p>
                        </div>
                      }
                    </div>
                    <!-- Bouton modifier -->
                    <button (click)="editQuestion(domain, qi)"
                      class="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 hover:border-amber hover:bg-amber/5 transition-all text-slate-400 hover:text-amber">
                      <span class="icon" style="font-size:15px">edit</span>
                    </button>
                  </div>
                </div>
              }
            </div>
          }

          <!-- Avertissement + Bouton soumettre -->
          <div class="bottom-6 flex flex-col items-center gap-4">
            <div class="bg-amber/10 border border-amber/20 rounded-2xl px-6 py-4 text-center max-w-lg">
              <p class="text-amber font-black text-base">Merci d'avoir répondu au questionnaire</p>
              <p class="text-slate-500 text-base mt-1">Une fois soumis, vos réponses seront traitées et votre rapport PDF généré instantanément.</p>
            </div>
            <div class="flex gap-4">
              <button (click)="phase.set('questions'); currentGlobalIdx.set(0)"
                class="flex items-center gap-2 px-6 py-3 border-2 border-slate-200 rounded-xl text-nuit font-bold text-base hover:border-nuit transition-all">
                <span class="icon" style="font-size:18px">arrow_back</span>
                Revenir au questionnaire
              </button>
              <button (click)="submitFinal()"
                class="flex items-center gap-2 px-8 py-3 bg-nuit text-white font-black text-base rounded-xl hover:bg-nuit/90 active:scale-[0.98] transition-all shadow-xl">
                <span class="icon" style="font-size:18px">send</span>
                Soumettre mon diagnostic
              </button>
            </div>
          </div>
        </div>
      }

      <!-- ── SOUMISSION EN COURS ─────────────────────────── -->
      @if (phase() === 'submitting') {
        <div class="flex-1 flex items-center justify-center p-6">
          <div class="text-center">
            <div class="relative w-28 h-28 mx-auto mb-10">
              <div class="absolute inset-0 bg-amber/20 rounded-full animate-ping"></div>
              <div class="relative w-28 h-28 bg-nuit rounded-3xl flex items-center justify-center shadow-2xl">
                <span class="icon text-amber animate-spin icon-filled" style="font-size:48px">analytics</span>
              </div>
            </div>
            <h2 class="heading-display text-3xl text-nuit italic mb-3">Génération du rapport...</h2>
            <p class="text-slate-500 text-lg mb-2">Analyse de vos {{ totalQuestions() }} réponses</p>
            <p class="text-slate-400 text-base">Calcul des scores · Génération PDF · Envoi par email</p>
          </div>
        </div>
      }
    </div>
  `,
})
export class ScanFormComponent implements OnInit {
  private fb     = inject(FormBuilder);
  private http   = inject(HttpClient);
  private router = inject(Router);
  private toast  = inject(ToastService);

  // ── État ─────────────────────────────────────────────────
  phase          = signal<Phase>('identification');
  loadingDomains = signal(false);
  sessionId      = signal<string | null>(null);

  // Domaines et questions chargés depuis la DB
  activeDomains  = signal<any[]>([]);
  allQuestions   = computed(() => this.activeDomains().flatMap(d => d.questions ?? []));
  totalQuestions = computed(() => this.allQuestions().length);

  // Navigation questions
  currentGlobalIdx = signal(0);

  currentQuestion = computed(() => this.allQuestions()[this.currentGlobalIdx()] ?? null);
  isLastQuestion  = computed(() => this.currentGlobalIdx() === this.allQuestions().length - 1);

  currentDomain = computed(() => {
    const q = this.currentQuestion();
    if (!q) return null;
    return this.activeDomains().find(d => d.questions?.some((qq: any) => qq.id === q.id)) ?? null;
  });

  currentDomainIdx = computed(() => {
    const d = this.currentDomain();
    return d ? this.activeDomains().indexOf(d) : 0;
  });

  currentDomainQuestions = computed(() => this.currentDomain()?.questions ?? []);

  currentQIdxInDomain = computed(() => {
    const q   = this.currentQuestion();
    const qs  = this.currentDomainQuestions();
    return qs.findIndex((qq: any) => qq.id === q?.id);
  });

  // Réponses locales — stockage complet en mémoire
  localAnswers = signal<Record<string, LocalAnswer>>({});

  selectedScore  = computed(() => {
    const q = this.currentQuestion();
    if (!q) return null;
    return this.localAnswers()[q.questionCode]?.score ?? null;
  });

  selectedOptIdx = computed(() => {
    const q = this.currentQuestion();
    if (!q) return null;
    return this.localAnswers()[q.questionCode]?.optionIdx ?? null;
  });

  answeredCount = computed(() => Object.keys(this.localAnswers()).length);

  currentDomainScore = computed(() => {
    const d = this.currentDomain();
    if (!d) return 0;
    return (d.questions ?? []).reduce((sum: number, q: any) => {
      return sum + (this.localAnswers()[q.questionCode]?.score ?? 0);
    }, 0);
  });

  globalProgress = computed(() => {
    if (this.phase() === 'identification') return 5;
    if (this.phase() === 'preview')        return 95;
    if (this.phase() === 'submitting')     return 100;
    return 10 + (this.currentGlobalIdx() / Math.max(this.totalQuestions(), 1)) * 82;
  });

  // Preview score
  previewScore = computed(() =>
    Object.values(this.localAnswers()).reduce((s, a) => s + a.score, 0)
  );
  previewMaxScore = computed(() =>
    this.activeDomains().reduce((s, d) => s + (d.maxScore ?? 0), 0)
  );
  previewPct = computed(() =>
    this.previewMaxScore() > 0 ? Math.round((this.previewScore() / this.previewMaxScore()) * 100) : 0
  );

  paysList = ['Togo','Bénin','Burkina Faso','Côte d\'Ivoire','Guinée-Bissau','Mali','Niger','Sénégal'];

  fiOptions = [
    { value: 'non',       label: 'Non — Nous n\'exerçons pas d\'activités de finance islamique' },
    { value: 'exclusive', label: 'Oui — À titre exclusif (IMF islamique)' },
    { value: 'branche',   label: 'Oui — Via une branche islamique (Art. 32f)' },
  ];

  idForm = this.fb.group({
    imfName:          ['', [Validators.required, Validators.minLength(2)]],
    pays:             ['', Validators.required],
    imfSize:          ['', Validators.required],
    email:            ['', [Validators.required, Validators.email]],
    respondentName:   [''],
    financeIslamique: ['non', Validators.required],
  });

  ngOnInit() {}

  // ── Démarrer le scan ─────────────────────────────────────

  async startScan() {
    if (this.idForm.invalid) return;
    this.loadingDomains.set(true);
    const v = this.idForm.value;

    // 1. Créer la session et charger les domaines depuis la DB
    this.http.post<{ sessionId: string }>(`${environment.apiUrl}/scan/sessions`, {
      imfName:          v.imfName,
      pays:             v.pays,
      email:            v.email,
      respondentName:   v.respondentName || undefined,
      imfSize:          v.imfSize,
      financeIslamique: v.financeIslamique,
    }).subscribe({
      next: r => {
        this.sessionId.set(r.sessionId);

        // 2. Charger les domaines+questions depuis la DB
        const hasFI = v.financeIslamique !== 'non';
        this.http.get<any[]>(`${environment.apiUrl}/scan/domains?fi=${hasFI}`)
          .subscribe({
            next: domains => {
              this.activeDomains.set(domains);
              this.currentGlobalIdx.set(0);
              this.localAnswers.set({});
              this.phase.set('questions');
              this.loadingDomains.set(false);
            },
            error: () => { this.toast.error('Erreur chargement questionnaire'); this.loadingDomains.set(false); },
          });
      },
      error: () => { this.toast.error('Erreur démarrage'); this.loadingDomains.set(false); },
    });
  }

  // ── Navigation questions ─────────────────────────────────

  selectOption(score: number, idx: number) {
    const q = this.currentQuestion();
    if (!q) return;
    this.localAnswers.update(a => ({
      ...a,
      [q.questionCode]: {
        questionCode: q.questionCode,
        domaineCode:  this.currentDomain()?.code ?? '',
        score,
        optionIdx:    idx,
      },
    }));
  }

  goNext() {
    if (this.selectedScore() === null) return;
    if (this.isLastQuestion()) {
      this.phase.set('preview');
    } else {
      this.currentGlobalIdx.update(i => i + 1);
    }
  }

  goBack() {
    if (this.currentGlobalIdx() === 0) {
      this.phase.set('identification');
    } else {
      this.currentGlobalIdx.update(i => i - 1);
    }
  }

  // ── Éditer une question depuis la prévisualisation ───────

  editQuestion(domain: any, questionIdx: number) {
    const domainStartIdx = this.activeDomains()
      .slice(0, this.activeDomains().indexOf(domain))
      .reduce((sum, d) => sum + (d.questions?.length ?? 0), 0);
    this.currentGlobalIdx.set(domainStartIdx + questionIdx);
    this.phase.set('questions');
  }

  // ── Soumission finale — UN SEUL APPEL API ───────────────

  submitFinal() {
    const sid = this.sessionId();
    if (!sid) { this.toast.error('Session expirée'); return; }

    this.phase.set('submitting');

    const responses = Object.values(this.localAnswers()).map(a => ({
      questionCode: a.questionCode,
      domaineCode:  a.domaineCode,
      score:        a.score,
    }));

    this.http.post<any>(`${environment.apiUrl}/scan/sessions/${sid}/submit`, { responses })
      .subscribe({
        next: () => {
          setTimeout(() => {
            this.router.navigate(['/mica-scan/resultats', sid]);
          }, 1500);
        },
        error: () => {
          this.toast.error('Erreur lors de la soumission. Veuillez réessayer.');
          this.phase.set('preview');
        },
      });
  }

  // ── Helpers ──────────────────────────────────────────────

  getAnswer(questionCode: string): LocalAnswer | null {
    return this.localAnswers()[questionCode] ?? null;
  }

  getDomainScoreFromAnswers(domainCode: string): number {
    return Object.values(this.localAnswers())
      .filter(a => a.domaineCode === domainCode)
      .reduce((s, a) => s + a.score, 0);
  }
}





import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { PublicApiService, PublicForumCategory } from '../../../core/services/public-api.service';
import { AuthPublicService } from '../../../core/services/auth-public.service';
import { ToastService } from '../../../core/services/toast.service';
import { SeoService } from '../../../core/services/seo.service';

@Component({
  selector: 'app-new-topic',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './new-topic.component.html',
  styleUrl: './new-topic.component.css',
})
export class NewTopicComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private api   = inject(PublicApiService);
  private auth  = inject(AuthPublicService);
  private toast = inject(ToastService);
  private seo   = inject(SeoService);
  private router = inject(Router);

  categories        = signal<PublicForumCategory[]>([]);
  categoriesLoading = signal(true);
  selectedCategory  = signal<PublicForumCategory | null>(null);
  submitting        = signal(false);

  form = this.fb.group({
    title:   ['', [Validators.required, Validators.minLength(5), Validators.maxLength(255)]],
    content: ['', [Validators.required, Validators.minLength(10)]],
  });

  toolbarBtns = [
    { label: 'Gras',     icon: '',  before: '**', after: '**' },
    { label: 'Italique', icon: '',  before: '*',  after: '*'  },
    { label: 'Titre',    icon: '',  before: '## ', after: '' },
    { label: 'Liste',    icon: 'format_list_bulleted', before: '\n- ', after: '' },
    { label: 'Code',     icon: 'code', before: '`', after: '`' },
    { label: 'Lien',     icon: 'link', before: '[texte](', after: ')' },
    { label: 'Séparateur', icon: 'horizontal_rule', before: '\n---\n', after: '' },
  ];

  ngOnInit() {
    // Rediriger si non connecté
    if (!this.auth.isLoggedIn()) {
      this.router.navigate(['/auth/connexion'], { queryParams: { redirect: '/forum/nouveau' } });
      return;
    }
    this.seo.setPage({ title: 'Nouveau sujet - Forum' });
    this.api.getForumCategories().subscribe({
      next: cats => { this.categories.set(cats); this.categoriesLoading.set(false); },
      error: () => this.categoriesLoading.set(false),
    });
  }

  selectCategory(cat: PublicForumCategory) {
    this.selectedCategory.set(cat);
  }

  insertFormat(before: string, after: string) {
    const textarea = document.querySelector('textarea') as HTMLTextAreaElement;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end   = textarea.selectionEnd;
    const selected = textarea.value.substring(start, end);
    const newVal = textarea.value.substring(0, start) + before + selected + after + textarea.value.substring(end);
    this.form.patchValue({ content: newVal });
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.submitting.set(true);
    const payload: any = {
      title:      this.form.value.title!,
      content:    this.form.value.content!,
    };
    
    // Ajouter categoryId seulement s'il y en a une de sélectionnée
    if (this.selectedCategory()) {
      payload.categoryId = this.selectedCategory()!.id;
    }

    this.api.createTopic(payload).subscribe({
      next: topic => {
        this.toast.success('Sujet publié avec succès !');
        this.router.navigate(['/forum/topic', topic.slug]);
      },
      error: () => { this.toast.error('Erreur lors de la publication'); this.submitting.set(false); },
    });
  }

  isInvalid(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }
}
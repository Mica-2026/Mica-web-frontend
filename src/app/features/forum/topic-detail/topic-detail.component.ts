import { Component, inject, signal, OnInit, Input, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { PublicApiService, PublicForumTopic } from '../../../core/services/public-api.service';
import { AuthPublicService } from '../../../core/services/auth-public.service';
import { SeoService } from '../../../core/services/seo.service';
import { ToastService } from '../../../core/services/toast.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-topic-detail',
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, ReactiveFormsModule, FormsModule],
  templateUrl: './topic-detail.component.html',
  styleUrl: './topic-detail.component.css',
})
export class TopicDetailComponent implements OnInit {
  @Input() slug!: string;
  private api   = inject(PublicApiService);
  private seo   = inject(SeoService);
  private toast = inject(ToastService);
  private fb    = inject(FormBuilder);
  auth          = inject(AuthPublicService);
  router        = inject(Router);

  topic          = signal<PublicForumTopic | null>(null);
  posts          = signal<any[]>([]);
  loading        = signal(true);
  postsLoading   = signal(true);
  submitting     = signal(false);
  postsPage      = signal(1);
  postsTotalPages = signal(1);
  quotedPost     = signal<any | null>(null);
  likedPostIds   = signal<Set<string>>(new Set());
  // Abonnement
  isSubscribed = signal(false);
  subscribing  = signal(false);

  // Edition
  editingPostId = signal<string | null>(null);
  editContent   = signal('');
  savingEdit    = signal(false);

  // Deletion
  deletingPostId = signal<string | null>(null);

  replyForm = this.fb.group({
    content: ['', [Validators.required, Validators.minLength(5)]],
  });

  ngOnInit() {
    this.api.getTopicBySlug(this.slug).subscribe({
      next: t => {
        this.topic.set(t);
        this.loading.set(false);
        this.seo.setPage({ title: t.title, description: t.content.slice(0, 160) });
        this.loadPosts(1);
      },
      error: () => this.loading.set(false),
    });
  }

  loadPosts(page: number) {
    const topic = this.topic();
    if (!topic) return;
    this.postsLoading.set(true);
    this.postsPage.set(page);
    this.api.getTopicPosts(topic.id, page).subscribe({
      next: r => {
        this.posts.set(r.data);
        this.postsTotalPages.set(r.pages);
        this.postsLoading.set(false);
      },
      error: () => this.postsLoading.set(false),
    });
  }

  submitReply() {
    if (this.replyForm.invalid || !this.topic()) return;
    this.submitting.set(true);
    const payload: any = { content: this.replyForm.value.content };
    if (this.quotedPost()) payload.quotedPostId = this.quotedPost()!.id;

    this.api.createTopicPost(this.topic()!.id, payload).subscribe({
      next: post => {
        this.toast.success('Réponse publiée');
        this.replyForm.reset();
        this.quotedPost.set(null);
        this.submitting.set(false);
        this.loadPosts(this.postsPage());
      },
      error: () => this.submitting.set(false),
    });
  }

  likePost(post: any) {
    if (!this.auth.isLoggedIn()) { this.toast.info('Connectez-vous pour liker'); return; }
    this.api.likePost(post.id).subscribe({
      next: r => {
        this.posts.update(list => list.map(p => p.id === post.id ? { ...p, likeCount: r.likeCount } : p));
        const ids = new Set(this.likedPostIds());
        r.liked ? ids.add(post.id) : ids.delete(post.id);
        this.likedPostIds.set(ids);
      },
    });
  }

  isLiked(postId: string): boolean { return this.likedPostIds().has(postId); }

  quotePost(post: any) {
    this.quotedPost.set(post);
    document.querySelector('textarea')?.focus();
    document.querySelector('textarea')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  reportPost(postId: string) {
    if (!this.auth.isLoggedIn()) return;
    const reason = prompt('Raison du signalement :');
    if (!reason) return;
    this.api.reportPost({ targetType: 'post', targetId: postId, reason }).subscribe({
      next: () => this.toast.success('Signalement envoyé')
    });
  }

  // ─── Abonnement au topic ──────────────────────────────────
  toggleSubscribe() {
    if (!this.auth.isLoggedIn()) { this.toast.info('Connectez-vous pour vous abonner'); return; }
    this.subscribing.set(true);
    this.api.subscribeToTopic(this.topic()!.id).subscribe({
      next: r => {
        this.isSubscribed.set(r.subscribed);
        this.toast.success(r.subscribed ? 'Abonné aux notifications' : 'Désabonné des notifications');
        this.subscribing.set(false);
      },
      error: () => this.subscribing.set(false),
    });
  }

  // ─── Modifier son propre post ─────────────────────────────
  startEdit(post: any) {
    this.editingPostId.set(post.id);
    this.editContent.set(post.content.replace(/<[^>]*>/g, '')); // strip HTML basique
  }

  cancelEdit() { this.editingPostId.set(null); this.editContent.set(''); }

  saveEdit() {
    if (!this.editingPostId() || !this.editContent().trim()) return;
    this.savingEdit.set(true);
    this.api.editPost(this.editingPostId()!, { content: this.editContent() }).subscribe({
      next: updated => {
        this.posts.update(list => list.map(p => p.id === updated.id ? updated : p));
        this.toast.success('Post modifié');
        this.cancelEdit();
        this.savingEdit.set(false);
      },
      error: () => this.savingEdit.set(false),
    });
  }

  // ─── Supprimer son propre post ────────────────────────────
  deletePost(postId: string) {
    if (!confirm('Supprimer ce post ?')) return;
    this.deletingPostId.set(postId);
    this.api.deletePost(postId).subscribe({
      next: () => {
        this.posts.update(list => list.filter(p => p.id !== postId));
        this.toast.success('Post supprimé');
        this.deletingPostId.set(null);
      },
      error: () => this.deletingPostId.set(null),
    });
  }

  // ─── Supprimer son propre topic ───────────────────────────
  deleteTopic() {
    if (!confirm('Supprimer ce sujet et tous ses posts ?')) return;
    this.api.deleteTopic(this.topic()!.id).subscribe({
      next: () => { this.toast.success('Sujet supprimé'); this.router.navigate(['/forum']); },
    });
  }

  isMyPost(post: any): boolean {
    return this.auth.currentUser()?.id === post.authorId;
  }

  isMyTopic(): boolean {
    return this.auth.currentUser()?.id === this.topic()?.author?.id;
  }
}
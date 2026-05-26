import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';


// Réexporte les modèles du domaine public
export interface PublicArticle {
  id: string; title: string; slug: string; excerpt?: string;
  content: string; coverImage?: string; coverImageAlt?: string;
  category?: { id: string; name: string; slug: string };
  author?: { firstName: string; lastName: string };
  tags: { id: string; name: string; slug: string }[];
  viewCount: number; publishedAt: string; createdAt: string;
  metaTitle?: string; metaDescription?: string; ogImage?: string;
}
export interface PublicProject {
  id: string; title: string; slug: string; client?: string;
  description: string; results?: string; sector?: string;
  projectDate?: string; images: string[]; coverImage?: string;
  coverImageAlt?: string; sortOrder: number;
}
export interface PublicService {
  id: string; title: string; slug: string;
  shortDescription: string; fullDescription: string;
  benefits?: string[]; icon?: string;
  coverImage?: string; ctaLabel?: string; ctaUrl?: string;
  sortOrder: number;
}
export interface PublicForumTopic {
  id: string; title: string; slug: string; content: string;
  status: string; isPinned: boolean;
  category: { id: string; name: string; slug: string };
  author: { id: string; firstName: string; lastName: string; avatar?: string };
  replyCount: number; viewCount: number; lastPostAt?: string; createdAt: string;
}
export interface PublicForumCategory {
  id: string; name: string; slug: string; description?: string;
  icon?: string; topicCount: number; postCount: number;
  children?: PublicForumCategory[];
}
export interface PublicSettings {
  whatsapp_message?: string;
  academy_url?: string;
  facebook_url?: string;
  twitter_url?: string;
  linkedin_url?: string;
  youtube_url?: string;
  footer_address?: string;
  footer_phone?: string;
  footer_email?: string;
  whatsapp_number?: string;
}

@Injectable({ providedIn: 'root' })
export class PublicApiService {
  private http = inject(HttpClient);
  private api  = environment.apiUrl;


  getScanCounter(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${this.api}/scan/counter`);
  }

  // ── Settings publics ────────────────────────────────────
  getSettings(): Observable<PublicSettings> {
    return this.http.get<PublicSettings>(`${this.api}/settings/public`);
  }

  // ── SEO ────────────────────────────────────────────────
  getSeo(pageKey: string) {
    return this.http.get<any>(`${this.api}/seo/${pageKey}`);
  }

  // ── Articles ────────────────────────────────────────────
  getArticles(params: { page?: number; limit?: number; search?: string; categoryId?: string; tag?: string } = {}) {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined) p = p.set(k, String(v)); });
    return this.http.get<any>(`${this.api}/news`, { params: p });
  }

  getArticleBySlug(slug: string) {
    return this.http.get<PublicArticle>(`${this.api}/news/${slug}`);
  }

  getRelatedArticles(id: string) {
    return this.http.get<PublicArticle[]>(`${this.api}/news/${id}/related`);
  }

  getCategories() {
    return this.http.get<any[]>(`${this.api}/news/categories`);
  }

  getTags() {
    return this.http.get<any[]>(`${this.api}/news/tags`);
  }

  // ── Portfolio ───────────────────────────────────────────
  getProjects(params: { page?: number; limit?: number; sector?: string } = {}) {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => { if (v) p = p.set(k, String(v)); });
    return this.http.get<any>(`${this.api}/portfolio`, { params: p });
  }

  getProjectBySlug(slug: string) {
    return this.http.get<PublicProject>(`${this.api}/portfolio/${slug}`);
  }

  getSectors() {
    return this.http.get<string[]>(`${this.api}/portfolio/sectors`);
  }

  // ── Services ────────────────────────────────────────────
  getServices() {
    return this.http.get<PublicService[]>(`${this.api}/services`);
  }

  getServiceBySlug(slug: string) {
    return this.http.get<PublicService>(`${this.api}/services/${slug}`);
  }

  getServicesByType(type: 'entreprise' | 'microfinance' | 'general') {
    return this.http.get<PublicService[]>(`${this.api}/services/type/${type}`);
  }

  getServicesUntyped() {
    return this.http.get<PublicService[]>(`${this.api}/services/untyped`);
  }

  getServicesTypesSummary() {
    return this.http.get<{ entreprise: number; microfinance: number; general: number; untyped: number }>(
      `${this.api}/services/types/summary`
    );
  }

  // ── Forum ───────────────────────────────────────────────
  getForumCategories() {
    return this.http.get<PublicForumCategory[]>(`${this.api}/forum/categories`);
  }

  getTopics(params: { page?: number; limit?: number; categoryId?: string; search?: string } = {}) {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined) p = p.set(k, String(v)); });
    return this.http.get<any>(`${this.api}/forum/topics`, { params: p });
  }

  getTopicBySlug(slug: string) {
    return this.http.get<PublicForumTopic>(`${this.api}/forum/topics/${slug}`);
  }

  getTopicPosts(topicId: string, page = 1) {
    const params = new HttpParams().set('page', page).set('limit', 20);
    return this.http.get<any>(`${this.api}/forum/topics/${topicId}/posts`, { params });
  }

  getRecentTopics(limit = 5) {
    return this.http.get<PublicForumTopic[]>(`${this.api}/forum/recent?limit=${limit}`);
  }

  // ── Forum - Opérations authentifiées ────────────────────
  createTopicPost(topicId: string, payload: any) {
    return this.http.post<any>(`${this.api}/forum/topics/${topicId}/posts`, payload);
  }

  likePost(postId: string) {
    return this.http.post<any>(`${this.api}/forum/posts/${postId}/like`, {});
  }

  reportPost(payload: { targetType: string; targetId: string; reason: string }) {
    return this.http.post(`${this.api}/forum/reports`, payload);
  }

  subscribeToTopic(topicId: string) {
    return this.http.post<{ subscribed: boolean }>(`${this.api}/forum/topics/${topicId}/subscribe`, {});
  }

  editPost(postId: string, payload: { content: string }) {
    return this.http.put<any>(`${this.api}/forum/posts/${postId}`, payload);
  }

  deletePost(postId: string) {
    return this.http.delete(`${this.api}/forum/posts/${postId}`);
  }

  deleteTopic(topicId: string) {
    return this.http.delete(`${this.api}/forum/topics/${topicId}`);
  }

  createTopic(payload: { title: string; content: string; categoryId: string }) {
    return this.http.post<any>(`${this.api}/forum/topics`, payload);
  }

  // ── Newsletter ──────────────────────────────────────────
  subscribe(payload: { email: string; firstName?: string }) {
    return this.http.post<{ message: string }>(`${this.api}/newsletter/subscribe`, payload);
  }

  // ── Contact ─────────────────────────────────────────────
  sendContact(payload: any) {
    return this.http.post<{ message: string }>(`${this.api}/contact`, payload);
  }
}
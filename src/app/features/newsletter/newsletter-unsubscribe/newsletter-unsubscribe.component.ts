import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-newsletter-unsubscribe',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './newsletter-unsubscribe.component.html',
  styleUrl: './newsletter-unsubscribe.component.css',
})
export class NewsletterUnsubscribeComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private http  = inject(HttpClient);

  loading      = signal(true);
  confirmed    = signal(false);
  success      = signal(false);
  unsubscribing = signal(false);
  resubEmail   = '';
  resubbing    = signal(false);
  resubSuccess = signal(false);
  private token = '';

  ngOnInit() {
    this.token = this.route.snapshot.queryParams['token'] ?? '';
    if (!this.token) { this.loading.set(false); return; }
    this.loading.set(false); // Montrer la page de confirmation
  }

  confirmUnsubscribe() {
    this.unsubscribing.set(true);
    this.http.get<{ message: string }>(`${environment.apiUrl}/newsletter/unsubscribe?token=${this.token}`)
      .subscribe({
        next: () => { this.confirmed.set(true); this.success.set(true); this.unsubscribing.set(false); },
        error: () => { this.confirmed.set(true); this.success.set(false); this.unsubscribing.set(false); },
      });
  }

  resubscribe() {
    if (!this.resubEmail) return;
    this.resubbing.set(true);
    this.http.post(`${environment.apiUrl}/newsletter/subscribe`, { email: this.resubEmail })
      .subscribe({
        next: () => { this.resubSuccess.set(true); this.resubbing.set(false); },
        error: () => this.resubbing.set(false),
      });
  }
}
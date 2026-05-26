import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-newsletter-confirm',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './newsletter-confirm.component.html',
  styleUrl: './newsletter-confirm.component.css',
})
export class NewsletterConfirmComponent implements OnInit {
  private route  = inject(ActivatedRoute);
  private http   = inject(HttpClient);

  loading = signal(true);
  success = signal(false);

  benefits = [
    { icon: 'article',    label: 'Actualités MICA' },
    { icon: 'school',     label: 'Formations' },
    { icon: 'trending_up',label: 'Conseils business' },
  ];

  ngOnInit() {
    const token = this.route.snapshot.queryParams['token'];
    if (!token) { this.loading.set(false); return; }

    this.http.get<{ message: string }>(`${environment.apiUrl}/newsletter/confirm?token=${token}`)
      .subscribe({
        next: () => { this.success.set(true); this.loading.set(false); },
        error: () => { this.loading.set(false); },
      });
  }
}
import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthPublicService } from '../../../core/services/auth-public.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './verify-email.component.html',
  styleUrl: './verify-email.component.css',
})
export class VerifyEmailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private auth  = inject(AuthPublicService);
  loading = signal(true);
  success = signal(false);

  ngOnInit() {
    const token = this.route.snapshot.queryParams['token'];
    if (!token) { this.loading.set(false); return; }
    this.auth.verifyEmail(token).subscribe({
      next: () => { this.success.set(true); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
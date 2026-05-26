import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { AuthPublicService } from '../../../core/services/auth-public.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private fb      = inject(FormBuilder);
  private auth    = inject(AuthPublicService);
  private router  = inject(Router);
  private route   = inject(ActivatedRoute);
  private toast   = inject(ToastService);

  loading  = signal(false);
  show2FA  = signal(false);
  showPwd  = signal(false);
  errorMsg = signal('');

  form = this.fb.group({
    email:    ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    totpCode: [''],
  });

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');
    const { email, password, totpCode } = this.form.value;
    this.auth.login({ email: email!, password: password!, totpCode: totpCode || '' }).subscribe({
      next: () => {
        this.toast.success('Bienvenue sur MICA !');
        const redirect = this.route.snapshot.queryParams['redirect'] ?? '/';
        this.router.navigateByUrl(redirect);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err.error?.message ?? 'Erreur lors de la connexion';
        if (msg.includes('2FA') || msg.includes('TOTP')) {
          this.show2FA.set(true);
          this.errorMsg.set('Entrez votre code d\'authentification à 6 chiffres.');
        } else {
          this.errorMsg.set(msg || 'Identifiants invalides');
          this.toast.error(msg || 'Identifiants invalides');
        }
      },
    });
  }
}
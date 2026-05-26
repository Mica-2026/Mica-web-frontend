import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { AuthPublicService } from '../../../core/services/auth-public.service';

function passwordMatch(control: AbstractControl) {
  const pwd     = control.get('newPassword')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return pwd === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrl: './reset-password.component.css',
})
export class ResetPasswordComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private auth  = inject(AuthPublicService);
  private route = inject(ActivatedRoute);

  loading    = signal(false);
  success    = signal(false);
  showPwd    = signal(false);
  tokenValid = signal(true);
  private token = '';

  form = this.fb.group({
    newPassword:     ['', [Validators.required, Validators.minLength(12),
                           Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)]],
    confirmPassword: ['', Validators.required],
  }, { validators: passwordMatch });

  pwdStrength = () => {
    const p = this.form.get('newPassword')?.value ?? '';
    let s = 0;
    if (p.length >= 8)  s++;
    if (p.length >= 12) s++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) s++;
    if (/[@$!%*?&]/.test(p)) s++;
    return s;
  };

  ngOnInit() {
    this.token = this.route.snapshot.queryParams['token'] ?? '';
    if (!this.token) this.tokenValid.set(false);
  }

  onSubmit() {
    if (this.form.invalid || !this.token) return;
    this.loading.set(true);
    this.auth.resetPassword(this.token, this.form.value.newPassword!).subscribe({
      next: () => { this.success.set(true); this.loading.set(false); },
      error: (err) => {
        if (err.status === 400) this.tokenValid.set(false);
        this.loading.set(false);
      },
    });
  }
}
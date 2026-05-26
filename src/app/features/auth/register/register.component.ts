import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthPublicService } from '../../../core/services/auth-public.service';
import { ToastService } from '../../../core/services/toast.service';

function passwordMatch(control: AbstractControl) {
  const pwd = control.get('password')?.value;
  const confirm = control.get('confirmPassword')?.value;
  return pwd === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb    = inject(FormBuilder);
  private auth  = inject(AuthPublicService);
  private toast = inject(ToastService);

  loading  = signal(false);
  showPwd  = signal(false);
  success  = signal(false);

  form = this.fb.group({
    firstName:      ['', [Validators.required, Validators.minLength(2)]],
    lastName:       ['', [Validators.required, Validators.minLength(2)]],
    email:          ['', [Validators.required, Validators.email]],
    password:       ['', [Validators.required, Validators.minLength(12),
                          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
                    ]],
    confirmPassword:['', Validators.required],
    acceptTerms:    [false, Validators.requiredTrue],
  }, { validators: passwordMatch });

  pwdStrength = () => {
    const p = this.form.get('password')?.value ?? '';
    let s = 0;
    if (p.length >= 8)  s++;
    if (p.length >= 12) s++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) s++;
    if (/[@$!%*?&]/.test(p)) s++;
    return s;
  };

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    const { firstName, lastName, email, password } = this.form.value;
    this.auth.register({ firstName: firstName!, lastName: lastName!, email: email!, password: password! }).subscribe({
      next: () => { this.success.set(true); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
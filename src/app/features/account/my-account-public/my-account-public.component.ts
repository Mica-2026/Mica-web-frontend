import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthPublicService } from '../../../core/services/auth-public.service';
import { ToastService } from '../../../core/services/toast.service';
import { SeoService } from '../../../core/services/seo.service';
import { environment } from '../../../../environments/environment';

function pwdMatch(c: AbstractControl) {
  return c.get('newPassword')?.value === c.get('confirm')?.value ? null : { mismatch: true };
}

type Tab = 'profile' | 'password' | 'activity';

@Component({
  selector: 'app-my-account-public',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './my-account-public.component.html',
  styleUrl: './my-account-public.component.css',
})
export class MyAccountPublicComponent implements OnInit {
  private fb    = inject(FormBuilder);
  private http  = inject(HttpClient);
  private toast = inject(ToastService);
  private seo   = inject(SeoService);
  auth          = inject(AuthPublicService);

  activeTab    = signal<Tab>('profile');
  profileSaving = signal(false);
  pwdSaving     = signal(false);
  pwdSuccess    = signal(false);
  pwdError      = signal('');
  showCurrent   = signal(false);
  showNew       = signal(false);

  initials = computed(() => {
    const u = this.auth.currentUser();
    if (!u) return 'M';
    return (u.firstName[0] + u.lastName[0]).toUpperCase();
  });

  activityStats = computed(() => [
    { icon: 'forum',          label: 'Posts forum',  value: this.auth.currentUser()?.forumPostCount ?? 0 },
    { icon: 'calendar_today', label: 'Membre depuis', value: this.auth.currentUser()?.createdAt ? new Date(this.auth.currentUser()!.createdAt).getFullYear() : '-' },
    { icon: 'verified_user',  label: '2FA',           value: this.auth.currentUser()?.isTwoFactorEnabled ? 'Active' : 'Inactive' },
  ]);

  tabs = [
    { key: 'profile'  as Tab, label: 'Profil',    icon: 'person' },
    { key: 'password' as Tab, label: 'Sécurité',  icon: 'lock' },
    { key: 'activity' as Tab, label: 'Activité',  icon: 'bar_chart' },
  ];

  profileForm = this.fb.group({
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName:  ['', [Validators.required, Validators.minLength(2)]],
    email:     ['', [Validators.required, Validators.email]],
    bio:       [''],
  });

  pwdForm = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword:     ['', [Validators.required, Validators.minLength(12),
                           Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)]],
    confirm:         ['', Validators.required],
  }, { validators: pwdMatch });

  pwdStrength(): number {
    const p = this.pwdForm.get('newPassword')?.value ?? '';
    let s = 0;
    if (p.length >= 8)  s++;
    if (p.length >= 12) s++;
    if (/[A-Z]/.test(p) && /[0-9]/.test(p)) s++;
    if (/[@$!%*?&]/.test(p)) s++;
    return s;
  }

  ngOnInit() {
    this.seo.setPage({ title: 'Mon compte' });
    const u = this.auth.currentUser();
    if (u) {
      this.profileForm.patchValue({
        firstName: u.firstName,
        lastName:  u.lastName,
        email:     u.email,
        bio:       (u as any).bio ?? '',
      });
    }
  }

  saveProfile() {
    if (this.profileForm.invalid) return;
    this.profileSaving.set(true);
    this.http.put<any>(`${environment.apiUrl}/users/me`, this.profileForm.value).subscribe({
      next: updated => {
        this.auth.currentUser.set(updated);
        this.toast.success('Profil mis à jour');
        this.profileSaving.set(false);
      },
      error: () => this.profileSaving.set(false),
    });
  }

  savePassword() {
    if (this.pwdForm.invalid) return;
    this.pwdSaving.set(true);
    this.pwdError.set('');
    this.http.put(`${environment.apiUrl}/users/me`, {
      password:        this.pwdForm.value.newPassword,
      currentPassword: this.pwdForm.value.currentPassword,
    }).subscribe({
      next: () => { this.pwdSuccess.set(true); this.pwdSaving.set(false); },
      error: err => { this.pwdError.set(err.error?.message || 'Mot de passe actuel incorrect'); this.pwdSaving.set(false); },
    });
  }
}
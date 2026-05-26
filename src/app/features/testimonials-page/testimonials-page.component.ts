import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { SeoService } from '../../core/services/seo.service';
import { RevealDirective } from '../../shared/animations/scroll-reveal.directive';
import { environment } from '../../../environments/environment';

interface Testimonial {
  id: string;
  content: string;
  authorName: string;
  authorRole: string;
  authorCompany: string;
  authorAvatar: string;
  rating: number;
}

@Component({
  selector: 'app-testimonials-page',
  standalone: true,
  imports: [CommonModule, RouterLink, RevealDirective],
  templateUrl: './testimonials-page.component.html',
  styleUrl: './testimonials-page.component.css',
})
export class TestimonialsPageComponent implements OnInit {
  private http = inject(HttpClient);
  private seo  = inject(SeoService);

  testimonials = signal<Testimonial[]>([]);
  loading      = signal(true);

  stats = [
    { value: '120+', label: 'clients accompagnés' },
    { value: '98%',  label: 'taux de satisfaction' },
    { value: '8',    label: 'pays en Afrique' },
    { value: '15+',  label: 'années d\'expérience' },
  ];

  ngOnInit() {
    this.seo.setPage({
      title:       'Références - MICA Consult & Services',
      description: 'Découvrez les témoignages de nos clients - dirigeants et décideurs qui font confiance à MICA pour transformer leur vision en réalité.',
    });
    this.http.get<Testimonial[]>(`${environment.apiUrl}/testimonials`)
      .subscribe({
        next: t => { this.testimonials.set(t); this.loading.set(false); },
        error: () => this.loading.set(false),
      });
  }

  avatarBg(i: number): string {
    return ['#1B263B', '#E68A00', '#FF671F', '#0ea5e9', '#8b5cf6', '#16a34a'][i % 6];
  }
}
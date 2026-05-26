import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SeoService } from '../../core/services/seo.service';

@Component({
  selector: 'app-legal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './legal.component.html',
  styleUrl: './legal.component.css',
})
export class LegalComponent implements OnInit {
  private seo = inject(SeoService);
  ngOnInit() { this.seo.setPage({ title: 'Mentions légales' }); }
}
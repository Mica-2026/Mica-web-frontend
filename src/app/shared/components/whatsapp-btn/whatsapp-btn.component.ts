import { Component, inject, signal, OnInit } from '@angular/core';
import { PublicApiService } from '../../../core/services/public-api.service';

@Component({
  selector: 'app-whatsapp-btn',
  standalone: true,
  templateUrl: './whatsapp-btn.component.html',
  styleUrl: './whatsapp-btn.component.css',
})
export class WhatsappBtnComponent implements OnInit {
  private api = inject(PublicApiService);
  waUrl = signal<string | null>(null);

  ngOnInit() {
    this.api.getSettings().subscribe(s => {
      if (s?.whatsapp_number) {
        const number = s.whatsapp_number.replace(/\D/g, '');
        const message = encodeURIComponent(s.whatsapp_message ?? 'Bonjour, je souhaite des informations sur vos services.');
        this.waUrl.set(`https://wa.me/${number}?text=${message}`);
      }
    });
  }
}
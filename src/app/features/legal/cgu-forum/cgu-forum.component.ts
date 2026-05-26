import { Component, OnInit, inject } from '@angular/core';
import { SeoService } from '../../../core/services/seo.service';

@Component({
  selector: 'app-cgu-forum',
  standalone: true,
  templateUrl: './cgu-forum.component.html',
  styleUrl: './cgu-forum.component.css',
})
export class CguForumComponent implements OnInit {
  private seo = inject(SeoService);
  ngOnInit() { this.seo.setPage({ title: 'CGU Forum' }); }
}
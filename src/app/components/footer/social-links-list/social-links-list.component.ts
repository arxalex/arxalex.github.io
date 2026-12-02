import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';

@Component({
  selector: 'app-social-links-list',
  templateUrl: './social-links-list.component.html',
  styleUrl: './social-links-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SocialLinksListComponent {
  private readonly http = inject(HttpClient);
  readonly socialLinks = signal<SocialLink[]>([]);

  constructor() {
    this.http.get<SocialLink[]>('/social-links.json')
      .subscribe(data => this.socialLinks.set(data));
  }
}

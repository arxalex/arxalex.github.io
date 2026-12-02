import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {SocialLinksListComponent} from './social-links-list/social-links-list.component';
import {LanguageService} from '../../services/language.service';

@Component({
  selector: 'app-footer',
  imports: [SocialLinksListComponent, RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FooterComponent {
  readonly i18n = inject(LanguageService);
  year: number = new Date().getFullYear();
}

import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {LanguageService} from '../../services/language.service';

@Component({
  selector: 'app-offer',
  imports: [RouterLink],
  templateUrl: './offer-page.component.html',
  styleUrl: './offer-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OfferPage {
  readonly i18n = inject(LanguageService);
}

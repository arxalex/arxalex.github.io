import {ChangeDetectionStrategy, Component, Input, inject} from '@angular/core';
import {AppPreviewModel} from './app-preview.model';
import {ButtonsInline} from '../../buttons-inline/buttons-inline.component';
import {LanguageService} from '../../../../services/language.service';

@Component({
  selector: 'app-preview',
  imports: [ButtonsInline],
  templateUrl: './app-preview.component.html',
  styleUrl: './app-preview.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppPreviewComponent {
  @Input() appPreviewModel!: AppPreviewModel;
  @Input() priority = false;
  readonly i18n = inject(LanguageService);

  get primaryLink(): string | null {
    return this.appPreviewModel?.buttons?.[0]?.link ?? null;
  }
}

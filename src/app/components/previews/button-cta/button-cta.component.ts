import {ChangeDetectionStrategy, Component, Input, inject} from '@angular/core';
import {ButtonModel, ButtonType} from './button.model';
import {LanguageService} from '../../../services/language.service';

@Component({
  selector: 'app-button-cta',
  imports: [],
  templateUrl: './button-cta.component.html',
  styleUrl: './button-cta.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ButtonCta {
  @Input() button!: ButtonModel;
  readonly i18n = inject(LanguageService);
  protected readonly ButtonType = ButtonType;
}

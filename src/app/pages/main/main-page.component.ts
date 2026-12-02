import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {AppsGridComponent} from '../../components/previews/apps-grid/apps-grid.component';
import {Carousel} from '../../components/previews/carousel/carousel.component';
import {LanguageService} from '../../services/language.service';

@Component({
  selector: 'app-main',
  imports: [AppsGridComponent, Carousel],
  templateUrl: './main-page.component.html',
  styleUrl: './main-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MainPage {
  readonly i18n = inject(LanguageService);
}

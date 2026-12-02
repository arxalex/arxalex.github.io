import {ChangeDetectionStrategy, Component, effect, inject, signal} from '@angular/core';
import {AppPreviewComponent} from './app-preview/app-preview.component';
import {AppPreviewModel} from './app-preview/app-preview.model';
import {HttpClient} from '@angular/common/http';
import {LanguageService} from '../../../services/language.service';

@Component({
  selector: 'app-apps-grid',
  imports: [AppPreviewComponent],
  templateUrl: './apps-grid.component.html',
  styleUrl: './apps-grid.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppsGridComponent {
  private readonly http = inject(HttpClient);
  private readonly i18n = inject(LanguageService);
  readonly appPreviewModels = signal<AppPreviewModel[]>([]);

  constructor() {
    effect(() => {
      const url = this.i18n.lang() === 'uk' ? '/apps.uk.json' : '/apps.json';
      this.http.get<AppPreviewModel[]>(url)
        .subscribe(data => this.appPreviewModels.set(data));
    });
  }
}

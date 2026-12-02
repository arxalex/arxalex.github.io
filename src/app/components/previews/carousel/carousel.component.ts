import {isPlatformBrowser} from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  PLATFORM_ID,
  afterNextRender,
  effect,
  inject,
  signal
} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {CarouselItem} from './carousel-item/carousel-item.component';
import {CarouselItemModel} from './carousel-item/carousel-item.model';
import {LanguageService} from '../../../services/language.service';

@Component({
  selector: 'app-carousel',
  imports: [CarouselItem],
  templateUrl: './carousel.component.html',
  styleUrl: './carousel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Carousel implements OnDestroy {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);
  readonly i18n = inject(LanguageService);

  readonly carouselItems = signal<CarouselItemModel[]>([]);
  readonly activeIndex = signal(0);

  private timer: ReturnType<typeof setInterval> | null = null;
  private paused = false;

  private readonly onVisibilityChange = () => {
    if (document.hidden) {
      this.stopAuto();
    } else {
      this.startAuto();
    }
  };

  constructor() {
    effect(() => {
      const url = this.i18n.lang() === 'uk' ? '/featured.uk.json' : '/featured.json';
      this.http.get<CarouselItemModel[]>(url).subscribe(data => {
        this.carouselItems.set(data);
        if (this.activeIndex() >= data.length) {
          this.activeIndex.set(0);
        }
      });
    });

    afterNextRender(() => {
      document.addEventListener('visibilitychange', this.onVisibilityChange);
      this.startAuto();
    });
  }

  ngOnDestroy(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.stopAuto();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }

  prev(): void {
    const len = this.carouselItems().length;
    if (!len) return;
    this.activeIndex.set((this.activeIndex() - 1 + len) % len);
    this.restartAuto();
  }

  next(): void {
    const len = this.carouselItems().length;
    if (!len) return;
    this.activeIndex.set((this.activeIndex() + 1) % len);
    this.restartAuto();
  }

  goTo(index: number): void {
    this.activeIndex.set(index);
    this.restartAuto();
  }

  setPaused(value: boolean): void {
    this.paused = value;
  }

  private startAuto(): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      const len = this.carouselItems().length;
      if (!this.paused && len > 1) {
        this.activeIndex.set((this.activeIndex() + 1) % len);
      }
    }, 5500);
  }

  private stopAuto(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private restartAuto(): void {
    this.stopAuto();
    this.startAuto();
  }
}

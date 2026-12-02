import {DOCUMENT, isPlatformBrowser} from '@angular/common';
import {Injectable, PLATFORM_ID, computed, effect, inject, signal} from '@angular/core';
import {Meta, Title} from '@angular/platform-browser';

export type Lang = 'en' | 'uk';

interface Translations {
  siteTitle: string;
  siteDescription: string;
  featuredLabel: string;
  appsLabel: string;
  prevFeatured: string;
  nextFeatured: string;
  showPrefix: string;
  openPrefix: string;
  githubAria: string;
  appStoreAria: string;
  playMarketAria: string;
  switchLangAria: string;
  navApps: string;
  navAbout: string;
  navOffer: string;
  aboutHeading: string;
  aboutLead: string;
  aboutBody: string;
  aboutContactLabel: string;
  tags: Record<string, string>;
}

const DICTIONARY: Record<Lang, Translations> = {
  en: {
    siteTitle: 'Arxalex — Web & Mobile Apps',
    siteDescription: 'Minimalist showcase of web and mobile applications built by Arxalex, including FlatWire, Старшина+, priceapp, pharminal, and utility web apps.',
    featuredLabel: 'Featured applications',
    appsLabel: 'All applications',
    prevFeatured: 'Previous featured app',
    nextFeatured: 'Next featured app',
    showPrefix: 'Show',
    openPrefix: 'Open',
    githubAria: 'View source on GitHub',
    appStoreAria: 'Download on the App Store',
    playMarketAria: 'Get it on Google Play',
    switchLangAria: 'Switch language',
    navApps: 'Apps',
    navAbout: 'About',
    navOffer: 'Public Offer',
    aboutHeading: 'About',
    aboutLead: 'Oleksandr Yushchenko — independent software engineer building simple, practical web and mobile apps.',
    aboutBody: 'This site is a minimal directory of products and tools I build — from engineering planners and inventory systems to everyday mobile utilities and party games. No clutter, just apps.',
    aboutContactLabel: 'Contact',
    tags: {
      featured: 'featured',
      popular: 'popular',
      new: 'new'
    }
  },
  uk: {
    siteTitle: 'Arxalex — Веб та мобільні застосунки',
    siteDescription: 'Мінімалістичний каталог веб та мобільних застосунків від Arxalex: FlatWire, Старшина+, priceapp, pharminal та інші.',
    featuredLabel: 'Рекомендовані застосунки',
    appsLabel: 'Усі застосунки',
    prevFeatured: 'Попередній рекомендований застосунок',
    nextFeatured: 'Наступний рекомендований застосунок',
    showPrefix: 'Показати',
    openPrefix: 'Відкрити',
    githubAria: 'Код на GitHub',
    appStoreAria: 'Завантажити в App Store',
    playMarketAria: 'Завантажити в Google Play',
    switchLangAria: 'Змінити мову',
    navApps: 'Застосунки',
    navAbout: 'Про мене',
    navOffer: 'Публічна оферта',
    aboutHeading: 'Про мене',
    aboutLead: 'Олександр Ющенко — незалежний розробник, який створює прості та практичні веб і мобільні застосунки.',
    aboutBody: 'Цей сайт — мінімалістичний каталог моїх продуктів та інструментів: від інженерних проєктувальників і систем обліку до повсякденних мобільних застосунків та ігор. Нічого зайвого — лише застосунки.',
    aboutContactLabel: 'Контакт',
    tags: {
      featured: 'рекомендоване',
      popular: 'популярне',
      new: 'нове'
    }
  }
};

const STORAGE_KEY = 'arxalex_lang';

@Injectable({providedIn: 'root'})
export class LanguageService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  readonly lang = signal<Lang>(this.detectInitialLang());
  readonly t = computed(() => DICTIONARY[this.lang()]);

  constructor() {
    effect(() => {
      const current = this.lang();
      const dict = DICTIONARY[current];
      this.document.documentElement.lang = current;
      this.title.setTitle(dict.siteTitle);
      this.meta.updateTag({name: 'description', content: dict.siteDescription});
    });
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // ignore storage errors
      }
    }
  }

  toggle(): void {
    this.setLang(this.lang() === 'en' ? 'uk' : 'en');
  }

  tagLabel(tag: string): string {
    return this.t().tags[tag] ?? tag;
  }

  private detectInitialLang(): Lang {
    if (!isPlatformBrowser(this.platformId)) {
      return 'en';
    }

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'uk') {
        return saved;
      }
    } catch {
      // ignore storage errors
    }

    const browserLangs = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];

    for (const l of browserLangs) {
      if (l?.toLowerCase().startsWith('uk')) {
        return 'uk';
      }
    }

    return 'en';
  }
}

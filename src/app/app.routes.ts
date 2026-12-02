import {Routes} from '@angular/router';
import {MainPage} from './pages/main/main-page.component';

export const routes: Routes = [
  {
    path: '',
    component: MainPage
  },
  {
    path: 'about',
    loadComponent: () => import('./pages/about/about-page.component').then(m => m.AboutPage)
  },
  {
    path: 'offer',
    loadComponent: () => import('./pages/offer/offer-page.component').then(m => m.OfferPage)
  },
  {
    path: '**',
    redirectTo: ''
  }
];

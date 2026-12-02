import {Component} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {HeaderComponent} from './components/header/header.component';
import {FooterComponent} from './components/footer/footer.component';
import {BgTilesComponent} from './components/bg-tiles/bg-tiles.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, FooterComponent, BgTilesComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
}

import { Component } from '@angular/core';
import { HeroPage } from './auth/hero-page/heroPage';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [HeroPage],
})
export class App {}

import { Component } from '@angular/core';
import { MainLayout } from './layouts/main-layout/main-layout';


@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [MainLayout],
})
export class App {}

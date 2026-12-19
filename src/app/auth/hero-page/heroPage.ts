import { Component } from '@angular/core';
import { TopUsers } from './top-users/top-users';

@Component({
  selector: 'app-hero-page',
  imports: [TopUsers],
  templateUrl: './heroPage.html',
  styleUrl: './heroPage.scss',
})
export class HeroPage {}

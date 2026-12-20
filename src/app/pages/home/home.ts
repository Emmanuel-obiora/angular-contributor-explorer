import { Component } from '@angular/core';
import { TopUsers } from './top-users/top-users';

@Component({
  selector: 'app-home',
  imports: [TopUsers],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {}

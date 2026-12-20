import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { TopUsers } from './top-users/top-users';

@Component({
  selector: 'app-home',
  imports: [TopUsers, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {}

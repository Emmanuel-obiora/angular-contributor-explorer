import { Routes } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Home } from './pages/home/home';
import { Explore } from './pages/explore/explore';

export const routes: Routes = [
    // Pages WITH Header & Footer
  {
    path: '',
    component: MainLayout,
    children: [
      { path: '', redirectTo: 'home', pathMatch: 'full' },
      { path: 'home', component: Home },
      { path: 'explore', component: Explore }
      // Add any new pages here to automatically get the header & footer
    ]
  },

  // Pages WITHOUT Header & Footer
  {
    path: 'github-login',
    // component: GitHubLogin
  }
];

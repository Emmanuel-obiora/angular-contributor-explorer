import { Routes } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Home } from './pages/home/home';
import { Explore } from './pages/explore/explore';

export const routes: Routes = [
    // Pages WITHOUT Header & Footer
    {
        path: '',
        component: Home
    },
    {
        path: 'home', 
        component: Home,
    },

    // Pages WITH Header & Footer
    {
        path: '',
        component: MainLayout,
        children: [
            { 
                path: '', 
                redirectTo: 'explore', 
                pathMatch: 'full'
            },
            { 
                path: 'explore', 
                component: Explore,
            },
            { 
                path: 'contributor/:id', 
                component: Explore,
            },
            { 
                path: 'saved', 
                component: Explore,
            }
            // Add any new pages here to automatically get the header & footer
        ]
    },

];

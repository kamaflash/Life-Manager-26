
import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/index',
    pathMatch: 'full'
  },
  {
    path: '',
    loadComponent: () =>
      import('./features/pages/pages.component').then((m) => m.PagesComponent),
    children: [
      {
        path: 'index',
        loadComponent: () =>
          import('./features/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile.component').then((m) => m.ProfileComponent),
      },

      {
        path: 'settings',
        loadComponent: () =>
          import('./features/setting/setting.component').then((m) => m.SettingsComponent),
      },
      // {
      //   path: 'settings',
      //   loadComponent: () =>
      //     import('./features/settings/settings.component').then((m) => m.SettingsComponent),
      // },
      {
        path: 'create-person',
        loadComponent: () =>
          import('./features/auth/create-person/create-person.component').then(
            (m) => m.CreatePersonComponent,
          ),
      },
      {
        path: 'games',
        loadComponent: () =>
          import('./features/games/games.component').then((m) => m.GamesComponent),
      },
      {
        path: 'simulator',
        loadComponent: () =>
          import('./features/simulator/simulator.component').then(
            (m) => m.SimulatorComponent,
          ),
      },
      {
        path: 'admin',
        loadComponent: () =>
          import('./features/admin/admin.component').then((m) => m.AdminComponent),
      },
    ],
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: '**',
    redirectTo: '/index'
  },
];

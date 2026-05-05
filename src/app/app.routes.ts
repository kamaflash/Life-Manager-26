import { HouseComponent } from './shared/sidebar/pagesidebar/house/house.component';
import { ShoppingMallComponent } from './shared/sidebar/pagesidebar/shopping-mall/shopping-mall.component';
import { AcademyComponent } from './shared/sidebar/pagesidebar/academy/academy.component';

import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/index',
    pathMatch: 'full',
  },
  {
    path: '',
    loadComponent: () =>
      import('./features/pages/pages.component').then((m) => m.PagesComponent),
    children: [
      {
        path: 'notifications-admin',
        loadComponent: () =>
          import('./features/notifications-admin/notifications-admin.component').then(
            (m) => m.NotificationsAdminComponent,
          ),
      },
      {
        path: 'calendar',
        loadComponent: () =>
          import('./features/calendarpage/calendarpage.component').then(
            (m) => m.CalendarpageComponent,
          ),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile.component').then(
            (m) => m.ProfileComponent,
          ),
      },
      {
        path: 'scholarship',
        loadComponent: () =>
          import('./shared/sidebar/components/scholarships/scholarships.component').then(
            (m) => m.ScholarshipsComponent,
          ),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/setting/setting.component').then(
            (m) => m.SettingsComponent,
          ),
      },
      {
        path: 'games',
        loadComponent: () =>
          import('./features/games/games.component').then(
            (m) => m.GamesComponent,
          ),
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
          import('./features/admin/admin.component').then(
            (m) => m.AdminComponent,
          ),
      },
      {
        path: 'admin-education/:trainingId',
        loadComponent: () =>
          import('./features/profile/eyelashes/education-page/admin-education/admin-education.component').then(
            (m) => m.AdminEducationComponent,
          ),
      },

      {
        path: 'dashboard',
        children: [
          {
            path: '',
            redirectTo: 'analytics',
            pathMatch: 'full',
          },
          {
            path: 'analytics',
            loadComponent: () =>
              import('./features/dashboard/analytics/analytics.component').then(
                (m) => m.AnalyticsComponent,
              ),
          },
          {
            path: 'goals',
            loadComponent: () =>
              import('./features/dashboard/objectives/objectives.component').then(
                (m) => m.ObjectivesComponent,
              ),
          },
          {
            path: 'reports',
            loadComponent: () =>
              import('./features/dashboard/reports/reports.component').then(
                (m) => m.ReportsComponent,
              ),
          },
        ],
      },
      {
        path: 'development',
        children: [
          {
            path: '',
            redirectTo: 'courses',
            pathMatch: 'full',
          },
          {
            path: 'courses',
            loadComponent: () =>
              import('./features/development/courses-certifications/courses-certifications.component').then(
                (m) => m.CoursesCertificationsComponent,
              ),
          },
          {
            path: 'skills',
            loadComponent: () =>
              import('./features/development/skills/skills.component').then(
                (m) => m.SkillsComponent,
              ),
          },
          {
            path: 'learning-goals',
            loadComponent: () =>
              import('./features/development/learning-goals/learning-goals.component').then(
                (m) => m.LearningGoalsComponent,
              ),
          },
          {
            path: 'projects',
            loadComponent: () =>
              import('./features/development/personal-projects/personal-projects.component').then(
                (m) => m.PersonalProjectsComponent,
              ),
          },
          {
            path: 'languages',
            loadComponent: () =>
              import('./features/development/languages/languages.component').then(
                (m) => m.LanguagesComponent,
              ),
          },
        ],
      },
      {
        path: 'career',
        children: [
          {
            path: '',
            redirectTo: 'experience',
            pathMatch: 'full',
          },
          {
            path: 'experience',
            loadComponent: () =>
              import('./features/menu/carrera/workexperience/workexperience.component').then(
                (m) => m.WorkexperienceComponent,
              ),
          },
          {
            path: 'contracts',
            loadComponent: () =>
              import('./features/menu/carrera/contracts-solicited/contracts-solicited.component').then(
                (m) => m.ContractsSolicitedComponent,
              ),
          },
        ],
      },

      {
        path: 'finance',
        children: [
          {
            path: '',
            redirectTo: 'budget',
            pathMatch: 'full',
          },
          {
            path: 'budget',
            loadComponent: () =>
              import('./features/finance/budget/budget.component').then(
                (m) => m.BudgetComponent,
              ),
          },
          {
            path: 'income',
            loadComponent: () =>
              import('./features/finance/income/income.component').then(
                (m) => m.IncomeComponent,
              ),
          },
          {
            path: 'investments',
            loadComponent: () =>
              import('./features/finance/budget/budget.component').then(
                (m) => m.BudgetComponent,
              ),
          },
          {
            path: 'savings',
            loadComponent: () =>
              import('./features/finance/budget/budget.component').then(
                (m) => m.BudgetComponent,
              ),
          },
          {
            path: 'debts',
            loadComponent: () =>
              import('./features/finance/budget/budget.component').then(
                (m) => m.BudgetComponent,
              ),
          },
        ],
      },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./features/pages/pages.component').then((m) => m.PagesComponent),
    children: [
      {
        path: 'jobs/:tab',
        loadComponent: () =>
          import('./shared/sidebar/pagesidebar/employment-office/employment-office.component').then(
            (m) => m.EmploymentOfficeComponent,
          ),
      },
      {
        path: 'academy/:tab',
        loadComponent: () =>
          import('./shared/sidebar/pagesidebar/academy/academy.component').then(
            (m) => m.AcademyComponent,
          ),
      },

      {
        path: 'shopping-mall/:tab',
        loadComponent: () =>
          import('./shared/sidebar/pagesidebar/shopping-mall/shopping-mall.component').then(
            (m) => m.ShoppingMallComponent,
          ),
      },
{
  path: 'house',
  loadComponent: () => import('./shared/sidebar/pagesidebar/house/house.component').then(m => m.HouseComponent)
},
      {
        path: 'concesionary/:tab',
        loadComponent: () =>
          import('./shared/sidebar/pagesidebar/concesionary/concesionary.component').then(
            (m) => m.ConcesionaryComponent,
          ),
      },
      {
        path: 'properties/:tab',
        loadComponent: () =>
          import('./shared/sidebar/pagesidebar/inmobiliaria/inmobiliaria.component').then(
            (m) => m.InmobiliariaComponent,
          ),
      },
      {
        path: 'search-courses',
        loadComponent: () =>
          import('./shared/sidebar/pagesidebar/pageformation/pageformation.component').then(
            (m) => m.PageformationComponent,
          ),
      },
      {
        path: 'search-jobs',
        loadComponent: () =>
          import('./shared/sidebar/pagesidebar/pagejobs/pagejobs.component').then(
            (m) => m.PagejobsComponent,
          ),
      },
      {
        path: 'jobsearch/:id',
        loadComponent: () =>
          import('./shared/sidebar/pagesidebar/pagejobs/jobid/jobid.component').then(
            (m) => m.JobidComponent,
          ),
      },
      {
        path: 'formationsearch/:id',
        loadComponent: () =>
          import('./shared/sidebar/pagesidebar/pageformation/formationid/formationid.component').then(
            (m) => m.FormationidComponent,
          ),
      },
    ],
  },
  {
    path: 'create-person',
    loadComponent: () =>
      import('./features/auth/create-person/create-person.component').then(
        (m) => m.CreatePersonComponent,
      ),
  },
  {
    path: 'index',
    loadComponent: () =>
      import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: '**',
    redirectTo: '/index',
  },
];

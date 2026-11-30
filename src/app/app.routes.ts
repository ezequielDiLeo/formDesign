import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'setup', redirectTo: 'registro', pathMatch: 'full' },
  {
    path: 'registro',
    canActivate: [guestGuard],
    loadComponent: () => import('./components/setup/setup.component')
      .then(module => module.RegisterComponent)
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./components/login/login.component')
      .then(module => module.LoginComponent)
  },
  {
    path: '',
    loadComponent: () => import('./components/app-layout/app-layout.component')
      .then(module => module.AppLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        children: [
          {
            path: '',
            pathMatch: 'full',
            loadComponent: () => import('./components/dashboard/dashboard.component')
              .then(module => module.DashboardComponent)
          },
          {
            path: 'config',
            loadComponent: () => import('./components/settings/settings.component')
              .then(module => module.SettingsComponent)
          },
          {
            path: 'usuarios',
            canActivate: [adminGuard],
            loadComponent: () => import('./components/user-admin/user-admin.component')
              .then(module => module.UserAdminComponent)
          }
        ]
      },
      {
        path: 'formularios',
        loadComponent: () => import('./components/landing-forms-grid/landing-forms-grid.component')
          .then(module => module.LandingFormsGridComponent)
      },
      {
        path: 'calculos',
        loadComponent: () => import('./components/calculations-grid/calculations-grid.component')
          .then(module => module.CalculationsGridComponent)
      },
      { path: 'configuracion', redirectTo: 'dashboard/config', pathMatch: 'full' }
    ]
  },
  {
    path: 'calculos/nuevo',
    canActivate: [authGuard],
    loadComponent: () => import('./components/calculation-editor/calculation-editor.component')
      .then(module => module.CalculationEditorComponent)
  },
  {
    path: 'calculos/:id/editar',
    canActivate: [authGuard],
    loadComponent: () => import('./components/calculation-editor/calculation-editor.component')
      .then(module => module.CalculationEditorComponent)
  },
  {
    path: 'formulario/edit',
    canActivate: [authGuard],
    loadComponent: () => import('./components/landing-page-edit/landing-page-edit.component')
      .then(module => module.LandingPageEditComponent)
  },
  { path: 'formularios/edit', redirectTo: 'formulario/edit', pathMatch: 'full' },
  {
    path: 'formularios/edit/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./components/landing-page-edit/landing-page-edit.component')
      .then(module => module.LandingPageEditComponent)
  },
  {
    path: 'formulario/landing/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./components/landing-page/landing-page.component')
      .then(module => module.LandingPageComponent)
  },
  {
    path: 'formularios/:id/view',
    canActivate: [authGuard],
    loadComponent: () => import('./components/landing-page-view/landing-page-view.component')
      .then(module => module.LandingPageViewComponent)
  },
  {
    path: 'preview-landing/:id',
    loadComponent: () => import('./components/preview-landing/preview-landing.component')
      .then(module => module.PreviewLandingComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];
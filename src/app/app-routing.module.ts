import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { LoginCheckService } from './services/login-check.service';
import { CheckLoginService } from './services/check-login.service';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    redirectTo: 'tabs/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'folder/:id',
    loadChildren: () =>
      import('./folder/folder.module').then((m) => m.FolderPageModule),
  },
  {
    path: 'login',
    canActivate: [LoginCheckService],
    loadChildren: () =>
      import('./pages/login/login.module').then((m) => m.LoginPageModule),
  },

  {
    path: 'tabs',
    canActivate: [CheckLoginService],
    loadChildren: () =>
      import('./pages/tabs/tabs.module').then((m) => m.TabsPageModule),
  },
  {
    path: 'forgot-password',
    canActivate: [LoginCheckService],
    loadChildren: () =>
      import('./pages/forgot-password/forgot-password.module').then(
        (m) => m.ForgotPasswordPageModule
      ),
  }/* ,
  {
    path: 'sign-up',
    canActivate: [LoginCheckService],
    loadChildren: () =>
      import('./pages/sign-up/sign-up.module').then((m) => m.SignUpPageModule),
  } */

  ,
  {
    path: 'sign-up',
    canActivate: [LoginCheckService],
    loadChildren: () =>
      import('./pages/registration/registration.module').then((m) => m.RegistrationPageModule),
  },  {
    path: 'daily-summary-reportgit',
    loadChildren: () => import('./daily-summary-reportgit/daily-summary-reportgit.module').then( m => m.DailySummaryReportgitPageModule)
  }






];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {}

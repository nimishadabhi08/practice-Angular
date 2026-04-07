import { Routes } from '@angular/router';
import { ErrorComponent } from './error/error.component';
import { AuthGuard } from './guards/auth.guard';
import { AdminMenuResolver } from './resolver/admin-menu.resolver';

export const ROUTES: Routes = [
  {
    path: '', redirectTo: 'app', pathMatch: 'full'
  },
  {
    path: 'app', loadChildren: () => import('./layout/layout.module').then(m => m.LayoutModule), canActivate: [AuthGuard], resolve: {data: AdminMenuResolver}, 
  },
  {
    path: 'sheet/:id', loadChildren: () => import('./sheet/sheet.module').then(m => m.SheetModule), data: { title: 'Sheet' }, canActivate: [AuthGuard]
  },
  {
    path: 'draw_drawing/:id', loadChildren: () => import('./drawing/drawing.module').then(m => m.DrawingModule), data: { title: 'Draw Drawing' }, canActivate: [AuthGuard]
  },
  {
    path: 'login', loadChildren: () => import('./login/login.module').then(m => m.LoginModule), data: { title: 'Login' }
  },
  {
    path: 'setuppassword', loadChildren: () => import('./setuppassword/setuppassword.module').then(m => m.SetupPasswordModule), data: { title: 'Setup Password' }
  },
  {
    path: 'passwordreset', loadChildren: () => import('./passwordreset/passwordreset.module').then(m => m.PasswordResetModule), data: { title: 'Reset Password' }
  },
  {
    path: 'uploadlink', loadChildren: () => import('../app/public-link/upload-link/upload-link.module').then(m => m.UploadLinkModule)
  },
  {
    path: 'error', loadChildren: () => import('./error/error.module').then(m => m.ErrorModule), canActivate: [AuthGuard]
  },
  {
    path: 'credentials', loadChildren: () => import('../app/public-link/credential-link/credential-link.module').then(m => m.CredentialLinkModule), canActivate: [AuthGuard]
  },
  //{
  //  path: 'public/login', loadChildren: () => import('./public/login/login.module').then(m => m.LoginModule)
  //},
  {
    path: 'public', loadChildren: () => import('./public-layout/layout.module').then(m => m.LayoutModule)
  },
  {
    path: 'permalink', loadChildren: () => import('./public-layout/layout.module').then(m => m.LayoutModule)
  },
  {
    path: '**', component: ErrorComponent
  }
  
];

import { CommonModule } from '@angular/common';
import { HttpClientJsonpModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { PasswordResetComponent } from './passwordreset.component';
import { CookieService } from 'ngx-cookie-service';
import { LoginService } from './../login/login.service';
import { TranslateModule } from '@ngx-translate/core';

export const routes: Routes = [
  { path: '', component: PasswordResetComponent, pathMatch: 'full' }
];

@NgModule({
  declarations: [
    PasswordResetComponent
  ],
  imports: [
    CommonModule,
    HttpClientJsonpModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(routes),
    TranslateModule.forChild()
  ],
  providers: [
    CookieService,
    LoginService
  ]
})

export class PasswordResetModule {
  static routes = routes;
}

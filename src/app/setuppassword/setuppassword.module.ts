import { CommonModule } from '@angular/common';
import { HttpClientJsonpModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../shared/shared.module';
import { SetupPasswordComponent } from './setuppassword.component';
import { CookieService } from 'ngx-cookie-service';
import { LoginService } from './../login/login.service';
import { TranslateModule } from '@ngx-translate/core';
import { _translateModule } from '../shared/pipes/Translate/_translate.module';

export const routes: Routes = [
  { path: '', component: SetupPasswordComponent, pathMatch: 'full' }
];

@NgModule({
  declarations: [
    SetupPasswordComponent
  ],
  imports: [
    CommonModule,
    HttpClientJsonpModule,
    FormsModule,
    SharedModule,
    RouterModule.forChild(routes),
    TranslateModule.forChild(),
    _translateModule
  ],
  providers: [
    CookieService,
    LoginService
  ]
})

export class SetupPasswordModule {
  static routes = routes;
}

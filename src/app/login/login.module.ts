import { CommonModule } from '@angular/common';
import { HttpClientJsonpModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CapsLockDirective } from './caps-lock.directive';

import { LoginComponent } from './login.component';
import { LoginService } from './login.service';
import { CookieService } from 'ngx-cookie-service';
import { GAuthComponent } from './gauth/gauth.component';
import { TwoFAAuthComponent } from './two_fa_auth/two_fa_auth.component';
import { FocusDirective } from './focus.directive';
import { TranslateModule } from '@ngx-translate/core';
import { PortalAuthComponent } from './portal-auth/portal-auth.component';
import { AlertModule } from 'ngx-bootstrap/alert';
import { NgCircleProgressModule } from 'ng-circle-progress';
import { ModalModule, BsModalRef } from 'ngx-bootstrap/modal';
import { ModalsModule } from '../core/services/modals/modals.module';
import { LoaderModule } from '../components/loader/loader.module';
import { RadiusComponent } from './radius/radius.component';
import { QRCodeModule } from 'angularx-qrcode';
import { _translateModule } from '../shared/pipes/Translate/_translate.module';

export const routes: Routes = [
  { path: '', component: LoginComponent, pathMatch: 'full' }
];

@NgModule({
  declarations: [
    LoginComponent,
    GAuthComponent,
    CapsLockDirective,
    FocusDirective,
    TwoFAAuthComponent,
    PortalAuthComponent,
    RadiusComponent
  ],
  imports: [
    QRCodeModule,
    CommonModule,
    QRCodeModule,
    HttpClientJsonpModule,
    TranslateModule.forChild(),
    RouterModule.forChild(routes),
    ModalModule.forRoot(),
    FormsModule,
    ReactiveFormsModule,
    AlertModule.forRoot(),
    NgCircleProgressModule.forRoot({
      // set defaults here
      'radius': 43,
      'space': -5,
      'outerStrokeGradient': false,
      'outerStrokeWidth': 5,
      'outerStrokeColor': '#4882c2',
      'innerStrokeColor': '#e7e8ea',
      'innerStrokeWidth': 5,
      'animateTitle': false,
      'animationDuration': 300,
      'showSubtitle': false,
      'showUnits': false,
      'showBackground': false,
      'startFromZero': false
    }),
    _translateModule
  ],
  providers: [
    BsModalRef,
    LoginService,
    CookieService
  ]
})

export class LoginModule {
  static routes = routes;
}

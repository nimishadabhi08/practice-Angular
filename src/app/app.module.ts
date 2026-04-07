import { NgModule, ErrorHandler, isDevMode } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS, HttpClient, HttpBackend } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import 'froala-editor/js/plugins.pkgd.min.js';
import 'froala-editor/js/plugins/image.min.js';
import 'froala-editor/js/plugins/markdown.min.js';
import 'froala-editor/js/plugins/track_changes.min.js';
import { ROUTES } from './app.routes';
import { AppComponent } from './app.component';
import { AppConfig } from './app.config';
import { LocalStoreManager } from './services/local-store-manager.service';
import { AgmCoreModule, GoogleMapsAPIWrapper } from '@agm/core';
import { DatePipe } from '@angular/common';
import { ToastrModule } from 'ngx-toastr';
import { BsModalRef, ModalModule } from 'ngx-bootstrap/modal';
import { FileUploadModule } from 'primeng/fileupload';
import { ThemeConfigService } from './services/theme-config.service';
import { AuthService } from './services/auth.service';
import { GlobalErrorHandler } from './error-handler/error-handler';
import { ResponseInterceptor } from './http.interceptor';
import { TranslateModule, TranslateLoader, TranslateModuleConfig } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { PermissionService } from './shared/permission-service';
import { SidebarService } from './layout/sidebar/sidebar.service';
import { LoginService } from './login/login.service';
import { ErrorStatusModule } from './components/error-status/error-status.module';
import { AutofocusFixConfig } from 'ngx-autofocus-fix';
import { BootstrapCalendarDirective } from './dashboard/bootstrap-calendar/bootstrap-calendar.component';
import { LoaderModule } from './components/loader/loader.module';
import { HelpLinkModule } from './components/help-link/help-link.module';
import { ModalsModule } from './core/services/modals/modals.module';
import { SizeDetectorModule } from './components/size-detector/size-detector.module';
import { StoreModule } from '@ngrx/store';
import * as fromCompanies from './core/store/reducers/companies.reducer';
import { DashboardService } from './dashboard/dashboard.service';
import * as fromDevices from './core/store/reducers/devices.reducer';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';

import { AutofocusFixModule } from 'ngx-autofocus-fix'; // <--- new code

import { CachedHttpTranslationLoader } from './services/cached_http_translation_loader';
import { _translateModule } from './shared/pipes/Translate/_translate.module';

const languageVersion = require("../../language-version.json")
//import * as languageVersion from '../../language-version.json'
import { LoadingBarRouterModule } from '@ngx-loading-bar/router';
import { NgxJsonViewerModule } from 'ngx-json-viewer';

import { JwtModule } from "@auth0/angular-jwt";
import { KEYS } from './services/keys';

const APP_PROVIDERS = [
  AppConfig
];

export function HttpLoaderFactory(handler: HttpBackend) {
  const http = new HttpClient(handler);
  if (window.location.href.indexOf("v4") >= 0)
    return new TranslateHttpLoader(http, '/v4/assets/i18n/', !isDevMode() ? `.json?nocache=${languageVersion["hash"]}` : '.json');
  else
    return new TranslateHttpLoader(http, '/assets/i18n/', !isDevMode() ? `.json?nocache=${languageVersion["hash"]}` : '.json');
}

export function tokenGetter() {
  return "";
}

@NgModule({
  bootstrap: [AppComponent],
  declarations: [
    AppComponent,
    BootstrapCalendarDirective,
  ],
  imports: [
    JwtModule.forRoot({
      config: {
        tokenGetter: tokenGetter,
        allowedDomains: ["*"],
        disallowedRoutes: [],
      },
    }),
    AutofocusFixModule.forRoot(),
    BrowserModule,
    BrowserAnimationsModule,
    NgxMaterialTimepickerModule,
    ToastrModule.forRoot({
      timeOut: 2000,
    }),
    HttpClientModule,
    FileUploadModule,
    AgmCoreModule.forRoot({
      apiKey: 'AIzaSyDK4IXojBa7n_3bLAZ5C6Ph1RDsnfLKMNw'
    }),
    RouterModule.forRoot(ROUTES, {
    // useHash: true,
    onSameUrlNavigation: 'reload'
}),
    ModalModule.forRoot(),
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpBackend]
      },
      defaultLanguage: "en"
    }),
    ErrorStatusModule,
    FormsModule,
    LoaderModule,
    HelpLinkModule.forRoot(),
    StoreModule.forRoot({
      companies: fromCompanies.reducer,
      devices: fromDevices.reducer,
    }),
    ModalsModule.forRoot(),
    _translateModule,
    LoadingBarRouterModule,
    NgxJsonViewerModule
  ],
  providers: [
    APP_PROVIDERS,
    LocalStoreManager,
    GoogleMapsAPIWrapper,
    DatePipe,
    ThemeConfigService,
    AuthService,
    PermissionService,
    DashboardService,
    SidebarService,
    {
      provide: ErrorHandler, useClass: GlobalErrorHandler
    },
    {
      provide: HTTP_INTERCEPTORS, useClass: ResponseInterceptor, multi: true
    },
    BsModalRef,
    LoginService,
  ],
  exports: [
  ]
})
export class AppModule { }

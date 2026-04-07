import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { KEYS } from '../services/keys';
import { AuthService } from '../services/auth.service';
import { Helpers } from '../core/helpers/customHelpers';
import { CurrentCompanyService } from '../services/current-company.service';
import { GlobalConstants } from '../core/helpers/global-constants';
import { JwtHelperService } from '@auth0/angular-jwt';
import { LoginService } from '../login/login.service';

@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    protected loginService: LoginService,
    private storageManager: LocalStoreManager,
    private router: Router,
    private jwtHelper: JwtHelperService,
    private currentCompanyService: CurrentCompanyService
  ) { }
  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean> {
    return new Observable(obs => {
      var self = this;
      var token = this.storageManager.sessionStorageGetItem(KEYS.PORTAL5_TOKEN);
      this.authService.checkPreviousLogin().subscribe(response => {
        if (this.authService.isKickoutError(response)) {
          obs.next(false);
          obs.complete();
        } else {

          var checkPortal5Token = function () {
            if (token && !self.jwtHelper.isTokenExpired(token.token)) {
              obs.next(true);
              obs.complete();
            }
            else {
              // Generate new token
              self.loginService.getPortal5LoginToken()
                .subscribe(responsePortal5Secret => {
                  var portal5Secret = "";
                  if (responsePortal5Secret) {
                    portal5Secret = responsePortal5Secret.V3v4Secret;
                    if (responsePortal5Secret.Success === true) {
                      self.loginService.portal5Login(portal5Secret, responsePortal5Secret.LoginCompanyName)
                        .subscribe(responseP5Login => {
                          if (responseP5Login) {
                            if (responseP5Login.Success === true) {
                              self.loginService.storeP5TokenToPortal3(responseP5Login.JWTToken)
                                .subscribe(responseToken => {

                                });
                              self.storageManager.saveSessionData(
                                {
                                  token: responseP5Login.JWTToken,
                                  secret: portal5Secret,
                                  loginCompany: responsePortal5Secret.LoginCompanyName
                                }, KEYS.PORTAL5_TOKEN);


                              setTimeout(function () {

                              })

                              obs.next(true);
                              obs.complete();
                            }
                            else {
                              obs.next(true);
                              obs.complete();
                              console.log("Issue with Portal5 Login-2");
                            }
                          }
                          else {
                            obs.next(true);
                            obs.complete();
                            console.log("Issue with Portal5 Login-3");
                          }
                        }, error => {
                          obs.next(true);
                          obs.complete();
                          console.log('error: ', error);
                        });
                    }
                    else {
                      console.log("Issue with Portal5 Login-4");
                      obs.next(true);
                      obs.complete();
                    }
                  }
                  else {
                    console.log("Issue with Portal5 Login-4");
                    obs.next(true);
                    obs.complete();
                  }
                }, error => {
                  console.log('error: ', error);
                  obs.next(true);
                  obs.complete();
                });
            }
          }

          const user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

          if ((response && response.hasOwnProperty('Login') && response.Login === 'false')
            || (response && user && response.Email !== user.Email) || (response.GAuthRequired == true || response.GAuthRequired == 'true')) {
            this.router.navigate(['login'], { queryParams: { redirectUrl: state.url } });
            obs.next(false);
            obs.complete();
          }

          if (response.CompanyInactiveStatuses) {
            localStorage.setItem('companyInactiveStatuses', JSON.stringify(response.CompanyInactiveStatuses));
          }

          var canAllow = false;

          if (state.url == '/app/admin-settings/site-settings/forms') {
            if (response.AccessLevel == 100)
              canAllow = true;
            else {
              if (response && response.FormsAdmin == true) {
                canAllow = true;
              }
            }
          }
          else {
            if (response && response.AccessLevel !== 100) {
              canAllow = false;
            }
            else
              canAllow = true;
          }

          if (!canAllow) {
            this.router.navigate(['login']);
            obs.next(false);
            obs.complete();
          }

          localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(response));

          const ClientID = Helpers.getParameterByName('ClientID');
          if (ClientID && GlobalConstants.clientId != ClientID) {
            this.currentCompanyService.setCurrentCompany(ClientID).subscribe(res => {
              checkPortal5Token();
            });
          }
          else {
            checkPortal5Token();
          }
        }


      }, error => {
        console.log('Authentication error: ', error);
        this.router.navigate(['login']);
        obs.next(false);
        obs.complete();
      });
    });

  }

}

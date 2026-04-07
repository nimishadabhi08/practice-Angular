import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { KEYS } from '../services/keys';
import { LockAdminMessageService } from '../services/lock-admin-message.service';
import { Helpers } from '../core/helpers/customHelpers';
import { CurrentCompanyService } from '../services/current-company.service';
import { GlobalConstants } from '../core/helpers/global-constants';
import { AppConfig } from '../app.config';
import { LoginService } from '../login/login.service';
import { JwtHelperService } from '@auth0/angular-jwt';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {

  config: any;

  constructor(
    private authService: AuthService,
    private storageManager: LocalStoreManager,
    private router: Router,
    private loginService: LoginService,
    private jwtHelper: JwtHelperService,
    private currentCompanyService: CurrentCompanyService,
    private lockAdminMessageService: LockAdminMessageService,
    private _config: AppConfig
  ) {

    this.config = _config.getConfig();
  }

  getColumns(response) {
    // ACCOUNTS
    if (response['SelectedColumnsAccounts']) {
      localStorage.setItem('SelectedAccountsColumns', response['SelectedColumnsAccounts']);
    } else {
      localStorage.removeItem('SelectedAccountsColumns');
    }

    // AGREEMENTS
    if (response['SelectedColumnsAgreements']) {
      localStorage.setItem('SelectedAgreementColumns', response['SelectedColumnsAgreements']);
    } else {
      localStorage.removeItem('SelectedAgreementColumns');
    }

    // CONTACTS
    if (response['SelectedColumnsContacts']) {
      localStorage.setItem('SelectedContactsColumns', response['SelectedColumnsContacts']);
    } else {
      localStorage.removeItem('SelectedContactsColumns');
    }

    // CONFIGS
    if (response['SelectedColumnsConfigs']) {
      localStorage.setItem('SelectedConfigsColumns', response['SelectedColumnsConfigs']);
    } else {
      localStorage.removeItem('SelectedConfigsColumns');
    }

    // DEVICES
    if (response['SelectedColumnsDevices']) {
      localStorage.setItem('SelectedDevicesColumns', response['SelectedColumnsDevices']);
    } else {
      localStorage.removeItem('SelectedDevicesColumns');
    }

    // DOCUMENTS
    if (response['SelectedColumnsDocuments']) {
      localStorage.setItem('SelectedDocumentsColumns', response['SelectedColumnsDocuments']);
    } else {
      localStorage.removeItem('SelectedDocumentsColumns');
    }

    // KB
    if (response['SelectedColumnsKbList']) {
      localStorage.setItem('SelectedKbListColumns', response['SelectedColumnsKbList']);
    } else {
      localStorage.removeItem('SelectedKbListColumns');
    }

    // LIST
    if (response['SelectedColumnsList']) {
      localStorage.setItem('SelectedListColumns', response['SelectedColumnsList']);
    } else {
      localStorage.removeItem('SelectedListColumns');
    }

    // COMPANY
    if (response['SelectedColumnsCompany']) {
      localStorage.setItem('SelectedCompanyColumns', response['SelectedColumnsCompany']);
    } else {
      localStorage.removeItem('SelectedCompanyColumns');
    }

    // SITES
    if (response['SelectedColumnsSites']) {
      localStorage.setItem('SelectedSitesColumns', response['SelectedColumnsSites']);
    } else {
      localStorage.removeItem('SelectedSitesColumns');
    }

    // FACILITIES
    if (response['SelectedColumnsFacilities']) {
      localStorage.setItem('SelectedFacilitiesColumns', response['SelectedColumnsFacilities']);
    } else {
      localStorage.removeItem('SelectedFacilitiesColumns');
    }

    // CABINETS
    if (response['SelectedColumnsCabinets']) {
      localStorage.setItem('SelectedCabinetsColumns', response['SelectedColumnsCabinets']);
    } else {
      localStorage.removeItem('SelectedCabinetsColumns');
    }

    // IP
    if (response['SelectedColumnsIPNetworks']) {
      localStorage.setItem('SelectedIPNetworksColumns', response['SelectedColumnsIPNetworks']);
    } else {
      localStorage.removeItem('SelectedIPNetworksColumns');
    }

    // PASSWORD
    if (response['SelectedColumnsPassword']) {
      localStorage.setItem('SelectedPasswordColumns', response['SelectedColumnsPassword']);
    } else {
      localStorage.removeItem('SelectedPasswordColumns');
    }

    // FORMS
    if (response['SelectedColumnsForm']) {
      localStorage.setItem('SelectedFormColumns', response['SelectedColumnsForm']);
    } else {
      localStorage.removeItem('SelectedFormColumns');
    }

    // FORMS INSTANCE
    if (response['SelectedColumnsFormInstance']) {
      localStorage.setItem('SelectedFormInstanceColumns', response['SelectedColumnsFormInstance']);
    } else {
      localStorage.removeItem('SelectedFormInstanceColumns');
    }

    // SMTP LOGS Local STorage Update from Backend 
    if (response['SelectedColumnsSMTPLogs']) {
      localStorage.setItem('SelectedSMTPLogsColumns', response['SelectedColumnsSMTPLogs']);
    } else {
      localStorage.removeItem('SelectedSMTPLogsColumns');
    }

    // Users STorage Update from Backend 
    if (response['SelectedColumnsUsers']) {
      localStorage.setItem('SelectedUsersColumns', response['SelectedColumnsUsers']);
    } else {
      localStorage.removeItem('SelectedUsersColumns');
    }

    // VMWareHosts Update from Backend 
    if (response['SelectedColumnsVMWareHosts']) {
      localStorage.setItem('SelectedVMWareHostsColumns', response['SelectedColumnsVMWareHosts']);
    } else {
      localStorage.removeItem('SelectedVMWareHostsColumns');
    }

    // VMWareVMs Update from Backend 
    if (response['SelectedColumnsVMWareVMs']) {
      localStorage.setItem('SelectedColumnsVMWareVMs', response['SelectedColumnsVMWareVMs']);
    } else {
      localStorage.removeItem('SelectedColumnsVMWareVMs');
    }

    // SharePoint Explorer
    if (response['SelectedColumnsDrives']) {
      localStorage.setItem('SelectedDriveColumns', response['SelectedColumnsDrives']);
    } else {
      localStorage.removeItem('SelectedDriveColumns');
    }
  }

  getSynopsisSelection(response) {
    if (response['SynopsisSelectionSettings']) {
      if (response['SynopsisSelectionSettings'] != "{}")
        localStorage.setItem(KEYS.SYNOPSIS_SELECTION, response['SynopsisSelectionSettings']);
      else
        localStorage.removeItem(KEYS.SYNOPSIS_SELECTION);
    } else {
      localStorage.removeItem(KEYS.SYNOPSIS_SELECTION);
    }
  }

  process2FA(response) {
    if (response.hasOwnProperty("2FA")) {
      if (response["2FA"] == true || response["2FA"] == 'true') {
        if (response.hasOwnProperty("OTP")) {
          if (response.OTP == true || response.OTP == "true") {
            return false;
          }
          else {
            return true;
          }
        }
        else {
          return true;
        }
      }
    }

    return false;
  }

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
            if ((token && !self.jwtHelper.isTokenExpired(token.token)) || !response.hasOwnProperty("AccessLevel")) {
              obs.next(true);
              obs.complete();
            }
            else {
              // Generate new token
              self.loginService.getPortal5LoginToken()
                .subscribe(responsePortal5Secret => {
                  var portal5Secret = "";
                  if (responsePortal5Secret) {
                    if (responsePortal5Secret.Success === true) {
                      portal5Secret = responsePortal5Secret.V3v4Secret;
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

          if (response.hasOwnProperty("Error") && !response.hasOwnProperty('Login')) {

            var urlParams = new URLSearchParams(location.search);

            var domainName = urlParams.get("Domain");
            var cID = urlParams.get("cID")

            if (domainName && cID) {
              this.router.navigate(['login'], {
                queryParams: {
                  redirectUrl: state.url,
                  litob: true,
                  Domain: decodeURIComponent(domainName),
                  cID: decodeURIComponent(cID)
                }
              });
            }
            else
              this.router.navigate(['login'], { queryParams: { redirectUrl: state.url, litob: true } });

            this.storageManager.localStorageSetItem("litobError", response.Error);

            obs.next(false);
            obs.complete();
          }

          if (response.LockErrorMessage) {
            this.router.navigate(['/login'], { queryParams: { maintenanceError: response.LockErrorMessage } });
            obs.next(false);
          } else {
            this.getColumns(response);
            this.getSynopsisSelection(response);
            if ((response && response.hasOwnProperty('Login') && response.Login === 'false')
              || (response && user && response.Email !== user.Email) || (response.GAuthRequired == true
                || response.GAuthRequired == 'true'
                || response.DuoAuthRequired == true
                || response.DuoAuthRequired == 'true'
                || response.YubiKeyAuthRequired == true
                || response.YubiKeyAuthRequired == 'true'
                || response.PortalAuth == true
                || response.PortalAuth == 'true'
                || (this.process2FA(response)))) {

              var urlParams = new URLSearchParams(location.search);

              var domainName = urlParams.get("Domain");
              var cID = urlParams.get("cID")

              if (domainName && cID) {
                this.router.navigate(['login'], {
                  queryParams: {
                    redirectUrl: state.url,
                    Domain: decodeURIComponent(domainName),
                    cID: decodeURIComponent(cID)
                  }
                });
              }
              else
                this.router.navigate(['login'], { queryParams: { redirectUrl: state.url } });
              obs.next(false);
              obs.complete();
            }

            if (response.CompanyInactiveStatuses) {
              localStorage.setItem('companyInactiveStatuses', JSON.stringify(response.CompanyInactiveStatuses));
            }

            if (response.LockErrorMessage) {
              this.router.navigate(['/login'], { queryParams: { maintenanceError: response.LockErrorMessage } });
              obs.next(false);
              obs.complete();
            }

            if (response.ResetPassword === true) {
              window.location.replace(this.config.rootURL + '/?rID=pwd&reset=1&p4=1');
              obs.next(false);
              obs.complete();
            }

            localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(response));

            // maintain for SSO
            var redirectUrl = localStorage.getItem("redirectUrl");

            var self = this;
            var doProcess = function () {
              if (redirectUrl) {
                localStorage.removeItem("redirectUrl");
                self.router.navigateByUrl(redirectUrl);

                obs.next(false);
                obs.complete();
              }

              const ClientID = Helpers.getParameterByName('ClientID');
              if (ClientID && GlobalConstants.clientId != ClientID) {
                self.currentCompanyService.setCurrentCompany(ClientID).subscribe(res => {
                  checkPortal5Token();
                });
              }
              else {
                checkPortal5Token();
              }

              self.lockAdminMessageService.refresh(response);
            }

            // P5 Login if from SAML

            if (response.P5SetupRequired == undefined
              || response.P5SetupRequired === false) {
              // Get Portal5 Login Token

              var token = this.storageManager.sessionStorageGetItem(KEYS.PORTAL5_TOKEN);

              if ((token == undefined || token == null || token == "")
                && response.hasOwnProperty("AccessLevel")) {
                this.loginService.getPortal5LoginToken()
                  .subscribe(responsePortal5Secret => {
                    var portal5Secret = "";
                    if (responsePortal5Secret) {
                      if (responsePortal5Secret.Success === true) {
                        portal5Secret = responsePortal5Secret.V3v4Secret;

                        this.loginService.portal5Login(portal5Secret, responsePortal5Secret.LoginCompanyName)
                          .subscribe(responseP5Login => {
                            if (responseP5Login) {
                              if (responseP5Login.Success === true) {
                                this.loginService.storeP5TokenToPortal3(responseP5Login.JWTToken)
                                  .subscribe(responseToken => {
                                  });
                                this.storageManager.saveSessionData(
                                  {
                                    token: responseP5Login.JWTToken,
                                    secret: portal5Secret,
                                    loginCompany: responsePortal5Secret.LoginCompanyName
                                  }, KEYS.PORTAL5_TOKEN);

                                doProcess();
                              }
                              else {
                                console.log('error3: ', responseP5Login.Message);
                                doProcess();
                              }
                            }
                            else {
                              console.log('error5: ', "Issue with Portal5 Login-1");
                              doProcess();
                            }
                          }, error => {
                            console.log('error2: ', error);
                            doProcess();
                          });
                      }
                      else {
                        console.log('error4: ', responsePortal5Secret.Message);
                        doProcess();
                      }
                    }
                    else {
                      doProcess();
                    }
                  }, error => {
                    console.log('error1: ', error);
                    doProcess();
                  });
              }
              else {
                doProcess();
              }
            }
            else {
              doProcess();
            }
          }
        }
      }, error => {
        console.log('Authentication error: ', error);
        this.router.navigate(['login']);
        obs.next(false);
      });
    });
  }

}

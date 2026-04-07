import { AfterViewInit, Component, HostBinding, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LoginService } from './login.service';
import { Utilities } from '../services/utilities';
import { User, loginParam, GoogleAuthSetupModel } from './login.model';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { KEYS } from '../services/keys';
import { CookieService } from 'ngx-cookie-service';
import { SidebarService } from '../layout/sidebar/sidebar.service';
import { UserInfoStateService } from '../core/servies/state/user-info-state.service';
import { Title } from '@angular/platform-browser';
import { CheckUpdateService } from '../services/check-update.service';
import { AuthService } from '../services/auth.service';
import { delay } from 'rxjs/operators';
import * as CryptoJS from 'crypto-js';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../components/loader/loader.service';
import DuoWebSDK from 'duo_web_sdk';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LayoutService } from '../layout/layout.service';
import { Helpers } from '../core/helpers/customHelpers';
import { GlobalConstants } from '../core/helpers/global-constants';
import { ToastrService } from 'ngx-toastr';
import { ErrorService } from '../services/error.service';


declare let jQuery: any;

@Component({
  selector: 'app-login',
  styleUrls: ['./login.style.scss'],
  templateUrl: './login.template.html',
})
export class LoginComponent implements OnInit, AfterViewInit {
  @ViewChild('alert') alert;
  @ViewChild('pwd') passwordInput;
  @HostBinding('class') classes = 'login-page app';
  user = new User();
  showAuthOption: boolean = false;
  HTTPSProtocol: boolean = false;
  DailyPortalTaskNotSetup: boolean = true;
  capsLock;
  loading: boolean = false;
  baseURL: string;
  settings: any;
  googleAuth: any;
  timeoutList = Utilities.timeoutList().sort((a, b) => a['order'] - b['order']);
  paramList: loginParam = new loginParam();
  cookieConsentAccepted: boolean = false;
  loginError: string;
  maintenanceError: string;
  encryptionKeyError: string;
  errorMessage: string;
  litob: boolean = false;
  error: string = "";
  isForgotUserName: boolean = false;
  email: string = "";
  forgotUserNameSuccess: string;
  public displaySAML: boolean;
  public displaySAMLAuthenticationLink: boolean = false;
  GAuthRequired: boolean = false;
  twoFAAuthRequired: boolean = false;
  gAuthModel: GoogleAuthSetupModel;
  twoFASetup: boolean = false;
  twoFAAuthModel: any;
  isForgotPassword: boolean = false;
  forgotPasswordSuccess: string;
  username: string = "";
  portalAuth: boolean = false;
  loginResponse: any;
  isRegister: boolean = false;
  registerUserNameSuccess: string;
  isKBPortal: boolean = false;
  redirectUrl: string = "";
  logoPath: string = "";
  timeStamp: any;
  RadiusRequired: boolean = false;
  isDemoPortal: boolean = false;
  ismaintenanceError: boolean = false;
  @ViewChild('duoAuthModal', { static: true }) public duoAuthModal: ModalDirective;
  DuoAuthRequired: boolean = false;
  YubiKeyAuthRequired: boolean = false;
  YubiKeyCode: string = "";
  savePassword: boolean = false;
  maintenanceTittle: string = "";
  isTimeOutAlready: boolean = true;
  kickOutMessage: string;
  constructor(
    private layoutService: LayoutService,
    private route: ActivatedRoute,
    private cookieService: CookieService,
    private sideBarService: SidebarService,
    public router: Router,
    private _userInfoStateService: UserInfoStateService,
    private storageManager: LocalStoreManager,
    protected loginService: LoginService,
    private titleService: Title,
    public translate: TranslateService,
    private _checkUpdateService: CheckUpdateService,
    private authService: AuthService,
    private loader: LoaderService,
    private toastr: ToastrService,
    private _errorService: ErrorService
  ) {
    this.baseURL = this.loginService.config.rootURL;
    this.HTTPSProtocol = this.loginService.document.location.protocol == 'https:' ? true : false;

    //  this.storageManager.deleteData(KEYS.CURRENT_USER);


  }

  ngOnInit(): void {
    this.toogleZoom(false);
    this.CheckCookieConsent();

    this.SetUpDemoCredentials();

    var domain = "";

    this.route.queryParams.subscribe(params => {
      if (params.Domain)
        domain = params.Domain;
      this.paramList = params as loginParam;
    });



    if (this.paramList.loginCompany)
      this.user.loginCompany = this.paramList.loginCompany;
    if (this.paramList.user)
      this.user.usern = this.paramList.user;
    if (this.paramList.key)
      this.user.keyValue = this.paramList.key;
    if (this.paramList.litob) {
      this.litob = this.paramList.litob;
      if (this.storageManager.localStorageGetItem("litobError") != null)
        this.loginError = this.storageManager.localStorageGetItem("litobError");
    }
    if (this.paramList.domain != null && this.paramList.domain != undefined)
      domain = this.paramList.domain;

    if (domain &&
      this.paramList.Request &&
      this.paramList.Ticket &&
      this.paramList.UserName) {

      //this.user.usern = this.paramList.UserName + "@" + domain;
      this.user.password = ":" + this.paramList.Ticket + ":" + this.paramList.Request;
    }

    // maintain for SSO
    this.redirectUrl = localStorage.getItem("redirectUrl");

    if (this.redirectUrl) {
      localStorage.removeItem("redirectUrl");
    }

    this.user.timeout = 20;
    this.user.B1 = 'Submit';
    this.user.version = 4;
    this.user.saveun = this.user.savepw = false;

    this.loader.show();

    if (this.paramList.maintenanceError) {
      // this.maintenanceError = this.paramList.maintenanceError;
      this.ismaintenanceError = true;
      this.setUpSettings();
      return;
    }

    this.checkPreviousLogin();

    this._errorService.getErrorMessage().subscribe(res => this.kickOutMessage = res)
  }

  ngAfterViewInit(): void {
    if (this._errorService.getErrorMsg()) {
      this.toastr.error(this.kickOutMessage || this._errorService.getErrorMsg(), 'Error',
      {
        disableTimeOut: true,
        enableHtml: true,
        positionClass: 'toast-bottom-right'
      });
      this._errorService.setErrorMsg('');
    }
  }

  private async checkPreviousLogin() {
    try {
      const response = await this.loginService.checkPreviousLogin().toPromise();
      if (response && response.Login == false || response.Login == 'false') {
        this.setUpSettings();
      } else {
        // Request settings if we don't currently have the object data
        if (!this.settings) {
          await this.setUpSettings();
        }

        if (response.GAuthRequired == true || response.GAuthRequired == 'true') {
          this.gAuthSetup();
          return;
        }
        if (response.RadiusRequired == true || response.RadiusRequired == 'true') {
          this.RadiusRequired = true;
          return;
        }

        if ((response.DuoAuthRequired == true || response.DuoAuthRequired == 'true') && response.DuoAuthSettingID) {
          this.duoAuth();
          return;
        }

        if ((response.YubiKeyAuthRequired == true || response.YubiKeyAuthRequired == 'true') && response.YubiKeyAuthSettingID) {
          this.yubiKeyAuth();
          return;
        }

        if (this.process2FA(response))
          return;

        if (response.PortalAuth == true || response.PortalAuth === 'true') {
          this.portalAuth = true;
          this.loginResponse = response;
          return;
        }

        if (response.v4UpgradePortal == true || response.AuthAnvilRequired == true || response.v4UpgradePortal == 'true') {
          window.location.replace(this.baseURL + '/portal3');
          return;
        }

        if (response.CompanyInactiveStatuses) {
          localStorage.setItem('companyInactiveStatuses', JSON.stringify(response.CompanyInactiveStatuses));
        }

        if (response.ErrorMessage) {
          localStorage.setItem('errorMessage', response.ErrorMessage) //response.ErrorMessage;
        }

        if (response.HideHelpImport) {
          localStorage.setItem('hideHelpImport', "true");
        }

        if (response.HideHelp) {
          localStorage.setItem('hideHelp', "true");
        }

        //response.P5SetupRequired = true; // Make false for now so user can user can use it if any issue in generate token. Later will add proper fix and return error.

        if (response.P5SetupRequired == undefined || response.P5SetupRequired === false) {
          // Get Portal5 Login Token

          const responsePortal5Secret = await this.loginService.getPortal5LoginToken().toPromise();
          var portal5Secret = "";
          if (responsePortal5Secret) {
            if (responsePortal5Secret.Success === true) {
              portal5Secret = responsePortal5Secret.V3v4Secret;

              const responseP5Login = await this.loginService.portal5Login(portal5Secret, responsePortal5Secret.LoginCompanyName).toPromise();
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
                }
                else {
                  //this.loginError = responseP5Login.Message;
                  //this.HideLoginErrorAfter5sec();
                  //return;
                  console.log("Issue with Portal5 Login-2");
                }
              }
              else {
                console.log("Issue with Portal5 Login-3");
              }
            }
            else {
              //this.loginError = responsePortal5Secret.Message;
              //this.HideLoginErrorAfter5sec();
              //return;
              console.log("Issue with Portal5 Login-1");
            }
          }
        }


        this.getColumns(response)

        const settings = JSON.parse(response.widgetSettings);

        if (settings) {
          response.widgetSettings = settings.widgets;
          if (settings.datagrids) {
            if (settings.datagrids.length) {
              const datagrids = settings.datagrids;
              for (let i = 0; i < datagrids.length; i++) {
                localStorage.setItem(datagrids[i].Key, JSON.stringify(datagrids[i].Value));
              }
            }
          }
        }

        const requestedPage = localStorage.getItem('requestedPage');
        this.storageManager.deleteData(KEYS.CURRENT_USER);
        this.storageManager.savePermanentData(response, KEYS.CURRENT_USER);
        this._userInfoStateService.userData$.next(response);

        if (this.isKBPortal) {
          this.router.navigate(['/app/kbs'], { queryParams: { ClientID: 0, All: 1 } });
        }
        else {
          if (response.AccessLevel === 0 && response.Inventory === false) {
            if (this.paramList.redirectUrl) {
              this.router.navigateByUrl(this.paramList.redirectUrl);
            }
            else if (this.redirectUrl) {
              this.router.navigateByUrl(this.redirectUrl);
            } else {
              this.router.navigate(['/app/contacts/' + response.MyClientID + '/' + response.MyContactID]);
            }
          } else if (response.AccessLevel === 0) {
            localStorage.setItem('clientId', response.AccessLevelIntValue);

            if (this.paramList.redirectUrl) {
              this.router.navigateByUrl(this.paramList.redirectUrl);
            } else if (this.redirectUrl) {
              this.router.navigateByUrl(this.redirectUrl);
            } else {
              this.router.navigate(['/app/companies/' + response.AccessLevelIntValue]);
            }
          } else {
            if (typeof requestedPage !== 'undefined' && requestedPage !== null) {
              this.router.navigateByUrl(requestedPage);
            } else {
              if (this.paramList.redirectUrl) {
                this.router.navigateByUrl(this.paramList.redirectUrl);
              } else if (this.redirectUrl) {
                this.router.navigateByUrl(this.redirectUrl);
              } else {
                this.router.navigate(['/app/dashboard']);
              }
            }
          }
        }

      }
    } catch (error) {
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private async setUpSettings() {
    try {
      const res = await this.loginService.loginSettings(this.paramList).toPromise();

      if (res) {
        this.settings = res;

        if (res.ExpireEmailNotSendCount > 0)
          this.DailyPortalTaskNotSetup = false;
        else
          this.DailyPortalTaskNotSetup = true;

        this.maintenanceTittle = this.settings.title ? this.settings.title : 'IT Portal';
        GlobalConstants.settings = res;
        //localStorage.setItem('loginSettings', JSON.stringify(res));
        if ((this.settings.serviceArea && this.settings.serviceArea.toLowerCase() == "kb")
          || this.baseURL.toLowerCase().includes("kb.siportal.com")) {
          this.isKBPortal = true;
        }
        if ((this.settings.serviceArea && this.settings.serviceArea.toLowerCase() == "demo")
          || this.baseURL.toLowerCase().includes("demo.itportal.com")) {
          this.isDemoPortal = true;
        }

        if (this.settings.serviceArea)
          localStorage.setItem("serviceArea", this.settings.serviceArea);
        else
          localStorage.removeItem("serviceArea");

        this.storageManager.savePermanentData(this.settings, KEYS.LOGIN_SETTING);

        if (this.settings.title) {
          this.titleService.setTitle(`${this.settings.title}`);
        }
        this.timeStamp = (new Date()).getTime();
        if (this.settings.image)
          this.logoPath = this.baseURL + this.settings.image + '&t=' + this.timeStamp;
        else
          this.logoPath = './assets/img/cleardot.gif';

        if (this.settings.boolSAMLAuthentication === true) {
          // If password/key is marked as save, then retrieve from localStorage if exists
          if (this.user.savepw && this.user.saveun && this.storageManager.localStorageGetItem(KEYS.SAML_KEY) !== null && this.settings.userNameFieldValue) {
            const encryptedKey = this.storageManager.localStorageGetItem(KEYS.SAML_KEY);
            const decrypted = CryptoJS.AES.decrypt(encryptedKey, this.settings.userNameFieldValue).toString(CryptoJS.enc.Utf8);
            this.user.keyValue = decrypted;
          }

          this.displaySAML = false;
        }
        else {
          this.displaySAML = true;
        }

        if (this.settings.companyFieldValue) {
          this.user.loginCompany = this.settings.companyFieldValue;
        }

        if (this.settings.userNameFieldValue) {
          this.user.usern = this.settings.userNameFieldValue;
          this.user.saveun = true;
        }

        if (this.settings.timeout) {
          this.user.timeout = this.settings.timeout;
        }



        if (this.settings.configuredTimeout) {
          this.user.configuredTimeout = this.settings.configuredTimeout;
        }
        try {
          if (this.user.timeout) {
            //this.timeoutList = this.timeoutList.filter(x => x.id >= this.user.timeout);
            if (this.user.configuredTimeout) {
              this.isTimeOutAlready = false;
              var existing = this.timeoutList.filter(x => x.id.toString() === this.user.configuredTimeout.toString());
              if (existing.length == 0) {
                this.timeoutList.push({
                  id: this.user.configuredTimeout,
                  value: 'Idle Timeout: ' + Helpers.forHumans(this.user.configuredTimeout * 60),
                  order: this.user.configuredTimeout
                });

                this.timeoutList = this.timeoutList.sort((a, b) => a['order'] - b['order']);
              }
            }
            existing = this.timeoutList.filter(x => x.id.toString() === this.user.timeout.toString());
            if (existing.length == 0) {
              this.timeoutList.push({
                id: this.user.timeout,
                value: 'Idle Timeout: ' + Helpers.forHumans(this.user.timeout * 60),
                order: this.user.timeout
              });
            }
          }
        }
        catch (e) {
          console.log(e);
        }

        this.setUserTimeOut();

        if (res.icon) {
          var iconURL = `${this.baseURL}${res.icon}`;

          //ALEX 10/4/2023 - REMOVED RANDOM STRING TO REDUCE MULTIPLE CALLS
          //var randomNum = Math.random();

          jQuery('[rel="icon"]').each(function () {
            if (res.icon.toLowerCase().indexOf("rid=fav") >= 0) {
              //jQuery(this).attr("href", iconURL + "&v=" + randomNum);
              jQuery(this).attr("href", 'assets/icon/favicon.ico');
            }
            else
              //jQuery(this).attr("href", iconURL + "?v=" + randomNum);
              jQuery(this).attr("href", 'assets/icon/favicon.ico');

          });

          if (res.icon.toLowerCase().indexOf("rid=fav") >= 0) {
            //localStorage.setItem('favIcon', res.icon + "&v=" + randomNum);
            localStorage.setItem('favIcon', 'assets/icon/favicon.ico');
          }
          else
            //localStorage.setItem('favIcon', res.icon + "?v=" + randomNum);
            localStorage.setItem('favIcon', 'assets/icon/favicon.ico');

        } else {
          this.loginService.document.getElementById('faviconIcon')
            .setAttribute('href', `${this.baseURL}${this.loginService.config.favicon}`);

          localStorage.setItem('favIcon', this.loginService.config.favicon);
        }

        if (this.settings.FrolaEditorOptions) {
          localStorage.setItem('FrolaEditorOptions', this.settings.FrolaEditorOptions);
        }
        else
          localStorage.removeItem('FrolaEditorOptions');

        const currentUser = this.storageManager.getDataObject(KEYS.CURRENT_USER);
        if (currentUser) {
          currentUser['HidePortalObjectListOptionsColumn'] = res.HidePortalObjectListOptionsColumn === true ? true : false;
          this.storageManager.savePermanentData(currentUser, KEYS.CURRENT_USER);
        }

        //if (this.settings &&
        //  this.settings.boolKeyField
        //  && (!this.user.keyValue.length || this.user.keyValue.length === 0)) {
        //  this.user.keyValue = "";
        //}

        if (this.settings &&
          this.settings.boolKeyField) {
          const encryptedKey = this.storageManager.localStorageGetItem(KEYS.ENCRYPTION_KEY);
          if (encryptedKey) {
            const decrypted = CryptoJS.AES.decrypt(encryptedKey, "8Portal10Ki").toString(CryptoJS.enc.Utf8);
            this.user.keyValue = decrypted;
            this.user.saveKey = true;
          }
          else {
            this.user.keyValue = "";
            this.user.saveKey = false;
          }
        }

        if (res && res.constUpgradeTest === true) {
          this.classes += ' login-page-test';
        }

        if (res && res.constUpgradeDev === true) {
          this.classes += ' login-page-dev';
        }

        this.setUpLogoAndMessage();
        //Autologin for SAML
        localStorage.setItem('displaySAML', JSON.stringify(this.settings.boolSAMLAuthentication));
        if (this.settings.boolSAMLAuthentication == true && this.user.usern && this.user.saveun) {
          var samlLoginData = localStorage.getItem(`SAML-${this.user.usern}`);
          if (samlLoginData) {
            var jsonSAMLLoginData = JSON.parse(samlLoginData);
            if (this.shouldAutoLogin()) {
              jsonSAMLLoginData.usern = this.user.usern;
              if (this.user.usern == jsonSAMLLoginData.usern) {
                this.loginUser(this.user, true);
              }
            }
          }
        }
      }

      const requestedpage = localStorage.getItem('requestedPage');
      const companyNotes = this.getCompanyNoteSettings();
      const synopsisSelection = this.getSynopsisSelections();
      if (companyNotes) {
        companyNotes.forEach(item => {
          localStorage.setItem(`companyNote-${item.objectID}`, JSON.stringify(item));
        });
      }

      if (synopsisSelection) {
        synopsisSelection.forEach(item => {
          const key = Object.keys(item)[0];
          localStorage.setItem(key, JSON.stringify(item[key]));
        });
      }

      if (typeof requestedpage !== 'undefined' && requestedpage !== null) {
        localStorage.setItem('requestedPage', requestedpage);
      }

      if (this.settings && this.settings.boolKeyField) {
        localStorage.setItem("boolKeyField", this.settings.boolKeyField);
      }
      else {
        localStorage.removeItem("boolKeyField");
      }
    } catch (error) {
      console.log('error: ', error);
      this.loader.hide();
    } finally {
      this.loader.hide();
    }

  }

  private setUpLogoAndMessage(): void {
    if (this.paramList.logo)
      this.settings.image = this.paramList.logo;

    if (this.paramList.message)
      this.settings.title = this.paramList.message;
  }

  private CheckCookieConsent() {
    if (!this.cookieService.check('CookieConsentAccepted'))
      this.cookieConsentAccepted = false;
    else
      this.cookieConsentAccepted = true;

    // if (localStorage.getItem('CookieConsentAccepted') !== null) {
    //   this.cookieConsentAccepted = true;
    // }
  }

  private SetUpDemoCredentials() {
    const href = window.location.href;

    if (href === 'http://demo.siportal.com/v4/login') {
      this.user.usern = 'admin@itdemo';
      //this.user.password = '';
    }
    if (href === 'https://demo.siportal.com/v4/login') {
      this.user.usern = 'admin@itdemo';
      //this.user.password = '';
    }
    if (href === 'https://demo.it-portal.com/v4/login') {
      this.user.usern = 'admin@itdemo';
      //this.user.password = '';
    }
    if (href === 'http://pi.siportal.com/v4/login') {
      this.user.usern = 'admin@itdemo';
      //this.user.password = '';
    }

  }

  submit(user: User) {

    this.loading = true;

    if (this.settings && this.settings.boolKeyField) {
      this.loginService.validateKey(user)
        .pipe(
          // We will add a delay here to wait for app to settle down
          delay(2500),
        )
        .subscribe(response => {
          if (response.boolValidKey == 'true' || response.boolValidKey == true) {
            // Save key in encrypted format in localStorage
            if (user.saveKey) {
              const keyEncrypted = CryptoJS.AES.encrypt(user.keyValue, "8Portal10Ki").toString();
              this.storageManager.localStorageSetItem(KEYS.ENCRYPTION_KEY, keyEncrypted);
            }
            else
              localStorage.removeItem(KEYS.ENCRYPTION_KEY);

            this.loginUser(user);
          } else {
            this.loading = false;
            if (this.process2FA(response))
              return;
            this.encryptionKeyError = 'Invalid Encryption Key!';
          }
        }, error => {
          this.loading = false;
          console.log('error: ', error);
        });
    } else {
      this.loginUser(user);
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
            this.twoFAAuthModel = response;
            this.twoFAAuthRequired = true;
            if (response.hasOwnProperty("2FASetup"))
              this.twoFASetup = response["2FASetup"];
            else
              this.twoFASetup = false;

            return true;
          }
        }
        else {
          this.twoFAAuthModel = response;
          this.twoFAAuthRequired = true;
          if (response.hasOwnProperty("2FASetup"))
            this.twoFASetup = response["2FASetup"];
          else
            this.twoFASetup = false;

          return true;
        }
      }
    }

    return false;
  }

  private loginUser(user: User, autoLogin = false) {
    this.loader.show();
    if (this.settings.boolSAMLAuthentication) {
      this.user.usern = this.user.usern.trimEnd();
    }
    this.loginService.login(user, this.displaySAML, this.settings)
      .pipe(
        delay(1000),
      )
      .subscribe(response => {
        if (response) {
          if (response.hasOwnProperty("Login") && (response.Login == "false" || response.Login == false || response.Login.indexOf("Failed") >= 0)) {
            this.loading = false;
            this.loader.hide();
            if (this.settings.boolSAMLAuthentication === true) {
              if (this.displaySAML == true) {
                if (response.Error)
                  this.loginError = response.Error;
                else
                  this.loginError = "We were unable to verify the credentials you entered, please try again.";

                this.HideLoginErrorAfter5sec();
              }

              this.displaySAML = true;
              this.displaySAMLAuthenticationLink = true;
              if (this.settings.boolKeyField) {
                setTimeout(() => {
                  document.getElementById('login-password').focus();
                }, 0);
              }
            } else {
              if (response.Error)
                this.loginError = response.Error;
              else
                this.loginError = "We were unable to verify the credentials you entered, please try again.";

              this.HideLoginErrorAfter5sec();

              this.googleAuth = response;
            }
          } else {
            this.loader.hide();
            //Autologin for SAML
            if (this.settings.boolSAMLAuthentication == true && this.user.usern && this.user.saveun) {
              //var samlLoginData = localStorage.getItem(`SAML-${this.user.usern}`);
              const object = { user: this.user.usern, timestamp: new Date() };
              localStorage.setItem('SAML-' + this.user.usern, JSON.stringify(object));
            }
            else {
              localStorage.removeItem('SAML-' + this.user.usern);
            }

            if (response.ObjectTypeConfiguration)
              localStorage.setItem('ObjectTypeConfiguration', JSON.stringify(response.ObjectTypeConfiguration));

            if (response.Redirect) {
              window.location.replace(this.baseURL + response.Redirect);
            }

            if (response.SAMLAuth) {
              this.loginService.loginSettings(this.paramList)
                .subscribe(res => {
                  if (res) {
                    this.loader.hide();
                    this.storageManager.savePermanentData(res, KEYS.LOGIN_SETTING);
                  }
                }, error => {
                  console.log('error: ', error);
                });

              if (this.paramList.redirectUrl)
                localStorage.setItem("redirectUrl", this.paramList.redirectUrl);

              window.location.replace(this.baseURL + response.SAMLAuth);
              return;
            }

            if (response.updateIsAvailable) {
              this._checkUpdateService.setUpdateIsAvailable(true);
            }

            if (response.LockErrorMessage) {
              this.ismaintenanceError = true;
              this.HTTPSProtocol = true;
              //this.maintenanceError = response.LockErrorMessage;
              return;
            }

            if (response.ResetPassword === true) {
              window.location.replace(this.baseURL + '/?rID=pwd&reset=1&p4=1');
            }

            if (response.hasOwnProperty("keyRequired")) {
              if (response.keyRequired == true) {
                this.settings.boolKeyField = true;
                this.loading = false;
                this.loginError = "Please enter your encryption key to login.";
                this.HideLoginErrorAfter5sec();
                return;
              }
            }

            if (response.GAuthRequired == true || response.GAuthRequired == 'true') {
              this.gAuthSetup();
              return;
            }

            if (response.RadiusRequired == true || response.RadiusRequired == 'true') {
              this.RadiusRequired = true;
              this.loading = false;
              return;
            }

            if ((response.DuoAuthRequired == true || response.DuoAuthRequired == 'true') && response.DuoAuthSettingID) {
              this.duoAuth();
              return;
            }

            if ((response.YubiKeyAuthRequired == true || response.YubiKeyAuthRequired == 'true') && response.YubiKeyAuthSettingID) {
              this.yubiKeyAuth();
              return;
            }

            if (this.process2FA(response))
              return;

            if (response.PortalAuth === true) {
              this.portalAuth = true;
              this.loginResponse = response;
              return;
            }

            if (response.v4UpgradePortal == true || response.v4UpgradePortal == 'true') {
              window.location.replace(this.baseURL + '/portal3');
            }

            if (response.v3Redirect) {
              window.location.replace(this.baseURL + response.v3Redirect);
              return;
            }

            if (response.ErrorMessage) {
              localStorage.setItem('errorMessage', response.ErrorMessage) //response.ErrorMessage;
            }

            if (response.Error) {
              localStorage.setItem('errorMessage', response.Error) //response.ErrorMessage;
            }

            if (response.CompanyInactiveStatuses) {
              localStorage.setItem('companyInactiveStatuses', JSON.stringify(response.CompanyInactiveStatuses));
            }


            if (response.HideHelpImport) {
              localStorage.setItem('hideHelpImport', "true");
            }

            if (response.HideHelp) {
              localStorage.setItem('hideHelp', "true");
            }



            //this.sideBarService.manualUpdate.next(null);
            this.loader.show();
            this.loginService.loginSettings(this.paramList)
              .subscribe(res => {
                if (res) {
                  this.loader.hide();
                  this.storageManager.savePermanentData(res, KEYS.LOGIN_SETTING);
                  const currentUser = this.storageManager.getDataObject(KEYS.CURRENT_USER);
                  if (currentUser) {
                    currentUser['HidePortalObjectListOptionsColumn'] = res.HidePortalObjectListOptionsColumn === true ? true : false;
                    this.storageManager.savePermanentData(currentUser, KEYS.CURRENT_USER);
                  }

                }
              }, error => {
                console.log('error: ', error);
              });

            const settings = response.widgetSettings ? JSON.parse(response.widgetSettings) : {};

            if (!(Object.entries(settings).length === 0 && settings.constructor === Object)) {
              response.widgetSettings = settings.widgets;

              if (settings.datagrids) {
                if (settings.datagrids.length) {
                  const datagrids = settings.datagrids;

                  for (let i = 0; i < datagrids.length; i++) {
                    localStorage.setItem(datagrids[i].Key, JSON.stringify(datagrids[i].Value));
                  }
                }
              }
            } else {
              response.widgetSettings = '';
            }

            if (this.settings && this.settings.timeout) {
              this.user.timeout = this.settings.timeout;
            }

            this.getColumns(response);

            if (response.RecentCompanyList) {
              try {

                JSON.parse(response.RecentCompanyList);
                localStorage.setItem(KEYS.RECENT_COMPANY_LIST, response.RecentCompanyList)
              } catch (e) {

              }
            }

            //response.P5SetupRequired = true; // Make false for now so user can user can use it if any issue in generate token. Later will add proper fix and return error.

            if (response.P5SetupRequired == undefined || response.P5SetupRequired === true) {
              this.handleLoginResponse(response);
            }
            else {
              // Get Portal5 Login Token

              var portal5Secret = "";
              this.loader.show();
              this.loginService.getPortal5LoginToken()
                .subscribe(responsePortal5Token => {
                  if (responsePortal5Token) {
                    this.loader.hide();
                    if (responsePortal5Token.Success === true) {
                      portal5Secret = responsePortal5Token.V3v4Secret;

                      this.loginService.portal5Login(portal5Secret, responsePortal5Token.LoginCompanyName)
                        .subscribe(responseP5Login => {

                          if (responseP5Login) {
                            if (responseP5Login.Success === true) {

                              this.loginService.storeP5TokenToPortal3(responseP5Login.JWTToken)
                                .subscribe(responseToken => {
                                });

                              this.storageManager.deleteData(KEYS.CURRENT_USER);

                              this.storageManager.saveSessionData(
                                {
                                  token: responseP5Login.JWTToken,
                                  secret: portal5Secret,
                                  loginCompany: responsePortal5Token.LoginCompanyName
                                }, KEYS.PORTAL5_TOKEN);

                              this.handleLoginResponse(response);
                            }
                            else {
                              //this.loginError = response.Message;
                              //this.HideLoginErrorAfter5sec();
                              //return;
                              this.handleLoginResponse(response);
                              console.log("Issue with Portal5 Login-1");
                            }
                          }
                          else {
                            this.handleLoginResponse(response);
                          }
                        }, error => {
                          this.handleLoginResponse(response);
                          console.log('error: ', error);
                        })
                    }
                    else {
                      //this.loginError = responsePortal5Token.Message;
                      //this.HideLoginErrorAfter5sec();
                      //return;
                      this.handleLoginResponse(response);
                      console.log("Issue with Portal5 Login-1");
                    }
                  }
                }, error => {
                  this.handleLoginResponse(response);
                  console.log('error: ', error);
                });
            }
          }
        } else {
          this.loading = false;
          this.loader.hide();
          console.log('Login Failed');
        }
      }, error => {
        this.loading = false;
        console.log('error: ', error);
        // this.googleAuth = { login: true }
        this.loader.hide();
      });
  }

  handleLoginResponse(response) {
    this.loading = false;

    if (response && !response.hasOwnProperty("Error"))
      this.toastr.success(this.translate.instant('langLoginSuccess'));

    const requestedPage = localStorage.getItem('requestedPage');
    this.storageManager.savePermanentData(response, KEYS.CURRENT_USER);

    this.sideBarService.login.next(true);
    this.sideBarService.manualUpdate.next(null);


    this._userInfoStateService.userData$.next(response);
    localStorage.removeItem(KEYS.ADD_OBJECT_URL);

    if (this.isKBPortal) {
      if (this.paramList.redirectUrl) {
        this.router.navigateByUrl(this.paramList.redirectUrl);
      }
      else if (this.redirectUrl) {
        this.router.navigateByUrl(this.redirectUrl);
      }
      else
        this.router.navigate(['/app/kbs'], { queryParams: { ClientID: 0, All: 1 } });
    }
    else {
      //if (response.AccessLevel === 0 && response.Inventory === false) {
      //  if (this.paramList.redirectUrl) {
      //    this.router.navigateByUrl(this.paramList.redirectUrl);
      //  }
      //  else if (this.redirectUrl) {
      //    this.router.navigateByUrl(this.redirectUrl);
      //  }
      //  else {
      //    this.router.navigate(['/app/contacts/' + response.MyClientID + '/' + response.MyContactID]);
      //  }
      //}
      if (response.Inventory === false) {
        this.router.navigate(['/app/dashboard']);
      }
      else if (response.AccessLevel === 0) {
        localStorage.setItem('clientId', response.AccessLevelIntValue);

        if (this.paramList.redirectUrl) {
          this.router.navigateByUrl(this.paramList.redirectUrl);
        } else if (this.redirectUrl) {
          this.router.navigateByUrl(this.redirectUrl);
        }
        else {
          this.router.navigate(['/app/companies/' + response.AccessLevelIntValue]);
        }
      } else {
        if (typeof requestedPage !== 'undefined' && requestedPage !== null) {
          const redirectUrl = requestedPage.match(/redirectUrl=([^&]*)/)?.[1] || null;
          if (redirectUrl)
            this.router.navigateByUrl(decodeURIComponent(redirectUrl));
          else
            this.router.navigateByUrl(requestedPage);
        } else {
          const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
          if (this.paramList.redirectUrl && this.paramList.redirectUrl != "/app/dashboard") {
            this.router.navigateByUrl(this.paramList.redirectUrl);
          }
          else if (this.redirectUrl) {
            this.router.navigateByUrl(this.redirectUrl);
          }
          else if (currentUser && currentUser.DefaultClientID && currentUser.DefaultClientID !== '0') {
            // Check if default client id property is provided in the current user data.
            // If provided, redirect to company dashboard
            this.router.navigate([`/app/companies/${currentUser.DefaultClientID}`]);
          }
          else {
            this.router.navigate(['/app/dashboard']);
          }
        }
      }
    }
    var setting = this.storageManager.localStorageGetItem(KEYS.LOGIN_SETTING);
    if (1 == 1) {
    //if (setting && setting['NewNavigationMenu']) {
      const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      var previousMenu;
      if (GlobalConstants.clientId)
        previousMenu = this.storageManager.localStorageGetItem('Client_' + GlobalConstants.clientId + '_' + KEYS.PREVIOUS_MENU + '_' + currentUser.UserID);
      else
        previousMenu = this.storageManager.localStorageGetItem(KEYS.GLOBAL_PREVIOUS_MENU + '_' + currentUser.UserID);

      if (previousMenu)
        this.sideBarService._UpdatePreviousLeftMenu(previousMenu)
    }
    this.loader.hide();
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
  }

  private HideLoginErrorAfter5sec() {
    setTimeout(() => {
      if (this.loginError) {
        this.loginError = '';
      }
    }, 5000);
  }

  setForgotPassword() {
    //window.location.href = this.baseURL + this.settings.linkForgotPassword;
    // window.open(this.baseURL + this.settings.linkForgotPassword, "_blank");

    this.isForgotPassword = !this.isForgotPassword;
  }

  getOneTimePassword(username: string) {
    if (username) {
      window.open(this.baseURL + this.settings.linkOneTimePassword + username, '_blank');
    }
  }

  setEnableGoogleAuth() {
    this.googleAuth = null;
    this.loginService.enableGoogleAuth(this.settings.linkEnableGoogleAuth)
      .subscribe(response => this.googleAuth = response,
        error => console.log('error: ', error));
    // window.open(this.baseURL + this.settings.linkEnableGoogleAuth, "_blank");
  }

  setSAMLAuthentication() {
    if (this.user && this.user.password)
       this.user.password = '';
    //window.location.href = this.baseURL + this.settings.linkSAMLAuthentication;
    // window.open(this.baseURL + this.settings.linkSAMLAuthentication, "_blank");

    this.displaySAML = false;
    this.displaySAMLAuthenticationLink = false;
    localStorage.setItem('displaySAML', JSON.stringify(this.displaySAML));
  }

  setAuthOption = (showOptions: boolean) => { this.showAuthOption = showOptions; };

  closeCookieConsentDialog() {
    // (document.querySelector('.cc-window') as HTMLElement).style.opacity = '0';
    const dateNow = new Date();
    dateNow.setDate(dateNow.getDate() + 365);
    this.cookieService.set('CookieConsentAccepted', 'true', dateNow);
    this.cookieConsentAccepted = false;
    // localStorage.setItem('CookieConsentAccepted', 'true');
  }

  closeAlert() {
    this.loginError = '';
    this.maintenanceError = '';
    this.encryptionKeyError = '';
  }

  private getCompanyNoteSettings(): any[] {
    const items = { ...localStorage };
    const result = [];

    for (const key in items) {
      if (key.startsWith('companyNote')) {
        result.push(JSON.parse(localStorage.getItem(key)));
      }
    }

    return result;
  }

  private getSynopsisSelections(): any[] {
    const items = { ...localStorage };
    const result = [];

    for (const key in items) {
      if (key.startsWith(KEYS.SYNOPSIS_SELECTION)) {
        const obj = JSON.parse(localStorage.getItem(key));
        result.push({ [key]: obj });
      }
    }

    return result;
  }

  setForgotUserName() {
    this.isForgotUserName = !this.isForgotUserName;
  }

  onSubmitForgotUserName() {
    this.forgotUserNameSuccess = "";
    this.errorMessage = "";
    if (this.email == "")
      this.loginError = "Kindly input email";
    else {
      this.loader.show();
      this.loginService.forgotUserName(this.email, this.user.loginCompany)
        .subscribe(response => {
          this.loader.hide();
          if (response) {
            if (response.Success == false) {
              this.errorMessage = response.Message;
              setTimeout(() => {
                this.errorMessage = '';
              }, 5000);
            }
            else {
              this.forgotUserNameSuccess = response.Message;
              setTimeout(() => {
                this.forgotUserNameSuccess = '';
              }, 5000);
            }
          } else {
            console.log('ForgotUsername failed.');
          }
        }, error => {
          console.log('error: ', error);
          // this.googleAuth = { login: true }
          this.loader.hide();
        });
    }
  }

  onGAuthComplete(reason) {
    if (reason == "EXCEED_ATTEMPTS")
      this.GAuthRequired = false;
    this.checkPreviousLogin();
  }

  onTwoFAAuthComplete(reason) {
    if (reason) {
      if (reason == "EXCEED_ATTEMPTS" || reason == "error")
        this.twoFAAuthRequired = false;
      else if (reason.indexOf("INVALID_OTP<ac>") >= 0) {
        this.twoFAAuthRequired = false;
        this.loginError = reason.replace("INVALID_OTP<ac>", "");
        this.HideLoginErrorAfter5sec();
        return;
      }
    }

    this.checkPreviousLogin();
  }

  public async gAuthSetup() {
    try {
      this.loader.show();
      const response = await this.loginService.gAuthSetup().toPromise();
      this.gAuthModel = response;

      if (this.gAuthModel.hasOwnProperty("QRCode")) {
        this.gAuthModel.QRCode = this.gAuthModel.QRCode.replace("https://chart.googleapis.com/chart?cht=qr&chs=200x200&chl=", "");
        this.gAuthModel.QRCode = this.gAuthModel.QRCode.replace("http://chart.googleapis.com/chart?cht=qr&chs=200x200&chl=", "");
        this.gAuthModel.QRCode = decodeURIComponent(this.gAuthModel.QRCode);
      }

      this.GAuthRequired = true;
    } catch (error) {
      this.errorMessage = 'Error while get GoogleAuth setup.';
    } finally {
      this.loader.hide();
    }
  }

  public async duoAuth() {
    try {
      this.loader.show();
      const response = await this.loginService.getDuoSingRequest().toPromise();
      if (response) {
        if (response.Success === true) {
          this.DuoAuthRequired = true;
          var data = JSON.parse(response.Message);
          DuoWebSDK.init({
            iframe: "duo_iframe",
            host: data.host,
            sig_request: data.sign_request,
            submit_callback: this.verifyDuoAuthResponse.bind(this),
          });
        }
        else
          this.errorMessage = 'Error while get duo sign request.';
      }

    } catch (error) {
      this.errorMessage = 'Error while get duo sign request.';
    } finally {
      this.loader.hide();
    }
  }

  public async verifyDuoAuthResponse(response: any) {
    try {
      this.loader.show();
      const result = await this.loginService.validateDuoSignRequest(response.elements.sig_response.value).toPromise();
      if (result) {
        if (result.Success === true) {
          this.checkPreviousLogin();
        }
      }
      else {
        this.errorMessage = 'Error while authorize duo request.';
      }
    } catch (error) {
      this.errorMessage = 'Error while authorize duo request.';
    } finally {
      this.loader.hide();
    }
  }

  logout() {
    this.layoutService.logout().subscribe(res => {
      // Clear all session storage variables
      sessionStorage.clear();
      window.location.reload();
    }, error => {
      console.log('error', error);
      this.loader.hide();
    });
  }

  onSaveUsernameChanged(e) {
    console.log(e.target.checked);
  }

  toogleZoom(zoom) {
    //var canZoom = false;

    //if (navigator.userAgent.toLowerCase().indexOf('firefox') > -1) {
    //  canZoom = false;
    //}
    //else
    //  canZoom = true;
    if (zoom == 'sm') {
      $("body").addClass('layout-zoom-small');
      $("body").addClass('layout-zoom-small-body');
      $("body").addClass('layout-zoom-small-html');
      $("body").removeClass('layout-zoom');
      $("body").removeClass('zoom-body');
      $("body").removeClass('zoom-html');
    }
    if (zoom == 'md') {
      $("body").addClass('layout-zoom');
      $("body").addClass('zoom-body');
      $("body").addClass('zoom-html');
      $("body").removeClass('layout-zoom-small');
      $("body").removeClass('layout-zoom-small-body');
      $("body").removeClass('layout-zoom-small-html');
    }
    if (zoom == 'lg') {
      $("body").removeClass('layout-zoom');
      $("body").removeClass('zoom-body');
      $("body").removeClass('zoom-html');
      $("body").removeClass('layout-zoom-small');
      $("body").removeClass('layout-zoom-small-body');
      $("body").removeClass('layout-zoom-small-html');
    }

    //if (zoom) {
    //  $("body").addClass('layout-zoom');
    //  $("body").addClass('zoom-body');
    //  $("body").addClass('zoom-html');
    //}
    //else {
    //  $("body").removeClass('layout-zoom');
    //  $("body").removeClass('zoom-body');
    //  $("body").removeClass('zoom-html');
    //}
  }

  onSubmitForgotPassword() {
    this.forgotPasswordSuccess = "";
    this.errorMessage = "";
    if (this.username == "")
      this.loginError = "Kindly input username";
    else {
      var data = {
        Data: {
          UserName: this.username,
          Version: "4",
          Company: this.user.loginCompany
        }
      }
      this.loader.show();
      this.loginService.forgotPassword(data)
        .subscribe(response => {
          this.loader.hide();
          if (response) {
            if (response.Success == false) {
              this.errorMessage = response.Message;
              setTimeout(() => {
                this.errorMessage = '';
              }, 5000);
            }
            else {
              this.forgotPasswordSuccess = response.Message;
              setTimeout(() => {
                this.forgotPasswordSuccess = '';
              }, 5000);
            }
          } else {
            console.log('ForgotPassword failed.');
          }
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }
  }

  setRegister() {
    this.isRegister = !this.isRegister;
  }

  onSubmitRegister() {
    this.registerUserNameSuccess = "";
    this.errorMessage = "";
    if (this.email == "")
      this.errorMessage = "Kindly input email";
    else {
      this.loader.show();
      this.loginService.registerUser(this.email, this.user.loginCompany)
        .subscribe(response => {
          this.loader.hide();
          if (response) {
            if (response.Success == false)
              this.errorMessage = response.Message;
            else
              this.registerUserNameSuccess = response.Message;
          } else {
            console.log('Register User failed.');
          }
        }, error => {
          console.log('error: ', error);
          // this.googleAuth = { login: true }
          this.loader.hide();
        });
    }
  }

  onPauthComplete(reason) {
    this.checkPreviousLogin();
  }

  getUserNameErrorMessage() {
    if (this.isKBPortal) {
      return this.translate.instant('langPleaseEnterYourEmailAddress');
    }
    else
      return this.translate.instant("langPleaseEnterYourUsername");
  }

  getUserNamePlaceHolder() {
    if (this.isKBPortal) {
      return this.translate.instant('langEmailAddress');
    }
    else return this.translate.instant("langUsername");
  }

  setUserTimeOut() {
    const currentUser = this.storageManager.getDataObject(KEYS.CURRENT_USER);
    if (currentUser) {
      currentUser['timeout'] = this.user.timeout;
      this.storageManager.savePermanentData(currentUser, KEYS.CURRENT_USER);
    }
  }

  public async yubiKeyAuth() {
    this.YubiKeyAuthRequired = true;
    this.YubiKeyCode = "";
  }

  cancelYubiKeyAuthentication() {
    this.logout();
  }

  async submitYubiKeyAuth() {
    try {
      if (this.YubiKeyCode) {
        this.loader.show();
        const result = await this.loginService.validateYubiKeyOTP(this.YubiKeyCode).toPromise();
        if (result) {
          if (result.Success === true) {
            this.checkPreviousLogin();
          }
          else {
            this.loginError = this.translate.instant("langInvalidYubiKey")
          }
        }
        else {
          this.loginError = this.translate.instant("langErrorAuthYubiKey")
        }
      }
    } catch (error) {
      this.loginError = this.translate.instant("langErrorAuthYubiKey")
    } finally {
      this.loader.hide();
    }
  }


  async onRadiusComplete(reason) {
    if (reason == "EXCEED_ATTEMPTS" || reason == "error") {
      this.loader.show();
      await this.loginService.finalLogout().toPromise();
      this.loader.hide();
      this.RadiusRequired = false;
    }
    else {
      this.checkPreviousLogin();
    }
  }

  shouldAutoLogin(): boolean {
    const loginAtData = JSON.parse(localStorage.getItem(`SAML-${this.user.usern}`));
    if (!loginAtData) {
      return false;
    }

    const loginAt = new Date(loginAtData.timestamp);
    const now = new Date();

    const diffTime = now.getTime() - loginAt.getTime();
    var diffMins = Math.round(diffTime / 60000); // minutes

    if (diffMins >= 10) {
      return true;
    }
    else {
      return false;
    }

  }

  setEnable2FA() {
    this.loginService.enalble2FA().subscribe((res) => {
      if (res) {
        if (res.error == "false" || res.error == false)
          this.toastr.success(res.Message);
        else
          this.toastr.error(res.Message);
      }
    });
  }

  saveKey(event) {
    if (event.target.checked && this.settings && this.settings.boolKeyField && this.user.savepw) {
      this.user.saveKey = true;
      this.savePassword = true;
    }
    else {
      this.user.saveKey = false;
      this.savePassword = false;
    }
  }
 
}

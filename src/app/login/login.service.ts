import { Injectable, Inject, OnDestroy } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { DOCUMENT } from '@angular/common';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap, take } from 'rxjs/operators';
import { AppConfig } from '../app.config';
import { Router } from '@angular/router';
import HttpStatusCode from '../services/http-status-code.enum';
import { User } from './login.model';
import { KEYS } from '../services/keys';
import * as CryptoJS from 'crypto-js';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';

@Injectable()
export class LoginService implements OnDestroy {
  config: any;
  document: any;
  interval: any;
  logoutInterval: any;
  popupInterval: any;

  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
    public router: Router,
    private storageManager: LocalStoreManager,
    private _translate: TranslateService,
    @Inject(DOCUMENT)
    private _document
  ) {
    this.config = _config.getConfig();
    this.document = _document;

    //this.setAutomaticLogoutTimeout();
    this.clearAllInterval();
  }
  private readonly API_URL = this._config.config.apiURL + '/login';

  ngOnDestroy(): void {
    this.clearAllInterval();
  }

  getUrlVars(url) {
    var vars = [], hash;
    var hashes = url.slice(url.indexOf('?') + 1).split('&');
    for (var i = 0; i < hashes.length; i++) {
      hash = hashes[i].split('=');
      vars.push(hash[0]);
      vars[hash[0]] = hash[1];
    }
    return vars;
  }

  loginSettings(paramList: any): Observable<any> {

    let urlParams = '';
    let count: number = 0;
    for (const key in paramList) {
      if (key !== 'redirectUrl' && paramList[key]) {
        urlParams += (count == 0 ? '/?' : '&') + key + '=' + paramList[key];
        count++;
      }
    }

    if (count == 0)
      urlParams += '/?rID=Settings&D=1';
    else if (!paramList.hasOwnProperty('rID'))
      urlParams += '&rID=Settings&D=2';

    const endpoint = `${this.API_URL}${urlParams}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  login(user: any, displaySAML: boolean, settings: any): Observable<any> {

    user.saveun = user.saveun ? 'on' : '';
    user.savepw = user.savepw ? 'on' : '';
    user.saveKey = user.saveKey ? 'on' : '';

    const body = new URLSearchParams();
    body.set('B1', user.B1);
    body.set('Version', user.version);

    if (((settings && settings.serviceArea && settings.serviceArea.toLowerCase() == "kb")
      || this._config.config.rootURL.toLowerCase().includes("kb.siportal.com"))
      && !user.usern.includes("@siportal.com")
      && !user.usern.includes("@itportal.com")) {
      body.set('usern', user.usern);
      body.set('password', 'password');
    }
    else if (((settings && settings.serviceArea && settings.serviceArea.toLowerCase() == "demo")
      || this._config.config.rootURL.toLowerCase().includes("demo.itportal.com"))
      && !user.usern.includes("@siportal.com")
      && !user.usern.includes("@itportal.com")) {
      body.set('usern', user.usern);
      body.set('password', 'Demo2022');
    }
    else {
      if (!displaySAML) {
        body.set('samlusern', user.usern);
      } else {
        body.set('usern', user.usern);
      }

      if (user.password) {
        body.set('password', user.password);
      }
    }

    if (user.savepw)
      body.set('timeout', "480");
    else
      body.set('timeout', user.timeout);

    if (user.loginCompany)
      body.set('LoginCompany', user.loginCompany);
    if (user.saveun)
      body.set('saveun', user.saveun);
    if (user.savepw)
      body.set('savepw', user.savepw);
    if (user.saveKey)
      body.set('saveKey', user.saveKey);
    if (user.keyValue) {
      body.set('KeyField', user.keyValue);
    }
    if (user.hash)
      body.set('hash', user.hash);

    const endpoint = `${this.API_URL}/?rID=Login`;


    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  logout() {
    const endpoint = `${this.API_URL}/?rID=Logout`;
    const endpointP5 = `${this._config.config.p5apiURL}/user/logout`;

    //var currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    //if (currentUser.P5SetupRequired != undefined && currentUser.P5SetupRequired != null && currentUser.P5SetupRequired == false) {
    //  return this.http.get<any>(endpoint).pipe(
    //    switchMap(res => this.http.post<any>(endpointP5, null, this.getRequestHeaders()).pipe(
    //      catchError(err => {
    //        return throwError(err);
    //      }
    //      )),
    //    ));
    //}
    //else {
    //  return this.http.get<any>(endpoint)
    //    .pipe(
    //      catchError(err => {
    //        return throwError(err);
    //      })
    //    );
    //}

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public checkPreviousLogin(): Observable<any> {
    var endpoint = `${this.API_URL}/?rID=Login`;

    var redirectURL = this.getUrlVars(window.location.href)["redirectUrl"];

    if (redirectURL)
      endpoint = endpoint + "&redirectURL=" + redirectURL;

    return this.http.post<any>(endpoint, null, {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded'
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  validateKey(user: any): Observable<any> {
    let endpoint = `${this.API_URL}${'/?rID=TestKey&User='}${user.usern}`;

    if (user.loginCompany) {
      endpoint += `&LoginCompany=${user.loginCompany}`;
    }

    var key = (user.saveKey && (user.saveKey == "true" || user.saveKey == true || user.saveKey == "on")) ? "on" : user.saveKey;
    if (key) {
      endpoint += `&saveKey=${key}`;
    }

    const _body = `${'Key='}${encodeURIComponent(user.keyValue)}`;
    return this.http.post<any>(endpoint, _body, {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded'
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  enableGoogleAuth(url: any): Observable<any> {
    const endpoint = `${this._config.config.rootURL}${url}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  GenerateTP(): Observable<any> {
    const endpoint = `${this.API_URL}/?rID=GenerateTP`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  gAuthSetup(): Observable<any> {
    const endpoint = `${this.API_URL}/?rID=GauthSetup`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  TwoFASetup(data): Observable<any> {

    const body = new URLSearchParams();
    body.set('SecurityQuestion', data.SecretQuestion);
    body.set('SecurityAnswer', data.SecretAnswer);

    let endpoint = `${this.API_URL}/?rID=2FASetup`;

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  sendOTP(): Observable<any> {
    const endpoint = `${this.API_URL}/?rID=OTP`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkGAuthOtp(data): Observable<any> {

    const body = new URLSearchParams();
    body.set('GOTP', data.GOTP);
    body.set('RememberGOTP', data.RememberGOTP);

    let endpoint = `${this.API_URL}/?rID=CheckGAuthOTP`;

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  validateOTP(data): Observable<any> {

    const body = new URLSearchParams();
    body.set('answer', data.Answer);
    body.set('password', data.Password);

    let endpoint = `${this.API_URL}/?rID=Validate2FAOTP`;

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  setupPassword(token, password, confirmPassword, additionalParams: any = null): Observable<any> {

    const body = new URLSearchParams();
    body.set('token', token);
    body.set('password', password);
    body.set('confirmPassword', confirmPassword);

    if (additionalParams) {
      for (const k of Object.keys(additionalParams)) {
        if (additionalParams[k]) {
          body.set(k, additionalParams[k]);
        }
      }
    }

    let endpoint = `${this.API_URL}/?rID=SetupUserPassword`;
    if (additionalParams) {
      for (const k of Object.keys(additionalParams)) {
        if (additionalParams[k]) {
          endpoint += `${k}=${additionalParams[k]}`;
        }
      }
    }

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  forgotUserName(email, companyName = null): Observable<any> {

    const body = new URLSearchParams();
    body.set("LoginCompany", companyName);
    body.set('Email', email);
    const endpoint = `${this.API_URL}/?rID=ForgotUserName`;

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  forgotPassword(data): Observable<any> {
    const endpoint = `${this.API_URL}/?rID=PasswordRequest`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  resetPassword(data): Observable<any> {
    const endpoint = `${this.API_URL}/?rID=PasswordReset`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  //
  // Portal Auth related functions
  //

  /**
   * Performs a test to validate secret key and one time password, generated by the Portal Auth mobile app.
   * 
   * @param secretKey is the secret key from the app
   * @param otp is the one time password from the app
   * @returns an Observable of this HTTP call (POST)
   */
  testPortalAuthSecretOtp(secretKey: string, otp: string) {
    const endpoint = `${this.API_URL}/?rID=TestITPAuthKey`;

    if (!secretKey || !otp) {
      throw new Error('Secret and OTP should be provided for this function to work.');
    }

    const data = {
      Data: {
        Key: otp,
        Secret: secretKey,
      }
    };

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Submits a portal key that have been previously been tested.
   * 
   * @param portalAuthKey is the Portal Auth key generated by the app
   * @param oneTimeKey is the one time key valid for this submition
   * @returns the Observable of this HTTP call (POST)
   */
  submitPortalAuthKey(portalAuthKey: string, oneTimeKey: string) {
    const endpoint = `${this.API_URL}/?rID=SubmitPortalAuthKey`;

    if (!portalAuthKey || !oneTimeKey) {
      throw new Error('Secret and OTP should be provided for this function to work.');
    }

    const data = {
      Data: {
        PortalAuthKey: portalAuthKey,
        OneTimeKey: oneTimeKey,
      }
    };

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => throwError(err))
      );
  }

  /**
   * Validates the one time password against the server.
   * 
   * @param otp is the one time password generated by the app
   * @returns an Observable of this HTTP call (POST)
   */
  validatePortalAuth(otp: string) {
    const endpoint = `${this.API_URL}/?rID=ValidateITPortalAuth`;

    if (!otp || otp.length === 0) {
      throw new Error('OTP should be provided for this function to work.');
    }

    const data = {
      Data: {
        OneTimeKey: otp,
      }
    };

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => throwError(err))
      );
  }

  registerUser(email, companyName = null): Observable<any> {

    const body = new URLSearchParams();
    body.set("LoginCompany", companyName);
    body.set('Email', email);
    const endpoint = `${this.API_URL}/?rID=RegisterUser1`;

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getDuoSingRequest(): Observable<any> {
    const endpoint = `${this.API_URL}/?rID=GetDUOSignRequest`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  validateDuoSignRequest(sig_response): Observable<any> {

    const body = new URLSearchParams();
    body.set("sig_response", sig_response);

    const endpoint = `${this.API_URL}/?rID=ValidateDuoSignRequest`;

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    return { headers: headers };
  }

  /**
   * Sets the timer to automatically log out the user from the system. It will be
   * taken to the login page.
   * 
   * It will set a timer that will tick every minute.
   */
  public setAutomaticLogoutTimeout() {
    // Clear the interval reference to avoid creating duplicated intervals.
    if (this.interval) {
      clearInterval(this.interval);
    }

    // Create a new interval for tick every minute.
    this.interval = setInterval(() => {
      const timestampStr = localStorage.getItem(KEYS.AUTO_LOGOUT_TIMESTAMP);
      const end = parseInt(timestampStr);
      this.logoutIfTimestamp(end);
    }, 1000 * 60);
  }

  /**
   * Updates the auto logout timestamp property on localStorage with
   * user settings.
   */
  public updateAutoLogoutTimestamp() {
    try {
      // This case is when not present on localStorage. Set from current user settings
      const user = localStorage.getItem(KEYS.CURRENT_USER);
      if (user) {
        const parsedUser = JSON.parse(user);
        const timeoutMinutes = parseInt(parsedUser.timeout);
        const endTimestamp = new Date(new Date().getTime() + timeoutMinutes * 60000).getTime();
        localStorage.setItem(KEYS.AUTO_LOGOUT_TIMESTAMP, endTimestamp.toString());
        if (this.isLoggedIn) {
          this.checkTimeUntilLogout(endTimestamp);
        }
      }
    }
    catch (err) {
      console.error(err);
      // Set system default (20 minutes)
      const endTimestamp = new Date(new Date().getTime() + 20 * 60000).getTime();
      localStorage.setItem(KEYS.AUTO_LOGOUT_TIMESTAMP, endTimestamp.toString());
    }
  }

  /**
   * Logout if the timestamp has already ended.
   * 
   * @param timestamp is the timeout to check
   */
  private logoutIfTimestamp(timestamp: number) {
    if (new Date().getTime() >= timestamp) {
      localStorage.removeItem(KEYS.AUTO_LOGOUT_TIMESTAMP);
      this.logout().pipe(
        take(1),
      ).subscribe(() => {
        if (this.interval) {
          clearInterval(this.interval);
        }

        var queryParams = {};
        queryParams["redirectURL"] = this.router.url;
        this.router.navigate(['/login'], { queryParams: queryParams });

      });
    }
  }

  GetPushedOTP(): Observable<any> {
    const endpoint = `${this.API_URL}/?rID=GetPushedOTP`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  validateYubiKeyOTP(code): Observable<any> {

    const body = new URLSearchParams();
    body.set("YubiKeyCode", code);

    const endpoint = `${this.API_URL}/?rID=ValidateYubiKeyOTP`;

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  CheckRadius(Passcode): Observable<any> {

    const body = new URLSearchParams();
    body.set('RadiusPasscode', Passcode);

    let endpoint = `${this.API_URL}/?rID=CheckRadius`;

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getPortal5LoginToken(): Observable<any> {
    const endpoint = `${this.API_URL}/?rID=GetPortal5LoginToken`;

    return this.http.post<any>(endpoint, null, {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded'
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public portal5Login(secret: string,loginCompanyName : string): Observable<any> {
    const endpoint = `${this._config.config.p5apiURL}/user/login`;

    var data = {
      Domain: "",
      CID: "0",
      Stripe: "",
      LoginCompanyName: loginCompanyName,
      V3V4Token: secret,
    }

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return of(null);
        })
      );
  }

  storeP5TokenToPortal3(token): Observable<any> {

    const body = new URLSearchParams();
    body.set("p5Token", token);
    const endpoint = `${this._config.config.apiURL}/endpoints/?rID=StoreP5LoginToken`;

    return this.http.post<any>(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  enalble2FA() {
    let endpoint = `/api/portal4/login/?rID=MFA`;
    return this.http.get<any>(endpoint, {
      headers: new HttpHeaders({
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkTimeUntilLogout(endTimestamp) {
    this.clearTimerInterval(this.logoutInterval);
    this.logoutInterval = setInterval(() => {
      const currentTime = new Date().getTime();
      const timeDifference = endTimestamp - currentTime;
      const oneMinuteInMs = 60000;
      // Check if we are one minute away from the target timestamp
      if (timeDifference <= oneMinuteInMs && timeDifference > 0 && this.isLoggedIn) {
        this.clearTimerInterval(this.logoutInterval);
        this.showPopup(Math.floor(timeDifference / 1000)); // Show the popup with the remaining seconds
      }
    }, 1000);
  }
  
  showPopup(remainingTime: number) {
    this.clearTimerInterval(this.popupInterval);
  
    Swal.fire({
      title: `${this._translate.instant('langBeingIdle')}`,
      html: this._translate.instant('langLogoutMessage') + ' <b>' + remainingTime + '</b> ' + this._translate.instant('langSeconds'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Logout Now',
      cancelButtonText: 'Stay Logged In',
      allowOutsideClick: false,
      allowEscapeKey: false,
      allowEnterKey: false,
      didOpen: () => {
        // Start a countdown within the popup
        this.popupInterval = setInterval(() => {
          remainingTime--;
          const container = Swal.getHtmlContainer();
          if (container) {
            // Update the SweetAlert content and the tab title
            const bElement = container.querySelector('b');
            if (bElement) {
              bElement.textContent = remainingTime.toString();
            }
            if (remainingTime <= 0) {
              this.clearTimerInterval(this.popupInterval);
              Swal.close();
              this.logoutUser();
            }
          }
          
        }, 1000);
      },
      preConfirm: () => {
        this.clearTimerInterval(this.popupInterval);
        this.logoutUser();
      }
    }).then((result) => {
      if (result.dismiss === Swal.DismissReason.cancel) {
        this.clearTimerInterval(this.popupInterval);
        this.updateAutoLogoutTimestamp();
      }
    });
  }

  logoutUser() {
    localStorage.removeItem(KEYS.AUTO_LOGOUT_TIMESTAMP);
      this.logout().pipe(
        take(1),
      ).subscribe(() => {
        this.storageManager.clearAllSessionsStorage();
        this.clearAllInterval();
        var queryParams = {};
        queryParams["redirectURL"] = this.router.url;
        this.router.navigate(['/login'], { queryParams: queryParams }).then(() => {
          window.location.reload();
        });
      });
  }

  clearTimerInterval(popupInterval) {
    if (popupInterval) {
      clearInterval(popupInterval);
    }
  }

  clearAllInterval() {
    this.clearTimerInterval(this.interval);
    this.clearTimerInterval(this.logoutInterval);
    this.clearTimerInterval(this.popupInterval);
  }

  get isLoggedIn() {
    var token = this.storageManager.sessionStorageGetItem(KEYS.PORTAL5_TOKEN);
   if (token?.token) {
     return true;
   }
   return false; 
 }

 finalLogout() {
  const endpoint = `${this._config.config.apiURL}/?rID=Logout`;
  const endpointP5 = `${this._config.config.p5apiURL}/user/logout`;

  var currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  if (currentUser != null && currentUser != undefined) {
    if (currentUser.P5SetupRequired != undefined
      && currentUser.P5SetupRequired != null
      && currentUser.P5SetupRequired == false) {
      return this.http.get<any>(endpoint).pipe(
        switchMap(res => this.http.post<any>(endpointP5, null, this.getRequestHeaders()).pipe(
          catchError(err => {
            return of(false);
          }
          )),
        ));
    }
    else {
      return this.http.get<any>(endpoint)
        .pipe(
          catchError(err => {
            return throwError(err);
          })
        );
    }
  }
  else {
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
}
}

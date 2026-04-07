import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { EMPTY, Observable, throwError } from 'rxjs';
import { tap, filter, catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { ErrorService } from './services/error.service';
import { AuthService } from './services/auth.service';
import { LoginService } from './login/login.service';
import { ModalsService } from './core/services/modals/modals.service';
import { ParsingUtils } from './portal/utils/parsing.utils';
import { Helpers } from './core/helpers/customHelpers';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from './services/local-store-manager.service';
import { KEYS } from './services/keys';
import { GlobalConstants } from './core/helpers/global-constants';

@Injectable()
export class ResponseInterceptor implements HttpInterceptor {
  constructor(
    private _router: Router,
    private helper : Helpers,
    private _errorService: ErrorService,
    private _authService: AuthService,
    private loginService: LoginService,
    private modals: ModalsService,
    private translate: TranslateService,
    private storageManager: LocalStoreManager
  ) { }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Update the current timestamp for automatic logout

    if (request.url.toLowerCase().indexOf("?rid=relationships") >= 0) {
      if (request.responseType == 'json') {
        request = request.clone({ responseType: 'text' });
      }
    }

    if (!(request.url.includes('user/login') || request.url.includes('rID=StoreP5LoginToken') || request.url.includes('rID=GetPortal5LoginToken')))
      this.loginService.updateAutoLogoutTimestamp();

    var appendQuery = "";

    // Added format=text validation, to ensure that when this query parameter is present
    // in the response, the default JSON parsing strategy should be ignored and left to
    // the endpoint call itself.
    //
    // This function tells if the response body should be parsed into JSON format or not.
    var isExclude = function () {
      if (request.url.toLowerCase().indexOf("?rid=login") < 0
        && request.url.toLowerCase().indexOf("?rid=settings") < 0
        && request.url.toLowerCase().indexOf("?rid=adminsettingsmenu") < 0
        && request.url.toLowerCase().indexOf("?rid=leftmenu") < 0
        && request.url.toLowerCase().indexOf("?rid=formfieldlist") < 0
        && request.url.toLowerCase().indexOf("admin/integrations") < 0
        && request.url.toLowerCase().indexOf("?rid=templatefieldsvalues") < 0
        && request.url.toLowerCase().indexOf("?rid=templatefield") < 0
        && request.url.toLowerCase().indexOf("?rid=object&itemtype=forminstance") < 0
        
        && request.url.toLowerCase().indexOf("?rid=portalcustomoptions") < 0
        && request.url.toLowerCase().indexOf("?rid=changes") < 0
        && request.url.toLowerCase().indexOf("?rid=portalcustomoptions") < 0
        && request.url.toLowerCase().indexOf("chrome") < 0
        && request.method.toLowerCase() == "get"
        && request.url.toLowerCase().indexOf('format=text') < 0
        && request.url.toLowerCase().indexOf('?rid=getduosignrequest') < 0
        && request.url.toLowerCase().indexOf("?rid=entity&type=user") < 0
        && request.url.toLowerCase().indexOf('?rid=networkinterfacesnew') < 0
        && request.url.toLowerCase().indexOf('?rid=addnetworkinterface') < 0
        && request.url.toLowerCase().indexOf('?rid=getpassword') < 0
        && request.url.toLowerCase().indexOf("ps/upgrade") < 0
        && request.url.toLowerCase().indexOf("?rid=siteoptions") < 0
      )
        return false;

      return true;
    }

    if (!isExclude()) {
      appendQuery = "DDOut=JStr";

      if (request.url.indexOf("?") >= 0)
        appendQuery = "&" + appendQuery;
      else
        appendQuery = "?" + appendQuery;

    } 

    var token = this.storageManager.sessionStorageGetItem(KEYS.PORTAL5_TOKEN);

    var options = {
      url: request.url + appendQuery
    }

    if (token &&
      request.url.toLowerCase().indexOf('p5/user/login') < 0
      && request.url.toLowerCase().indexOf('api.fontawesome.com') < 0
      && request.url.toLowerCase().indexOf('p5') >= 0) {
      // If we have a token, we set it to the header
      options["setHeaders"] = { Authorization: `Bearer ${token.token}` }
    }

    const cloneReq = request.clone(options)

    return next.handle(cloneReq).pipe(filter(event => event instanceof HttpResponse), catchError((error: HttpErrorResponse) => {
      let errorMsg = '';
      if (error.status == 401) {
        //errorMsg = "Portal5 UnAuthorized";// Later we can customize it.

        //var title = "UnAuthorized";

        //this._errorService.setErrorMessage(title);

        //this.modals.enqueue({
        //  icon: 'error',
        //  title: title,
        //}).subscribe(({ result }) => {
        //  this._router.navigate(['/login']);
        //});
      }
      if (error.status == 522) {
        errorMsg = "522 Gateway Time-out";
      }
      else if (error.status == 524 || error.status == 408) {
        var title = "";
        if (error.status == 524)
          title = "524 Gateway Time-out";
        else
          title = "408 Request Time-out";
        this._errorService.setErrorMessage(title);
        this.modals.enqueue({
          icon: 'error',
          title: title,
        }).subscribe(({ result }) => {
        });
      }
      return throwError(errorMsg);
    }),

      tap((event: HttpResponse<any>) => {
        if (event instanceof HttpResponse) {
          if (request.url.toLowerCase().indexOf("?rid=relationships") >= 0) {
            var data = event.body.replace(/[\u{0080}-\u{10FFFF}]/gu, "");
            data = data.replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
            data = ParsingUtils.unescapeumlauts(data);
            event = event.clone<any>({ body: JSON.parse(data) });
          }

          this.handleResponse(event, isExclude(), request.url.toLowerCase());
          if (this.handleSecurityRuleBreachResponse(event))
            return throwError("Security Rule Breach");
        }

        return event;
      }));
  }

  private handleResponse(response: HttpResponse<any>, isExclude: boolean, request : any) {
    let self = this;
    if (this._authService.isLoginError(response.body)) {
      // Set logout if there is a login error to ensure session would be refreshed.
      this.loginService.logout().subscribe(() => {
        this.storageManager.clearAllSessionsStorage();

        var requestPage = localStorage.getItem('requestedPage');
        if (requestPage && requestPage.includes('error'))
          this._router.navigate(['login']);
         else 
          this._router.navigate(['login'], { queryParams: { redirectUrl: localStorage.getItem('requestedPage') } });

      });
    } else if (this._authService.isKickoutError(response.body)) {

      var requestPage = localStorage.getItem('requestedPage');
      if (requestPage && requestPage.includes('error'))
        localStorage.removeItem('requestedPage')

      this._errorService.setErrorMessage(response.body.Error);
      this._errorService.setErrorMsg(response.body.Error);

      this._router.navigate(['login'], { queryParams: { redirectUrl: localStorage.getItem('requestedPage') } });
    }
    else if (this._authService.isUTFDisableError(response.body)) {
      this._errorService.setErrorMessage(this.translate.instant('langUTF8Detected'));
      this.modals.enqueue({
        icon: 'error',
        title: "An unexpected error",
        html: this.translate.instant('langUTF8Detected'),
      }).subscribe(({ result }) => {
        
      });
    }
    else if (response.body && response.body.hasOwnProperty('CWError')) {
      this._errorService.setErrorMessage(response.body.CWError);
      this.modals.enqueue({
        icon: 'error',
        title: this.translate.instant('langConnectwiseError'),
        html: response.body.CWError,
      }).subscribe(({ result }) => {

      });
    }
    else {

      

      var IsJsonString = function (str) {
        try {
          JSON.parse(ParsingUtils.cleanUp(str));
        } catch (e) {
          return false;
        }
        return true;
      }

      // Performs the JSON parsing
      var handleDDOutput = function (obj) {
        for (let key in obj) {
          // checking if it's nested
          if (obj.hasOwnProperty(key) && (typeof obj[key] === "object")) {
            handleDDOutput(obj[key])
          } else {

            // Avoid setting invalid property to Blob objects
            if (IsJsonString(obj[key]) && key != "YesNoSections"
              && key != "Sheet"
              && key != "DraftSheet"
              && key != "PullDownSections"
              && key != "Serial"
              && key != "item"
              && key != "name"
              && key != "Name"
              && key != "Description"
              && key != "description"
              && key != "Notes"
              && !(obj instanceof Blob)) {
              try {
                obj[key] = JSON.parse(obj[key]);
              }
              catch (e) {
                console.log(e);
              }
            }

            if (key == "GeneralDisabledFeatures") {
              try {
                if (obj[key] == null) {
                  obj[key] = "";
                }
              }
              catch (e) {
              }
            }

            
          }
        }
      }

      var handleProperties = function (obj) {
        for (let key in obj) {
          // checking if it's nested
          if (obj.hasOwnProperty(key) && (typeof obj[key] === "object")) {
            handleProperties(obj[key])
          } else {
            //console.log(key);
            var arrayKeys = ["notes",
              "Notes",
              "NewValue",
              "OldValue",
              "RevisionText",
              "Description",
              "description",
              "Doc",
              "KB",
              "ciNotes",
              "CINotes"
            ]
            
            if (arrayKeys.includes(key)) {
              obj[key] = ParsingUtils.unescapeHTML(obj[key]);
            }

            if (key == "description" || key == "Description" || key == "ciDescription")
              obj[key] = ParsingUtils.unescapeumlauts(obj[key]);

            if (key == "InOut")
              obj["inout"] = obj[key];

            if (key == "notebit") {
              // For cloud we have notebit but in entire project we used NoteBit so due to that Popup notes does not working.
              // So instead of change in entire project. Change it here.
              obj["NoteBit"] = obj[key];
              delete obj[key];

            }
          }
        }
      }

      if (!isExclude)
        handleDDOutput(response.body);

      handleProperties(response.body);

      if (request.indexOf("rid=navigationmenu") >= 0) {
        const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
        const responseCache = this.helper.calculateCRC(response.body);
        
        const key = GlobalConstants.clientId 
          ? `Client_${GlobalConstants.clientId}_${KEYS.PREVIOUS_MENU}_${currentUser.UserID}`
          : `${KEYS.GLOBAL_PREVIOUS_MENU}_${currentUser.UserID}`;
          
        const localStorageCache = this.helper.calculateCRC(this.storageManager.localStorageGetItem(key));
        
        console.log(`responseCache: ${responseCache} & localStorageCache: ${localStorageCache} & result is ${responseCache === localStorageCache}`);
        
        if (responseCache === localStorageCache) {
          this.helper.skipRefereshSideBar = true;
        } else {
          this.helper.skipRefereshSideBar = false;
        }
        
        this.storageManager.localStorageSetItem(key, response.body);
        this.helper.extractExpirationData.next();
      }
    }
  }

  handleSecurityRuleBreachResponse(response: HttpResponse<any>) {
    var self = this;
    if (response && response.body && response.body.hasOwnProperty('SecurityRuleBreach')) {

      var accountLock = false;

      var html = "<ol>";

      var SecurityRuleBreach = response.body.SecurityRuleBreach;

      var IsJsonString = function (str) {
        try {
          JSON.parse(ParsingUtils.cleanUp(str));
        } catch (e) {
          return false;
        }
        return true;
      }

      if (IsJsonString(SecurityRuleBreach)) {
        SecurityRuleBreach = JSON.parse(SecurityRuleBreach);
      }

      SecurityRuleBreach.forEach((rb) => {
        if (rb.RuleBreach && rb.LoginAccountLock)
          html = html + "<li>" + rb.RuleClauseDescription + "</li>";

        if (rb.LoginAccountLock)
          accountLock = true;
      });

      html = html + "</ol>";

      var title = "Security Rule Breach!";

      if (accountLock)
        title = title + " Account Lock";

      var footer = "";

      if (accountLock)
        footer = "Contact your administrator to unlock your account";

      this.modals.enqueue({
        icon: 'error',
        title: title,
        html: html,
        footer: footer
      }).subscribe(({ result }) => {
        if (accountLock || result.isDismissed) {
          this._router.navigate(['/login']);
        }
      });

      if (accountLock)
        return true;
    }

    return false;
  }

}

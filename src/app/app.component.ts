import { AfterViewChecked, Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { Router, NavigationEnd, NavigationStart, ActivatedRoute } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { filter, take } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { AppConfig } from './app.config';
import { DefaultPriorities } from './core/services/modals/default-priorities.enum';
import { ModalsService } from './core/services/modals/modals.service';
import { DashboardService } from './dashboard/dashboard.service';
import { LoginService } from './login/login.service';
import { AuthService } from './services/auth.service';
import { KEYS } from './services/keys';
import { LocalStoreManager } from './services/local-store-manager.service';
import { ErrorStatusComponent } from './shared/error-status/error-status.component';
import * as CryptoJS from 'crypto-js';
import { environment } from '../environments/environment';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';
import { SharedService } from './shared/shared.service';
import { ComponenRegistryService } from './services/component-registry.service';
import { JwtHelperService } from '@auth0/angular-jwt';


@Component({
  selector: 'app-root',
  templateUrl: './app.template.html'
})

export class AppComponent implements AfterViewChecked, OnInit {

  @ViewChild('errorMessage', { static: true }) errorMessage: ErrorStatusComponent;
  @ViewChild('unusedtypeModal', { static: true }) public unusedtypeModal: ModalDirective;

  selectedItemType: any = null;
  canShowNotes: boolean = true;
  config: any;
  canShowUnUsedPopup: boolean = false;
  unusedTypes: any = [];
  unusedTypeResponse: any = null;
  loadUnUsedTypeFirstTime: boolean = true;
  baseURL: string;
  canLoadFAV: boolean = true;
  isKeyAdded: boolean = false;
  intervalP5: any;

  constructor(private router: Router,
    private authService: AuthService,
    protected loginService: LoginService,
    protected storageManager: LocalStoreManager,
    private modals: ModalsService,
    private dashboardService: DashboardService,
    private sharedService: SharedService,
    private _toastr: ToastrService,
    config: AppConfig,
    private jwtHelper: JwtHelperService,
    private _componenRegistryService: ComponenRegistryService,
    private route: ActivatedRoute
  ) {
    this.config = config.getConfig();
    this.baseURL = this.config.rootURL;
    this.router.events.forEach((event) => {
      if (event instanceof NavigationEnd) {
        if (localStorage.getItem('errorMessage'))
          this.errorMessage.show();
      }
    });

    router.events.subscribe((e) => {
      if (e instanceof NavigationStart) {
        const user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
        if ((window.location.href.toLowerCase().includes("/app/dashboard") || e.url == '/') && user.Inventory === true) {
          if (user && user.AccessLevel === 0) {
            if (["localhost", "127.0.0.1", "qa.siportal.com:3002", "localhost:3000", "qa.siportal.com:3000"].includes(window.location.host)) {
              window.location.href = '/app/companies/' + user.AccessLevelIntValue;
            }
            else
              window.location.href = '/v4/app/companies/' + user.AccessLevelIntValue;
          }
        }
      }

      if (e instanceof NavigationEnd) {
        if (this.router.url != '/login' && this.router.url != "/")
         // localStorage.removeItem('requestedPage');
        if (document.querySelector('#searchpopup')) {
          if (document.querySelector('#searchpopup').classList.contains('menupopupshow')) {
            var ele = $('#search').focus();
          }
          else {
            var ele = $('#serchPortal').focus();
          }
        }

        var self = this;
        var currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
        if (currentUser) {
          if (this.router.url != '/login') {
            if (currentUser.hasOwnProperty('LicenseWarning') == true
              || currentUser.hasOwnProperty('LicenseWarning') == "true") {

              var url = this.config.rootURL + "/portal3/ajax-config/?rID=Billing";

              var message = "<div><span >IT Portal Subscription</span><br/><span><a href=" + url + ">Subscription Expired | READ-ONLY | Click to register</a></sapn></div>"
              this._toastr.warning(message, null, {
                timeOut: 0,
                extendedTimeOut: 0,
                positionClass: 'toast-bottom-right',
                enableHtml: true
              });
            }
          } else {
            this._toastr.clear();
          }
          // Redirect to V3 version if configured for user
          //if (currentUser.hasOwnProperty('SiteUIVersion') && currentUser.hasOwnProperty('SiteForceUIVersion') && currentUser.SiteUIVersion === 3 && currentUser.SiteForceUIVersion === true) {
          //  const portal3Url = this.getPortal3RedirectUrl(window.location.pathname);
          //  if (portal3Url.length > 0) {
          //    window.location.href = portal3Url;
          //  }
          //}

          if (currentUser.hasOwnProperty("keyRequired")) {
            if (currentUser["keyRequired"] == true && window.location.href.toLowerCase().indexOf("/login") < 0) {
              // Check if we have key in storage
              try {
                var eKey = localStorage.getItem(KEYS.ENCRYPTION_KEY);
                if (eKey != null) {
                  const keyDecrypted = CryptoJS.AES.decrypt(eKey.replace(/['"]+/g, ''), "8Portal10Ki").toString(CryptoJS.enc.Utf8);
                  var user = {
                    usern: currentUser["username"],
                    loginCompany: currentUser["CompanyName"],
                    keyValue: keyDecrypted,
                    saveKey: true
                  }
                  this.loginService.validateKey(user)
                    .subscribe(response => {
                      if (response.boolValidKey == 'true' || response.boolValidKey == true) {
                        currentUser["keyRequired"] == false;
                        self.storageManager.savePermanentData(currentUser, KEYS.CURRENT_USER);
                      } else {
                        this.openKeyInputModal(currentUser);
                      }
                    }, error => {
                      this.openKeyInputModal(currentUser);
                    });
                }
                else {
                  this.openKeyInputModal(currentUser);
                }
              }
              catch (e) {
                console.log(e);
                this.openKeyInputModal(currentUser);
              }
            }
            else {
              this.showPopupNotes();
              this.showRefreshPagePopup();
            }

          }
          else {
            this.showPopupNotes();
            this.showRefreshPagePopup();
          }
        }
      }
    });
  }

  openKeyInputModal(currentUser) {
    var self = this;
    this.modals.enqueue({
      title: 'Enter your encryption key',
      html:
        '<input autocomplete="new-password" id="swal-input-encKey" type="password" class="swal2-input">' +
        '<input id="swal-input2-saveKey" type="checkbox">&nbsp; Save Key',
      inputAttributes: {
        autocapitalize: 'off'
      },
      showCancelButton: false,
      confirmButtonText: 'Submit',
      showLoaderOnConfirm: true,
      allowEscapeKey: false,
      preConfirm: (keyValue) => {
        if ($('#swal-input-encKey').val() == '') {
          Swal.showValidationMessage("Please enter encryption key."); // Show error when validation fails.
        }
        else {
          var saveKey = "off";
          if ($("#swal-input2-saveKey").prop("checked") == true) {
            saveKey = "on";
            const keyEncrypted = CryptoJS.AES.encrypt($('#swal-input-encKey').val(), "8Portal10Ki").toString();
            this.storageManager.localStorageSetItem(KEYS.ENCRYPTION_KEY, keyEncrypted);
          }
          else {
            localStorage.removeItem(KEYS.ENCRYPTION_KEY);
          }
          Swal.resetValidationMessage();
          var user = {
            usern: currentUser["username"],
            loginCompany: currentUser["CompanyName"],
            keyValue: $('#swal-input-encKey').val(),
            saveKey: saveKey
          }
          return new Promise(function (resolve, reject) {
            self.loginService.validateKey(user)
              .subscribe(response => {
                if (response.boolValidKey == 'true') {
                  currentUser["keyRequired"] == false;
                  self.storageManager.savePermanentData(currentUser, KEYS.CURRENT_USER);
                  resolve(true);
                } else {
                  reject('Invalid Encryption Key!');
                }
              }, error => {
                reject(error);
              });
          }).catch(error => {
            Swal.showValidationMessage(error)
          });
        }


      },
      allowOutsideClick: () => !Swal.isLoading()
    }, DefaultPriorities.ENTER_ENCRYPTION_KEY).subscribe(({ result }) => {
      if (result.isConfirmed) {
        if (result.value) {
          this.authService.checkPreviousLogin().subscribe(response => {
            if ((response && response.hasOwnProperty('Login') && response.Login === 'false')
              || (response && currentUser && response.Email !== currentUser["Email"]) ||
              (response.GAuthRequired == true || response.GAuthRequired == 'true')) {
              this.router.navigate(['login']);
            }
            else {
              localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(response));
            }
          })
        }
      }
    });
  }

  showRefreshPagePopup() {
    var buildNumber = environment.appVersion;
    var release = localStorage.getItem("release");
    var releasePopupShow = localStorage.getItem("releasePopupShow");
    if (release != null && release != "") {
      if (buildNumber != release) {
        // check to show popup
        if (releasePopupShow != null && releasePopupShow != "") {
          if (releasePopupShow == "1") {
            this.modals.enqueue({
              icon: 'info',
              title: "Refresh Required",
              html: "Upgraded build version does not match with current build version. Please OK to refresh the page",
              showCancelButton: true,
              confirmButtonText: "OK",
            }, DefaultPriorities.SHOW_REFRESH_NOTES).toPromise()
              .then(function (res) {
                if (res.result.isConfirmed) {
                  const url = new URL(window.location.href);
                  url.searchParams.set('reloadTime', Date.now().toString());
                  window.location.href = url.toString();
                  localStorage.setItem("releasePopupShow", "2");
                }
                else {
                  localStorage.removeItem("releasePopupShow");
                  localStorage.removeItem("release");
                }
              });
          }
          else if (releasePopupShow == "2") {
            this.modals.enqueue({
              icon: 'info',
              title: "Manual Refresh Required",
              html: "Upgraded build version does not match with current build version after refresh the page. Please clear browser cached and refresh the page.",
              showCancelButton: false,
              confirmButtonText: "OK",
            }, DefaultPriorities.SHOW_REFRESH_NOTES).toPromise()
              .then(function (res) {
                localStorage.removeItem("releasePopupShow");
                localStorage.removeItem("release");
              });
          }
        }
      }
      else {
        localStorage.removeItem("releasePopupShow");
        localStorage.removeItem("release");
      }
    }
  }

  showPopupNotes() {
    var self = this;
    if (this.canShowNotes && window.location.href.toLowerCase().indexOf("/login") < 0 && window.location.href.toLowerCase().indexOf("/public") < 0 && window.location.href.toLowerCase().indexOf("/permalink") < 0 && window.location.href.toLowerCase().indexOf("?permalink") < 0) {
      this.dashboardService.getPopupNotes()
        .subscribe(response => {
          console.log(response);
          if (response) {
            response.forEach((note) => {
              self.modals.enqueue({
                icon: 'info',
                title: note.Title,
                html: note.Notes,
                showCancelButton: true,
                confirmButtonText: "Acknowledge",
              }, DefaultPriorities.SHOW_NOTES).toPromise()
                .then(function (res) {
                  if (res.result.isConfirmed) {
                    self.dashboardService.ackGlobalNote(note.GlobalNoteID).subscribe(response => {
                      if (response) {
                        if (!response.Success) {
                          self._toastr.error("Some error occurs while acknowledge");
                        }
                      }
                      else
                        self._toastr.error("Some error occurs while acknowledge");
                    }, error => {
                      self._toastr.error("Some error occurs while acknowledge");
                    });
                  }
                });
            });
          }

          self.canShowNotes = false;
        }, error => {
          console.log('error: ', error);
        });
    }
  }

  showUnUsedTypePopup(response) {
    if (response) {
      this.unusedTypeResponse = response;
        this.parseUnUsedTypeResponse(response);
    }
    else
      this._toastr.error("Some error occurs while get unused types result");

    if (this.unusedTypes.length > 0) {
      const toastMessage = '<span class="unusedTypes"><B>We found unused types in admin settings > groups & types.  Click here to review.</B></span> ';
      this.dashboardService.updateLastAllowGetUnUsedTypesChecked()
        .subscribe(response => {
        }, error => {
          console.log('error: ', error);
        });
      this._toastr.warning(toastMessage, 'Unused Types',
        {
          timeOut: 10000,
          enableHtml: true,
          positionClass: 'toast-bottom-right',
        }).onTap
        .pipe(take(1))
        .subscribe(() => {
          this.unusedtypeModal.show();
        });
    }
  }

  parseUnUsedTypeResponse(response) {
    this.unusedTypes = [];
    for (var k in response) {
      if (typeof response[k] === 'object' ||
        Array.isArray(response[k])) {
        if (response[k].Count > 0) {
          response[k].newItems = [];
          let count = 0;
          let columns = 4;
          for (let row = 0; row < response[k].ItemTypes.length / columns; row++) {
            const arr = [];
            for (let i = count; i < columns + count; i++) {
              arr.push(response[k].ItemTypes[i]);
            }
            count += columns;
            response[k].newItems.push(arr);
          }

          this.unusedTypes.push({
            ItemType: response[k].ItemType,
            Count: response[k].Count,
            newItems: response[k].newItems
          });
        }
      }
    }

    this.loadUnUsedTypeFirstTime = false;
  }

  doNotShowMeAgain() {
    this.dashboardService.updateObjectTypeLastModified()
      .subscribe(response => {
        if (response) {
          if (response.Success === true) {
            this.close();
            this._toastr.success(response.Message);
          }
          else
            this._toastr.error(response.Message);
        }
        else
          this._toastr.error("Some error occurs while update your request");
      }, error => {
        console.log('error: ', error);
      });
  }

  async deleteAllUnUsedTypes() {
    const result = await Swal.fire({
      icon: 'warning',
      title: "Delete All Unused Type",
      text: `Are you sure you want to delete all unused type(s). This action can not be undo.`,
      showCancelButton: true,
      showConfirmButton: true,
      backdrop: false,
      confirmButtonText: "Confirm",
    });

    if (result.isConfirmed) {
      this.dashboardService.deleteAllUnUsedTypes()
        .subscribe(response => {
          if (response) {
            if (response.Success === true) {
              this.close();
              this._toastr.success(response.Message);
            }
            else
              this._toastr.error(response.Message);
          }
          else
            this._toastr.error("Some error occurs while update your request");
        }, error => {
          console.log('error: ', error);
        });
    }
  }

  onHide() {
    this.unusedtypeModal.hide();
  }

  close() {
    this.unusedtypeModal.hide();
  }

  getPortal3RedirectUrl(url: string) {
    const [app, type, clientId, typeId] = url.split('/').filter(p => p.length > 0);

    if (app === 'portal3') {
      return '';
    }

    const [_, params] = url.split('?');
    const paramList = params ? params.split('&') : [];
    const paramsMap: any = {};

    let destType = '';

    // Populate paramsMap object
    for (const param of paramList) {
      const [name, value] = param.split('=');
      if (name && value) {
        paramsMap[name] = value;
      }
    }

    if (!clientId) {
      switch (type) {
        case 'dashboard':
          destType = 'Synopsis';
          break;
        case 'accounts':
          destType = 'AccountList';
          break;
        case 'agreements':
          destType = 'AgreementList';
          break;
        case 'contacts':
          destType = 'ContactList';
          break;
        case 'configurations':
          destType = 'ConfigObjectList';
          break;
        case 'devices':
          destType = 'DeviceList';
          break;
        case 'documents':
          destType = 'DocumentList';
          break;
        case 'kbs':
          destType = 'KBList';
          break;
        case 'sites':
          destType = 'SiteList';
          break;
        case 'facilities':
          destType = 'FacilityList';
          break;
        case 'cabinets':
          destType = 'CabinetList';
          break;
        case 'ipnetworks':
          destType = 'IPNetworkList';
          break;
        case 'services':
          destType = 'DeviceList';
          break;
      }
    }
    else if (clientId && typeId) {
      paramsMap.ClientID = clientId;
      paramsMap.Method = 'View'
      switch (type) {
        case 'dashboard':
          destType = 'Synopsis';
          break;
        case 'accounts':
          destType = 'Account';
          paramsMap.AccountID = typeId;
          break;
        case 'agreements':
          destType = 'Agreement';
          paramsMap.AgreementID = typeId;
          break;
        case 'contacts':
          destType = 'Contact';
          paramsMap.ContactID = typeId;
          break;
        case 'configurations':
          destType = 'ConfigObject';
          paramsMap.ConfigObjectID = typeId;
          break;
        case 'devices':
          destType = 'Device';
          paramsMap.DeviceID = typeId;
          break;
        case 'documents':
          destType = 'Document';
          paramsMap.DocumentID = typeId;
          break;
        case 'kbs':
          destType = 'KB';
          paramsMap.KBID = typeId;
          break;
        case 'sites':
          destType = 'Site';
          paramsMap.SiteID = typeId;
          break;
        case 'facilities':
          destType = 'Facility';
          paramsMap.FacilityID = typeId;
          break;
        case 'cabinets':
          destType = 'Cabinet';
          paramsMap.CabinetID = typeId;
          break;
        case 'ipnetworks':
          destType = 'IPNetwork';
          paramsMap.IPNetworkID = typeId;
          break;
        case 'services':
          destType = 'Device';
          paramsMap.ServiceNameID = typeId;
          break;
      }
    }

    // Get cases for id params
    let requestIdParam = '';
    if (type === 'companies') {
      requestIdParam = 'ClientID';
    }
    else if (type === 'passwords' || type === 'dashboard') {
      requestIdParam = 'jID';
    }
    else {
      requestIdParam = 'rID';
    }

    const paramsMapStr = Object.keys(paramsMap).map((p) => `${p}=${paramsMap[p]}`).join('&');

    return `/portal3/#ajax/?${requestIdParam}=${destType}${paramsMapStr}`;
  }

  ngAfterViewChecked(): void {
    //$(".ng2-datetime").find(".form-control").attr("name", Math.random().toString(36).replace(/[^a-z]+/g, '').substr(2, 10));
    //$('#datetimepicker2i').find("input").attr("readonly", "true");
    //$('#datetimepicker3i').find("input").attr("readonly", "true");

    var color = localStorage.getItem('dataGridColor');
    var selectedTheme = localStorage.getItem('selectedTheme');
    if (color) {
      $('.ui-table-wrapper a').css({ "color": color + '!important' });
      $('.ui-table-wrapper a span').css({ "color": color + '!important' });
      $(".ui-table-wrapper a").off("mouseenter");
      $(".ui-table-wrapper a").off("mouseleave");
      $(".ui-table-wrapper a").on({
        mouseenter: function () {
          $(this).css({ "border-bottom": "1px solid " + color });
        },
        mouseleave: function () {
          $(this).css({ "border-bottom": "none" });
        }
      })
    }

    // Fav Icon

    var favIcon = localStorage.getItem('favIcon');
    var self = this;
    if (favIcon) {
      var iconURL = `${this.baseURL}${favIcon}`;
      jQuery('[rel="icon"]').each(function () {
        if (jQuery(this).attr("href").indexOf(favIcon) < 0) {
          jQuery(this).attr("href", iconURL);
          //self.canLoadFAV = false;
        }
      });
    }
  }

  ngOnInit() {
    if (!this._componenRegistryService.getComponent('app_component'))
      this._componenRegistryService.register('app_component', this);

    this.setAutomaticRefreshP5Token();
  }

  async removeObjectType(type, itemType) {
    const data = {
      ItemType: itemType,
      Data: {
        ItemTypeID: type.TypeID,
        ItemTypeName: type.TypeName
      }
    };

    try {
      const responseDeleteType = await this.sharedService.deleteType(data).toPromise();

      var allRemoved = true;

      if (responseDeleteType.Success === true) {
        var response = this.unusedTypeResponse;
        for (var k in response) {
          if (typeof response[k] === 'object' ||
            Array.isArray(response[k])) {

            if (response[k].ItemType == itemType) {
              response[k].ItemTypes = response[k].ItemTypes.filter(p => p.TypeID != type.TypeID);
              response[k].Count = response[k].ItemTypes.length;

              if (response[k].Count > 0)
                allRemoved = false;
            }
          }
        }

        this.unusedTypeResponse = response;
        this.parseUnUsedTypeResponse(this.unusedTypeResponse);
        this._toastr.success(responseDeleteType.Message);

        if (allRemoved) {
          this.close();
        }

      } else if (responseDeleteType.Success === false) {
        this._toastr.error(responseDeleteType.Message, null, { timeOut: 5000 });
      } else {
        this._toastr.error('Error while deleting Type');
        console.log('response: ', responseDeleteType);
      }

    } catch (error) {
      this._toastr.error('Error while deleting Type');
      throw error;
    } finally {
      //this.closeConfirmation();
    }
  }

  public setAutomaticRefreshP5Token() {
    // Clear the interval reference to avoid creating duplicated intervals.
    if (this.intervalP5) {
      clearInterval(this.intervalP5);
    }

    // Create a new interval for tick every 30 seconds.
    this.intervalP5 = setInterval(() => {
      var token = this.storageManager.sessionStorageGetItem(KEYS.PORTAL5_TOKEN);
      if (token && this.jwtHelper.isTokenExpired(token.token)) {
        // Generate new token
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
                      }
                      else {
                        clearInterval(this.intervalP5);
                        console.log("Issue with Portal5 Login-2");
                      }
                    }
                    else {
                      clearInterval(this.intervalP5);
                      console.log("Issue with Portal5 Login-3");
                    }
                  }, error => {
                    console.log('error: ', error);
                  });
              }
              else {
                clearInterval(this.intervalP5);
                console.log("Issue with Portal5 Login-4");
              }
            }
            else {
              clearInterval(this.intervalP5);
              console.log("Issue with Portal5 Login-4");
            }
          }, error => {
            clearInterval(this.intervalP5);
            console.log('error: ', error);
          });
      }
    }, 1000 * 30);
  }

}

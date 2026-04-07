import { Directive, Injector, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs/internal/Subject';
import { PrimeOption } from '../../shared/models/prime-option.model';
import { SharedService } from '../../shared/shared.service';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { mergeMap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { Helpers } from '../../core/helpers/customHelpers';
import { TranslateService } from '@ngx-translate/core';
import { ModalsService } from '../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../core/services/modals/default-priorities.enum';
import md from 'markdown-it';
import Swal from 'sweetalert2';
import { LoginService } from '../../login/login.service';
import { ReviewInteractionModal } from '../../shared/review-interaction/review-interaction.component';

@Directive()
export class PortalDetailsBase {
  @ViewChild('reviewInteraction', { static: true }) reviewInteraction: ReviewInteractionModal;
  protected _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  private _http = this._injector.get(HttpClient);
  public options: any[] = [];
  public router = this._injector.get(Router);
  public sharedService = this._injector.get(SharedService);
  public toastr = this._injector.get(ToastrService);
  private _translate = this._injector.get(TranslateService);
  private _modals = this._injector.get(ModalsService);
  
  public current_user: any;
  public objectsToBreadcrumb: PrimeOption[] = [];
  isSheetTab: boolean = false;
  isDrawTab: boolean = false;
  isTemplateRelationshipTab: boolean = false;
  public loadedTabs: string[] = [];
  public PasswordAccess: boolean = false;
  public canShowMap: boolean = false;
  public canShowCompanyMap: boolean = false;
  public documentOpenLink: string;
  constructor(
    private _injector: Injector
  ) {
    this.options.push({
      ItemIcon: 'fa fa-print',
      ItemName: 'Print'
    });

    setTimeout(() => {
      localStorage.setItem('requestedPage', this.router.url);
    }, 500);
  }

  async getDropdown(clientId: number, response: any, itemId: number = null, type: string = 'Company') {
    let dropdown: any = null;
    if (response.ObjectOptions) {
      dropdown = response.ObjectOptions;

      if (!dropdown.Items) {
        dropdown.Items = [];
      }
    }
    else {
      dropdown = await this.sharedService.getDropdownOptions(clientId, itemId, type).toPromise();
      if (!dropdown) {
        dropdown = {
          Items: []
        };
      }
      else if (!dropdown.Items) {
        dropdown.Items = [];
      }
    }

    return dropdown;
  }

  handleDropdownResponse(response, itemType: any = null): void {
    if (response) {
      this.options = [];

      if (Object.keys(response).length) {
        if (this.current_user.delpermissions) {
          this.options.push({
            option: 'Delete',
            value: response.Delete || 'false'
          });
        }

        if (this.current_user.editpermissions) {
          this.options.push({
            option: 'Edit',
            value: response.Edit || 'false'
          });
        }

        (response.Items || []).forEach(option => {
          this.options.push({
            option: option.ItemName,
            icon: option.ItemIcon,
            value: 'true',
            itemLink: option.ItemLink,
            itemValue: option.ItemValue,
          });
        });

        if (itemType == "Company") {
          if (this.current_user.AccessLevel !== 0) {

            var cw = "";
            var at = "";
            var pp = "";

            if (this.current_user.hasOwnProperty("CW")) {
              cw = this.current_user.CW;
            }
            if (this.current_user.hasOwnProperty("cw")) {
              cw = this.current_user.cw;
            }

            if (this.current_user.hasOwnProperty("AT")) {
              at = this.current_user.AT;
            }
            if (this.current_user.hasOwnProperty("at")) {
              at = this.current_user.at;
            }

            if (this.current_user.hasOwnProperty("PP")) {
              pp = this.current_user.PP;
            }
            if (this.current_user.hasOwnProperty("pp")) {
              pp = this.current_user.pp;
            }

            if (cw == "on")
              this.options.push({
                option: "ConnectWise Integration",
                icon: "fa fa-edit",
                value: 'true'
              });

            if (at == "on")
              this.options.push({
                option: "AutoTask Integration",
                icon: "fa fa-edit",
                value: 'true'
              });

            if (pp == "on")
              this.options.push({
                option: "Passportal Integration",
                icon: "fa fa-edit",
                value: 'true'
              });

            this.options.push({
              option: "Download Agent",
              icon: "fa fa-edit",
              value: 'true'
            });
          }
        }
      }
    }
  }


  public displayCredential(credential: LocalCredential, clientId: string | number): void {
    if (credential.Username === '*****' || credential.Password === '*****') {
      this.sharedService.getUsername(Number(credential.credentialID), credential.credentialType, clientId).pipe(
        mergeMap(response => {
          if (!response.Error) {
            credential.Username = response.UserName;
          }

          return this.sharedService.getPassword(Number(credential.credentialID), credential.credentialType, clientId);
        })
      ).subscribe(response => {
        if (!response.Error) {
          credential.Password = response.Password;
        }
      }, error => {
        this.toastr.error(this._translate.instant('langGettingUsernamePassword'));
        throw error;
      });
    }
  }


  public showLocalCredentialsNotes(record) {
    this._modals.enqueue({
      title: "Notes",
      html: "<div style='text-align:left'>" + record.Notes.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>") + "</div>",
      showCloseButton: true,
      showConfirmButton: false,
      width: 650
    }, DefaultPriorities.LOCAL_CREDENTIALS_NOTES_DETAILS).subscribe();
  }

  public showCredentialNotes(record) {
    Swal.fire({
      title: "Notes",
      html: "<div style='text-align:left'>" + record.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>") + "</div>",
      showCloseButton: true,
      showConfirmButton: false,
      width: 650
    });
  }


  public CheckPasswordAccess(response, current_user) {
    this.PasswordAccess = Helpers.CheckPasswordAccess(response, current_user);
  }

  /**
   * Indicates if an Account or Device should display a request access for security tab.
   * 
   * @param response is the response from the object details endpoint
   * @returns true if it should display request access button, otherwise false
   */
  public shouldRequestAccess(response: any) {
    if (response && (response.CredentialAccess === 'false' || response.CredentialAccess === false)
      && (response.CredentialsAllowRequest === 'true' || response.CredentialsAllowRequest === true)
      && (response.CredentialsNotAvailable === 'false' || response.CredentialsNotAvailable === false)
      && response.CredentialsRequestValue && response.CredentialsRequestValue.length > 0) {
      return true;
    }

    return false;
  }

  /**
   * Ask the user for request access, show a modal with an input. Can be dismissed.
   * 
   * @param clientId is the client id to be passed to the request.
   * @param request is a value provided by the property CredentialsRequestValue of the view object data.
   */
  public async requestAccess(clientId: number | string, objectResponse: any) {
    const { result: modalResponse } = await this._modals.enqueue({
      title: this._translate.instant('langRequestAccess'),
      input: 'text',
      inputLabel: this._translate.instant('langSpecifywhyyouneedaccess'),
      inputValue: '',
      showCancelButton: true,
      backdrop: true,
      icon: 'warning',
      inputValidator: (value) => {
        if (!value || value.length === 0) {
          return this._translate.instant('langRequestAccessEnterReason');
        }
      }
    }, DefaultPriorities.REQUEST_ACCESS).toPromise();

    if (modalResponse.isConfirmed && modalResponse.value) {
      try {
        const requestAccessResponse = await this.sharedService.requestAccess(objectResponse.CredentialsRequestValue, modalResponse.value, clientId).toPromise();
        if (requestAccessResponse && requestAccessResponse.Success === true) {
          await this._modals.enqueue({
            title: this._translate.instant('langAccessRequested'),
            text: requestAccessResponse.Message,
            icon: 'success',
            confirmButtonText: this._translate.instant('langOk'),
          }, DefaultPriorities.REQUEST_ACCESS_RESULT).toPromise();
        }
      }
      catch (err) {
        this.toastr.error(this._translate.instant('langRequestAccessError'));
        console.error(err);
      }
    }
  }

  public canShowCredentialTab(tabs) {
    if (tabs) {
      var credentialTab = tabs.filter(x => x.TabName == 'Credentials');
      if (credentialTab.length > 0)
        return true;
      else
        return false;
    }
    return false;
  }

  /**
   * Checks if the content is markdown and renders it properly when that is the case.
   * 
   * @param content is the content to be checked and parsed if contains markdown content.
   * @returns the rendered content
   */
  renderMarkdownToHtml(content) {
    const markdown = md();
    if (content == null)
      content = "";
    // Check if markdown, very simple check here.
    if (content.includes('<span id="markdown" style="display:none">')) {
      if (content.includes('img')) {
        var contentImg = content.replace(/<img src="/g, '![](').replace(/class="fr-fic fr-dib">/g, ')')
      }
      var contentToConver = contentImg ? contentImg : content;
      const rendered = markdown.render(contentToConver
        .replace(/<\/p>/g, '\n')
        .replace(/<.*?>/g, '')
        .replace(/(\[*.+\]\(*.+\))/g, '\n$1\n')
        .replace(/&nbsp;/g, ' ')
        .replace(/&quot;/g, '"')
        .replace(/&gt;/g, '>')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&amp;/g, '&')
      );
      return rendered;
    }
    else {
      return content;
    }
  }

  /**
   * Returns if the tab data should be loaded.
   * 
   * @param tab is the tab name to verify
   * @returns true if tab hasnt been loaded, otherwise false
   */
  shouldLoadTab(tab: string) {
    if (this.loadedTabs.includes(tab)) {
      return false;
    }
    else {
      return true;
    }
  }

  /**
   * Saves the tab name into a local array to prevent loading data twice.
   * 
   * @param tab is the tab name to save
   */
  saveLoadedTab(tab: string) {
    if (!this.loadedTabs.includes(tab)) {
      this.loadedTabs.push(tab);
    }
  }

  onSheetsClick() {
    this.isSheetTab = true;
  }

  get canShareCredentials() {
    if (this.current_user != null) {
      if (this.current_user.GeneralDisabledFeatures != undefined && this.current_user.GeneralDisabledFeatures != null) {
        if (this.current_user.GeneralDisabledFeatures.indexOf("PasswordSharing") >= 0) {
          return false;
        }
      }
    }

    return true;
  }

  /**
   * Indicates whether an object contains credentials or not.
   * It will also check if contains template tabs. It will return true if there are templates
   * since they could contain passwords.
   * 
   * @param object is the object to search if it has credentials or not
   * @returns true if it has credentials, otherwise false
   */
  objectIncludeCredentials(object: any): boolean {
    let credentials = false;

    if (!object) {
      credentials = false;
      return credentials;
    }

    if (object.UsernameExists === true && object.PasswordExists === true) {
      credentials = true;
    }
    else if (object.Tabs && object.Tabs.find(t => t.TabName === 'Credentials')) {
      credentials = true;
    }
    else if (object.Tabs && object.Tabs.some(t => t.TabType === 'Templates')) {
      credentials = true;
    }

    return credentials;
  }

  resetTabs() {
    this.loadedTabs = [];
    this.isSheetTab = false;
    this.isDrawTab = false;
    this.canShowMap = false;
    this.isTemplateRelationshipTab = false;
  }

  shouldDisplayNoteBitWarning(type, itemID): boolean {
    const companyNoteWasViewedAt = JSON.parse(localStorage.getItem(type + `Note-${itemID}`));
    if (!companyNoteWasViewedAt) {
      return true;
    }

    const objectID = companyNoteWasViewedAt.objectID;
    const noteWasViewedAt = new Date(companyNoteWasViewedAt.timestamp);

    if (objectID != itemID) {
      return true;
    }

    const now = new Date();

    const diffTime = now.valueOf() - noteWasViewedAt.valueOf();
    const diffInHours = diffTime / 1000 / 60 / 60;

    if (diffInHours > 24) {
      return true;
    }

    return false;

  }

  setNoteBitLocalStorage(type, itemID, Notes?) {
    const object = { objectID: itemID, timestamp: new Date(), Notes: Notes };
    localStorage.setItem(type + `Note-${itemID}`, JSON.stringify(object));
  }

  public prompt2FA(credentialID, credentialType, clientId = null, twoFAType = "", isOTP: boolean = false) {
    var self = this;
    var promise = new Promise((resolve, reject) => {
      Swal.fire({
        title: this._translate.instant('langEnter2FA'),
        input: 'text',
        inputAttributes: {
          autocapitalize: 'off'
        },
        showCancelButton: false,
        confirmButtonText: 'Submit',
        showLoaderOnConfirm: true,
        preConfirm: (reason) => {
          return new Promise(function (resolve, reject) {
            if (reason) {
              if (isOTP) {
                self.sharedService.getOTP(clientId,credentialType, credentialID, twoFAType, reason)
                  .subscribe(response => {
                    if (response) {
                      if (response.hasOwnProperty("2FARequired")) {
                        reject(response.Error || "Invalid OTP / 2FA");
                      }
                      else {
                        resolve(response)
                      }
                    }
                    else {
                      reject('Some error occurs while submit reason!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
              else {
                self.sharedService.getPassword(credentialID, credentialType, clientId, twoFAType, reason)
                  .subscribe(response => {
                    if (response) {
                      if (response.hasOwnProperty("2FARequired")) {
                        reject(response.Error || "Invalid OTP / 2FA");
                      }
                      else {
                        resolve(response)
                      }
                    }
                    else {
                      reject('Some error occurs while submit reason!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
            }
            else
              reject("Please input OTP / 2FA");
          }).catch(error => {
            Swal.showValidationMessage(error)
          });
        },
        allowOutsideClick: () => !Swal.isLoading()
      }).then((result) => {
        if (result.isConfirmed) {
          resolve(result.value);
        }
        else
          reject("");
      })
    })
    return promise;

  }

  onReview(ID, ClientId, type, TypeId, followUpBy?, followUpDate?) {
    this.reviewInteraction.show(ID, ClientId, type, TypeId, followUpBy, followUpDate);
  }

  getAddressLink(address1, address2, city, state, zip) {
    return 'https://maps.google.com/?q=' + address1 + ',' + address2 + ',' + city + ',' + state + ',' + zip;
  }

  sanitizeJSON(input: string): string {
    return input
      .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
      .replace(/\n/g, '\\n') 
      .replace(/\r/g, '\\r'); 
  }

}

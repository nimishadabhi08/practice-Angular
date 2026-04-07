import { ChangeDetectorRef, Component, EventEmitter, HostListener, Injector, Input, OnInit, Output, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { concatMap, finalize } from 'rxjs/operators';
import { AdditionalCredentialComponent } from '../../additional-credentials/additional-credentials.component';
import { ShareCredentialComponent } from '../../share-credentials/share-credentials.component';
import { Utilities } from '../../../services/utilities';
import { SharedService } from '../../shared.service';
import { forkJoin, throwError } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { LoaderService } from '../../../components/loader/loader.service';
import Swal from 'sweetalert2';
import { GeneralDisabledFeatures } from '../../models/enums/general-disabled-features.enum';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import { DuoAuthComponent } from '../../duo-auth/duo-auth.component';
@Component({
  selector: 'credentials-view-tab',
  templateUrl: './credentials-view-tab.component.html',
  styleUrls: ['./credentials-view-tab.component.scss']
})
export class CredentialsViewTabComponent implements OnInit {
  @ViewChild('additionalCredentials', { static: true }) additionalCredentials: AdditionalCredentialComponent;
  @ViewChild('shareCredentialModal', { static: true }) shareCredentialModal: ShareCredentialComponent;

  @Input() credentials: any;
  @Input() currentUser: any;
  @Input() itemType: string;
  @Input() itemId: any;
  @Input() clientId: any;
  @Output() refreshCredentials = new EventEmitter();
  @Input() objResponse: any;
  isMobileView: boolean = false;
  innerWidth: any;
  @HostListener('window:resize', ['$event'])
  onResize(event) {
    this.innerWidth = event.target.innerWidth;
    if (this.innerWidth < 842)
      this.isMobileView = true;
    else
      this.isMobileView = false;
  }
  credentialsAdd: any;
  errorhtml: string;
  isConfirmation: boolean;
  confirmationMessage: string;
  confirmationMessageHeader: string;
  confirmationId: string;
  confirmationType: string;
  isAddCredential: boolean;
  credentialsTypeError: boolean = false;
  credentialsUsernameError: boolean = false;
  newType: boolean = false;
  requestingCredentials: boolean = false;
  selectedCredentials: any;
  loading: boolean;
  TwoFAcallBackType: string = "";

  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;

  private _translate = this._injector.get(TranslateService);

  constructor(
    private _injector: Injector,
    private sharedService: SharedService,
    private toastr: ToastrService,
    protected utilities: Utilities,
    private translate: TranslateService,
    private loader: LoaderService,
    private modals: ModalsService,
    private cdref: ChangeDetectorRef
  ) {

  }

  ngOnInit() {
    this.innerWidth = window.innerWidth;
    if (this.innerWidth < 842)
      this.isMobileView = true;
    else
      this.isMobileView = false;
  }

  ngAfterContentChecked() {
    if (this.itemId && this.clientId && !this.credentials && this.requestingCredentials === false) {
      this.refreshCredentials.emit();
      this.requestingCredentials = true;
    }
  }

  credentialTypeChange(event) {
    if (event.value) {
      this.newType = false;
      this.credentialsAdd.Type = event.value;
    } else {
      this.credentialsAdd.Type = '';
      this.newType = true;
    }
  }

  setCredentialAddModel(val?) {
    if (val) {
      this.credentials = val;
    }

    this.credentialsAdd = {
      Type: '0',
      Description: '',
      Url: '',
      Username: '',
      Password: '',
      ItemID: '',
      ItemType: this.itemType,
    };
  }

  expandCreds(i) {
    const creds = document.getElementById(`creds_${i}`);
    creds.style.display = (creds.style.display == 'block' || creds.style.display == '') ? 'none' : 'block';
  }

  deleteCredential(credential) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete credential ?';
    this.confirmationMessageHeader = 'Delete Credential';
    this.confirmationId = credential.PasswordLocalID;
    this.confirmationType = 'Credential';
  }

  shareCredential(credential) {
    this.shareCredentialModal.show(this.clientId, this.itemId, this.itemType, credential);
  }

  closeCredential(value) {
    this.isAddCredential = !value;
    if (this.credentialsTypeError)
      this.credentialsTypeError = !this.credentialsTypeError;
    if (this.credentialsUsernameError)
      this.credentialsUsernameError = !this.credentialsUsernameError;
  }

  editCredentialConfirm(val) {
    this.refreshCredentials.emit();
  }

  confirmDeleteCredential(val: number) {
    if (val) {
      this.sharedService.deleteCredential(val).subscribe(response => {
        if (response) {
          if (response.Delete == 'Success') {
            this.credentials.LocalCredentials = this.credentials.LocalCredentials.filter(x => x.PasswordLocalID != val);
            this.toastr.success(this.translate.instant('langCredentialsDeleteSuccess'));
          } else if (response.Delete == 'Failed') {
            this.toastr.error(this.translate.instant('langCredentialsDeleteFailed'));
          }
        }
        this.closeConfirmation();
      }, error => {
        console.log('error', error);
        this.toastr.error(error);
      });
    } else {
      this.closeConfirmation();
    }
  }

  addCredential() {
    if (this.credentialsAdd.Type == '0') {
      this.credentialsTypeError = true;
      this.toastr.error(this.translate.instant('langPleaseSelectType'));
    } else if (this.credentialsAdd.Type && (this.credentialsAdd.Username == '' || this.credentialsAdd.Password == '')) {
      this.credentialsUsernameError = true;
      this.credentialsTypeError = false;
      this.toastr.error(this.translate.instant('langEnterUsernameAndPassword'));
    } else {
      this.credentialsAdd.ItemID = this.itemId;

      const data = {
        ItemType: this.itemType,
        ItemID: this.credentialsAdd.ItemID,
        Username: this.credentialsAdd.Username,
        Password: this.credentialsAdd.Password,
        Description: this.credentialsAdd.Description,
        Url: this.credentialsAdd.Url,
        Type: this.credentialsAdd.Type
      };

      this.sharedService.checkPassword(this.credentialsAdd.Password).pipe(
        concatMap((cp) => {
          if (cp && cp.Success === 'Success') {
            return this.sharedService.addCredential(data, this.clientId);
          } else {
            return throwError(cp);
          }
        })
      ).subscribe((response: any) => {
        if (response && response.Save === 'Success') {
          this.credentials.LocalCredentials.push({
            Description: this.credentialsAdd.Description,
            Password: this.credentialsAdd.Password,
            Type: this.credentialsAdd.Type,
            Url: this.credentialsAdd.Url,
            Username: this.credentialsAdd.Username,
            PasswordLocalID: response.NewID,
            credentialID: response.NewID,
            credentialType: 'LocalPassword'
          });
          if (this.credentials['LocalCredentials'].length > 10) {
            this.credentials.grouped = this.utilities.groupBy(this.credentials['LocalCredentials'], function (item) {
              return [item.Type];
            });
          }
          this.closeCredential(true);
          this.newType = false;
          this.setCredentialAddModel();
          this.toastr.success(this.translate.instant('langCredentialsSavedSuccess'));
        } else {
          this.toastr.error(this.translate.instant('langAddingCredentialsError'));
        }
      }, error => {
        this.toastr.error(this.translate.instant('langAddingCredentialsError'));
        throw error;
      });

    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public copyUserName(item) {

    if (item.Username != "*****") {
      if (this.utilities.copyToClipboard(item.Username)) this.toastr.success(this.translate.instant('langUsernameCopied'));
      else this.toastr.error(this.translate.instant('langErrorWhileCopyUsername'));
    }
    else {
      this.loader.show();
      this.sharedService.getUsername(item.credentialID, item.credentialType).pipe(
        finalize(() => this.loader.hide())
      )
        .subscribe(response => {
          if (this.utilities.copyToClipboard(response.UserName)) this.toastr.success(this.translate.instant('langUsernameCopied'));
          else this.toastr.error(this.translate.instant('langErrorWhileCopyUsername'));
          this.loader.hide();
        }, error => {
          this.loader.hide();
          throw error;
        });
    }
  }

  public copyPassword(item) {

    this.promptCredentialAccessReason(item).then(
      (val) => {
        this.loader.show();
        this.sharedService.getPassword(item.credentialID, item.credentialType)
          .subscribe(response => {
            if (response.hasOwnProperty("2FARequired")) {
              if (response.Error) {
                this.toastr.error(response.Error);
                this.loader.hide();
              }
              else {
                if (response["2FAType"] == "DOTP") {
                  this.TwoFAcallBackType = "copyUserPassword";
                  this.duoAuthModal.show(item.credentialID, item.credentialType, null, response["2FAType"]);
                }
                else {
                  // Prompt for 2FA
                  this.prompt2FA(item.credentialID, item.credentialType, null, response["2FAType"]).then(
                    (responsePassword) => {
                      if (responsePassword) {
                        this.loader.hide();
                        if (this.utilities.copyToClipboard(responsePassword["Password"])) this.toastr.success(this.translate.instant('langPasswordCopied'));
                        else this.toastr.error(this.translate.instant('langErrorWhileCopyPassword'));

                        this.loader.hide();
                      }
                      else {
                        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                        this.loader.hide();
                      }
                    }, (err) => {
                      if (err)
                        this.toastr.error(err);
                      this.loader.hide();
                    });
                }
              }
            }
            else {
              if (this.utilities.copyToClipboard(response.Password)) this.toastr.success(this.translate.instant('langPasswordCopied'));
              else this.toastr.error(this.translate.instant('langErrorWhileCopyPassword'));

              this.loader.hide();
            }
          });
      },
      (err) => {
        if (err)
          this.toastr.error(err);
      }
    );
  }

  navigateToURL(credential) {
    if (this.URLIsValid(credential.Url)) {
      this.utilities.openInNewTab(credential.Url);
    }
  }

  URLIsValid(url: string): boolean {
    if (url.includes('://'))
      return true;
    else
      return false;
  }

  public showLocalCredentialsNotes(record) {
    Swal.fire({
      title: this.translate.instant('langNotes'),
      html: "<div style='text-align:left'>" + record.Notes.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>") + "</div>",
      showCloseButton: true,
      showConfirmButton: false,
      width: 650
    });
  }
  
  getUserNamePassword(credentials) {
    var self = this;
    if (this.currentUser.EnableUsernameSearch == "0" && credentials.Username != '*****' && credentials.Password != '*****') {
      credentials.Username = '*****';
      credentials.Password = '*****';
      credentials.passwordDecoded = false;
      credentials.usernameDecoded = false;
      return;
    }
    else if (this.currentUser.EnableUsernameSearch == "1" && credentials.Username != '*****' && credentials.Password != '*****') {
      credentials.Password = '*****';
      credentials.passwordDecoded = false;
      return;
    }
    this.promptCredentialAccessReason(credentials).then(
      (val) => {
        let username = '';
        let password = '';
        this.loader.show();
        this.selectedCredentials = credentials;
        var updatePassword = function (passwordResponse, usernameResponse) {
          // Update only selected credential
          for (const creds of self.credentials.LocalCredentials) {
            if (creds.credentialID === credentials.credentialID) {
              creds.Username = username;
              creds.Password = password;
              creds.PasswordEncrypted = passwordResponse.PasswordEncrypted;
              creds.passwordDecoded = true;
              creds.usernameDecoded = true;
              creds.UserNameEncrypted = usernameResponse.UserNameEncrypted;
              self.cdref.detectChanges();
            }
          }
        }

        forkJoin([
          this.sharedService.getUsername(credentials.credentialID, credentials.credentialType, this.clientId),
          this.sharedService.getPassword(credentials.credentialID, credentials.credentialType, this.clientId),
        ]).pipe(
          finalize(() => this.loader.hide()),
        ).subscribe(([usernameResponse, passwordResponse]) => {
          this.selectedCredentials = null;
          if (usernameResponse) {
            username = usernameResponse.Error ? '' : usernameResponse.UserName;
          }

          //if (username)
          //  username = username.toString().trim();

          if (passwordResponse.hasOwnProperty("2FARequired")) {
            if (passwordResponse.Error) {
              this.toastr.error(passwordResponse.Error);
              this.loader.hide();
            }
            else {
              if (passwordResponse["2FAType"] == "DOTP") {
                this.TwoFAcallBackType = "showPassword";
                this.duoAuthModal.show(credentials.credentialID, credentials.credentialType, this.clientId, passwordResponse["2FAType"]);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(credentials.credentialID, credentials.credentialType, null, passwordResponse["2FAType"]).then(
                  (responsePassword) => {
                    if (responsePassword) {
                      if (!this.shouldRequestAccess()) {
                        password = responsePassword["Password"].toString();
                        updatePassword(responsePassword, usernameResponse);
                      }
                      else
                        this.requestAccess();

                      this.loader.hide();
                    }
                    else {
                      this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                      this.loader.hide();
                    }
                  }, (err) => {
                    if (err)
                      this.toastr.error(err);
                    this.loader.hide();
                  });
              }

            }
          }
          else {
            if (!this.shouldRequestAccess()) {
              password = passwordResponse["Password"].toString();
              updatePassword(passwordResponse, usernameResponse);
            }
            else
              this.requestAccess();

            this.loader.hide();
          }

          this.loader.hide();
        }, error => {
          console.log('error', error);
        });
      },
      (err) => {
        if (err)
          this.toastr.error(err);
      }
    );


  }

  public shouldRequestAccess() {
    if (this.objResponse && (this.objResponse.CredentialAccess === 'false' || this.objResponse.CredentialAccess === false)
      && (this.objResponse.CredentialsAllowRequest === 'true' || this.objResponse.CredentialsAllowRequest === true)
      && (this.objResponse.CredentialsNotAvailable === 'false' || this.objResponse.CredentialsNotAvailable === false)
      && this.objResponse.CredentialsRequestValue && this.objResponse.CredentialsRequestValue.length > 0) {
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
  public async requestAccess() {
    const modalResponse = await Swal.fire({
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
    });

    if (modalResponse.isConfirmed && modalResponse.value) {
      try {
        const requestAccessResponse = await this.sharedService.requestAccess(this.objResponse.CredentialsRequestValue,
          modalResponse.value, this.clientId, this.itemType).toPromise();
        if (requestAccessResponse && requestAccessResponse.Success === true) {
          await Swal.fire({
            title: this._translate.instant('langAccessRequested'),
            text: requestAccessResponse.Message,
            icon: 'success',
            confirmButtonText: this._translate.instant('langOk'),
          });
        }
        else
          this.toastr.error(this.translate.instant('langErrorOccursWhileSubmitRquest'));
      }
      catch (err) {
        this.toastr.error(this._translate.instant('langRequestAccessError'));
        console.error(err);
      }
    }
  }

  toogleSpellUserName(credential) {
    // Toggle visibility if we have already obtained the spelling of this password
    if (credential.UserNameSpelling) {
      credential.ShowSpelling = !credential.ShowSpelling;
    }
    // Obtain normally if we don't have the spelling yet
    else {
      this.sharedService.spellPassword(credential.ClientID, credential.UserNameEncrypted)
        .subscribe(response => {
          if (response && response.PasswordSpelling) {
            credential.UserNameSpelling = response.PasswordSpelling;
            credential.ShowSpelling = true;
          }
        });
    }
  }
  /**
   * Obtains the password spelling
   */
  toggleSpellPassword(credential) {
    // Toggle visibility if we have already obtained the spelling of this password
    if (credential.PasswordSpelling) {
      credential.ShowSpelling = !credential.ShowSpelling;
    }
    // Obtain normally if we don't have the spelling yet
    else {

      this.promptCredentialAccessReason(credential).then(
        (val) => {
          this.sharedService.getPassword(credential.credentialID, credential.credentialType)
            .subscribe(response => {
              var self = this;

              var doSpellPassword = function (response) {
                self.sharedService.spellPassword(credential.ClientID, response.PasswordEncrypted)
                  // tslint:disable-next-line: no-shadowed-variable
                  .subscribe(response => {
                    if (response && response.PasswordSpelling) {
                      credential.PasswordSpelling = response.PasswordSpelling;
                      credential.ShowSpelling = true;
                    }
                    self.loader.hide();
                  });
              }

              if (response.hasOwnProperty("2FARequired")) {
                if (response.Error) {
                  this.toastr.error(response.Error);
                  this.loader.hide();
                }
                else {
                  if (response["2FAType"] == "DOTP") {
                    this.TwoFAcallBackType = "spellPassword";
                    this.duoAuthModal.show(credential.credentialID, credential.credentialType, null, response["2FAType"]);
                  }
                  else {
                    // Prompt for 2FA
                    this.prompt2FA(credential.credentialID, credential.credentialType, null, response["2FAType"]).then(
                      (responsePassword) => {
                        if (responsePassword) {
                          doSpellPassword(responsePassword);
                        }
                        else {
                          this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                          this.loader.hide();
                        }
                      }, (err) => {
                        if (err)
                          this.toastr.error(err);
                        this.loader.hide();
                      });
                  }
                }
              }
              else {
                doSpellPassword(response);
              }
            });
        },
        (err) => {
          if (err)
            this.toastr.error(err);
        }
      );

      

    }
  }

  get openInNewTab() {
    return !this.utilities.isUserOptionDisabled(GeneralDisabledFeatures.DisplayInBrowser);
  }

  promptCredentialAccessReason(item) {

    var self = this;
    var promise = new Promise((resolve, reject) => {
      if (this.currentUser.Prompt == "1") {
        this.modals.enqueue({
          title: 'Specify why you need this password.',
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
                self.sharedService.submitReasonObject(reason, item.credentialID, self.clientId)
                  .subscribe(response => {
                    if (response.Save == 'Success') {
                      resolve(true);
                    } else {
                      reject('Some error occurs while submit reason!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
              else
                reject("Please input reason");

            }).catch(error => {
              Swal.showValidationMessage(error)
            });
          },
          allowOutsideClick: () => !Swal.isLoading()
        }, DefaultPriorities.ACCESS_PASSWORD_REASON).subscribe(({ result }) => {
          if (result.isConfirmed) {
            if (result.value)
              resolve(result.value);
            else
              reject(result.value);
          }
          else
            reject('Some error occurs while submit reason!');
        });
      }
      else
        resolve(true);
    })

    return promise;

  }

  trimValue(value) {
    const trimData = value ? value.toString().trim() : '';
    return trimData;
  }

  generateOTP(item) {
    this.loader.show();
    this.sharedService.getAdditionalCredentialOTP(item.PasswordLocalID)
      .subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Success) {
            try {
              var message = response.Message;
              var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
              if (message.Error || message.ERROR)
                this.toastr.error(message.Error || message.ERROR);
              else {
                this.utilities.copyToClipboard(message.OTP);
                var copyCodeMessage = this.translate.instant('langCopy2faCodeSuccess') + ' ' + this.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + this.translate.instant('langSeconds');
                this.toastr.success(copyCodeMessage, null, {
                  enableHtml: true
                });
              }
            }
            catch (e) {
              console.error(e);
              this.toastr.error(this.translate.instant('langCopy2faCodeError'));
            }
          }
          else {
            var message = response.Message;
            if (message.Error || message.ERROR) {
              this.toastr.error(message.Error || message.ERROR);
            }
            else if (typeof response.Message === 'string') {
              this.toastr.error(response.Message);
            }
            else {
              this.toastr.error(this.translate.instant('langCopy2faCodeError'));
            }
          }
        }
      },
        (err) => {
          this.loader.hide();
          console.error(err);
          this.toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      );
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
                  reject('Some error occurs while submit OTP / 2FA!');
                }
              }, error => {
                reject(error);
              });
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

  async duoAuthCompleted(response) {
    if (this.TwoFAcallBackType == "showPassword") {
      if (response) {
        if (!this.shouldRequestAccess()) {
          if (this.utilities.copyToClipboard(response["Password"]))
            this.toastr.success(this.translate.instant('langPasswordCopied'));
          else
            this.toastr.error(this.translate.instant('langErrorWhileCopyPassword'));
        }
        else
          this.requestAccess();

        this.loader.hide();
      }
      else {
        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
      }
    }
    else if (this.TwoFAcallBackType == "copy2faCode") {
      if (response.Success) {
        try {
          var message = response.Message;
          var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
          if (message.Error || message.ERROR)
            this.toastr.error(message.Error || message.ERROR);
          else {
            this.utilities.copyToClipboard(message.OTP);
            var copyCodeMessage = this.translate.instant('langCopy2faCodeSuccess') + ' ' + this.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + this.translate.instant('langSeconds');
            this.toastr.success(copyCodeMessage, null, {
              enableHtml: true
            });

            var interval = setInterval(function () {
              timeLeft = timeLeft - 1;
              if (timeLeft == 0)
                clearInterval(interval);
              $(".timeLeft").html(timeLeft.toString());
            }, 1000)
          }
        }
        catch (e) {
          console.error(e);
          this.toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      }
      else {
        var message = response.Message;
        if (message.Error || message.ERROR) {
          this.toastr.error(message.Error || message.ERROR);
        }
        else if (typeof response.Message === 'string') {
          this.toastr.error(response.Message);
        }
        else {
          this.toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      }
    }
  }
  get2faRecoveryCodes(credential) {
    this.loader.show();
    this.sharedService.getAdditionalCredentialTwoFARecoveryCodes(credential.PasswordLocalID).subscribe(response => {
      if (response) {
        if (response.Success) {
          Swal.fire({
            icon: 'info',
            title: this.translate.instant('lang2faRecoveryCodes'),
            html: response.Message.replace(/(?:\r\n|\r|\n)/g, '<br>'),
            confirmButtonText: 'Ok',
            showCancelButton: false,
          });
        this.loader.hide();
      }
      else {
        this.toastr.error(response.Message);
        this.loader.hide();
      }
    }
    }, error => {
      console.log('Error: ', error);
      this.loader.hide();
    });
    
  }

  convertSpace(inputString: string): string {
    return inputString.replace(/ /g, '&nbsp;');
  }
}

import { Component, OnDestroy, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { PasswordPoliciesService } from './service/password-policies.service';
import { PasswordPoliciesModel, ArrDDPasswordGeneratorLengthOption } from './models/password-policies.model';
import { ToastrService } from 'ngx-toastr';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { Subject } from 'rxjs/internal/Subject';
import { finalize, takeUntil } from 'rxjs/operators';
import { Utilities } from '../../../../services/utilities';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { ModalProgressComponent } from '../../../../shared/components/modal-progress/modal-progress.component';
import { LoaderService } from '../../../../components/loader/loader.service';
import { SharedService } from '../../../../shared/shared.service';

@Component({
  selector: 'app-password-policies',
  templateUrl: './password-policies.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PasswordPoliciesComponent implements OnInit, OnDestroy {
  @ViewChild(ModalProgressComponent) modalProgress: ModalProgressComponent;
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  private _currentUser: any;
  public passwordPolicies: PasswordPoliciesModel;

  /**
   * Data of the Password Generator Options dropdown
   */
  public passwordGeneratorOptions: any[] = [];
  public passwordPromptOptions: any[] = [];
  public TwoFARequirePromptOptions: any[] = [];
  public otpSendToOptions: any[] = [];
  public selectedPasswordGeneratorOption: any;
  public selectedPasswordPromptOption: any;
  public selectedOtpSendToOptions: any;
  public selectedRequire2FACodeToAccessOption: any;
  public selectedRequire2FACodeToAccess2FAsOption: any;

  public displayEncryptionKey: boolean = false;
  public encryptionKeyToTest: string;
  maxObjects: number;
  currentCount: number;
  currentItemDescription: string;
  ErrorList = [];
  migrateKeyTitle: string = "";

  constructor(
    private service: PasswordPoliciesService,
    private toastr: ToastrService,
    private _storageManager: LocalStoreManager,
    private _utilities: Utilities,
    private translate: TranslateService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.migrateKeyTitle = this.translate.instant('langMigratingFilesAndPasswords')
    this._currentUser = this._storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.getPasswordPolicies();
  }

  ngOnInit() {

  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private async getPasswordPolicies() {
    try {
      this.loader.show();

      const passwordPoliciesResponse = await this.service.getPasswordPolicies().toPromise();
      this.handlePasswordPoliciesResponse(passwordPoliciesResponse);
      this.sharedService.setAdminSettingsTitle(passwordPoliciesResponse, this.translate.instant('langPasswordPolicies'));
      this.getPasswordGeneratorOptions();
      this.getPasswordPromptOptions();
      this.getRequire2FACodeToAccessOptions();
      this.getOtpSendToOptions()
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingPasswordPoliciesError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  getOtpSendToOptions() {
    this.passwordPolicies.OTPSendToSettings.Options[0].RadioOptions
      .forEach(option => {
        this.otpSendToOptions.push({
          label: option.Text,
          value: option.Value
        })
        if (option.Selected) {
          this.selectedOtpSendToOptions = option.Value;
        }
      })

    if (this.selectedOtpSendToOptions !=0 && (this.selectedOtpSendToOptions == null || this.selectedOtpSendToOptions == '' || this.selectedOtpSendToOptions == undefined)) {
      this.selectedOtpSendToOptions = this.otpSendToOptions[0].value;
    }
  }

  getPasswordGeneratorOptions() {
    this.passwordPolicies.PasswordGeneratorSettings.PasswordLengthOptions.Options[0]
      .arrDDPasswordGeneratorLengthOptions.forEach((option: ArrDDPasswordGeneratorLengthOption) => {
        this.passwordGeneratorOptions.push({
          label: option.NumName,
          value: option.NumID
        });

        if (option.Selected) {
          this.selectedPasswordGeneratorOption = option.NumID;
        }
      });


    if (!this.selectedPasswordGeneratorOption) {
      this.selectedPasswordGeneratorOption = this.passwordGeneratorOptions[0].value;
    }
  }

  getRequire2FACodeToAccessOptions() {
    this.TwoFARequirePromptOptions.push({
      label: this.translate.instant('langYes'),
      value: 1
    })

    this.TwoFARequirePromptOptions.push({
      label: this.translate.instant('langNo'),
      value: 0
    })

    this.selectedRequire2FACodeToAccessOption = this.passwordPolicies.Require2FACodeToAccessPortalPasswords.Value;
    this.selectedRequire2FACodeToAccess2FAsOption = this.passwordPolicies.Require2FACodeToAccessPortal2FAs.Value;
  }

  getPasswordPromptOptions() {
    this.passwordPolicies.PasswordPromptSettings2.Options[0].RadioOptions
      .forEach((option) => {
        this.passwordPromptOptions.push({
          label: option.Text,
          value: option.Value
        })

        // if (option.Selected) {
        //   this.selectedPasswordPromptOption = +option.Value;
        // }
      })

    this.selectedPasswordPromptOption = this.passwordPolicies.PasswordPromptSettings2.Value

    // if (!this.selectedPasswordPromptOption) {
    //   this.selectedPasswordPromptOption = this.passwordPromptOptions[0].Value
    // }
  }

  private handlePasswordPoliciesResponse(response): void {
    this.passwordPolicies = response;

    // Switch Yes & No for Enable Password Prompt
    const noFromEnablePasswordPrompt = this.passwordPolicies.PasswordPromptSettings2.Options[0].RadioOptions.shift();
    this.passwordPolicies.PasswordPromptSettings2.Options[0].RadioOptions.splice(1, 0, noFromEnablePasswordPrompt);
  }

  async onSubmit(form) {
    try {
      this.loader.show();

      const data = {
        Data: {
          EncryptionKey: this.passwordPolicies.EncryptionKeySettings[0].Text,
          PasswordPrompt: this.selectedPasswordPromptOption,
          PWExpire: this.passwordPolicies.PasswordExpirationSettings.Value,
          PWExpireRange: this.passwordPolicies.PasswordMaximumAgeSettings.Text,
          OTP: this.passwordPolicies.OTPSettings.Value,
          OTPSMS: this.selectedOtpSendToOptions,
          DisableRemember2FACode: this.passwordPolicies.DisableRemember2FACodeSettings.Value,
          PortalAuth: this.passwordPolicies.PortalAuthSettings.Value,
          EnableUsernameSearch: this.passwordPolicies.EnableUsernameSearch.Value,
          UserPasswordList: this.passwordPolicies.UserPasswordListSettings.Value,
          DisplayCredentialsInList: this.passwordPolicies.DisplayCredentialsInList.Value,
          PGUC: this.passwordPolicies.PasswordGeneratorSettings.PasswordGenerationOptions[1].Value,
          PGLC: this.passwordPolicies.PasswordGeneratorSettings.PasswordGenerationOptions[0].Value,
          PGSC: this.passwordPolicies.PasswordGeneratorSettings.PasswordGenerationOptions[2].Value,
          PGN: this.passwordPolicies.PasswordGeneratorSettings.PasswordGenerationOptions[3].Value,
          PGLength: this.selectedPasswordGeneratorOption,
          APPPOP: this.passwordPolicies.PasswordGeneratorSettings.ApplyPasswordPolicyPortalObject.Value,
          DisableSavePassword: this.passwordPolicies.DisableSavePasswordSettings.Value === 0 ? false : true,
          ShowPasswordChanges: this.passwordPolicies.ShowPasswordChanges.Value,
          Require2FACodeToAccessPortalPasswords: this.selectedRequire2FACodeToAccessOption,
          Require2FACodeToAccessPortal2FAs : this.selectedRequire2FACodeToAccess2FAsOption,
          PasswordPluginDefaultLogOutHours: this.passwordPolicies.PasswordPluginDefaultLogOutHours.Text,
          DisplayAdditionalCredentialsInGeneralTab: this.passwordPolicies.DisplayAdditionalCredentialsInGeneralTab.Value,
          PPGNOWRD: this.passwordPolicies.PassphraseGeneratorSettings.PassphraseGenerationOptions[0].Text,
          PPGNOINT: this.passwordPolicies.PassphraseGeneratorSettings.PassphraseGenerationOptions[1].Text,
          PPGWLMIN: this.passwordPolicies.PassphraseGeneratorSettings.PassphraseGenerationOptions[2].Text,
          PPGWLMAX: this.passwordPolicies.PassphraseGeneratorSettings.PassphraseGenerationOptions[3].Text,
          PPGRNDCAP: this.passwordPolicies.PassphraseGeneratorSettings.PassphraseGenerationOptions[4].Value,
          PPGORD: this.passwordPolicies.PassphraseGeneratorSettings.PassphraseGenerationOptions[5].Value ? Number(this.passwordPolicies.PassphraseGeneratorSettings.PassphraseGenerationOptions[5].Value):'',
          PPGNOSPCHR: this.passwordPolicies.PassphraseGeneratorSettings.PassphraseGenerationOptions[6].Text
        }
      };
      const response = await this.service.save(data).toPromise();
      if (response) {
        if (response.Success === true) {
          this.enableDisableUsernameSearch();
          if (this.passwordPolicies.DisplayCredentialsInList.Value === 0) {
            this._currentUser.DisplayCredentialsInList = false;
          } else {
            this._currentUser.DisplayCredentialsInList = true;
          }
          this._currentUser.Prompt = this.selectedPasswordPromptOption;
          this._currentUser.DisplayAdditionalCredentialsInGeneralTab = this.passwordPolicies.DisplayAdditionalCredentialsInGeneralTab.Value == 1 ? true : false;
          this._currentUser.PGLength = data.Data.PGLength;
          this._currentUser.PGLC = data.Data.PGLC?"on":"off";
          this._currentUser.PGUC = data.Data.PGUC ? "on" : "off";
          this._currentUser.PGN = data.Data.PGN ? "on" : "off";
          this._currentUser.PGSC = data.Data.PGSC ? "on" : "off";
          this._currentUser.PPGNOWRD = data.Data.PPGNOWRD;
          this._currentUser.PPGNOINT = data.Data.PPGNOINT;
          this._currentUser.PPGWLMIN = data.Data.PPGWLMIN;
          this._currentUser.PPGWLMAX = data.Data.PPGWLMAX;
          this._currentUser.PPGRNDCAP = data.Data.PPGRNDCAP;
          this._currentUser.PPGORD = data.Data.PPGORD;
          this._currentUser.PPGNOSPCHR = data.Data.PPGNOSPCHR;
          this._currentUser.EnableUsernameSearch = data.Data.EnableUsernameSearch;
          this._storageManager.savePermanentData(this._currentUser, KEYS.CURRENT_USER);
          this.toastr.warning(this.translate.instant('langNeedToLogoffToReflect'), '', { timeOut: 10000 });
          this.toastr.success(this.translate.instant('langPasswordPoliciesSaveSuccessfully'));
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langPasswordPoliciesSaveError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langPasswordPoliciesSaveError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  enableDisableUsernameSearch() {
    this.service.enableDisableUsernameSearch().subscribe((response) => {
    }, error => {
      console.log('error: ', error);
    });
  }

  public async setPasswordExpiration() {
    try {
      this.loader.show();

      const data = {
        Data: {
          PWExpiresIn: this.passwordPolicies.PasswordMaximumAgeSettings.Text
        }
      };

      const response = await this.service.enablePasswordExpiration(data).toPromise();

      if (response && response.Status === true) {
        this.toastr.success(this.translate.instant('langNONADUsePassword') + `${this.passwordPolicies.PasswordMaximumAgeSettings.Text} days.`);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langEnablingPasswordExpirationError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async disablePasswordExpiration() {
    try {
      this.loader.show();

      const data = {
        Data: {
          PWExpiresIn: 0
        }
      };

      const response = await this.service.disablePasswordExpiration(data).toPromise();

      if (response && response.Status == true) {
        this.toastr.success(response.Message);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langDisablingPasswordExpirationError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public updateModel(property: string, value: string) {
    this.passwordPolicies[property].Value = Number(value);
  }

  public updateDisplayCredentialsInListsettings(value: string, event): void {
    // if ENABLE PASSWORD PROMPT != 'No' && the selected radio input is 'Yes'
    if (this.selectedPasswordPromptOption != '0' && value == '1') {
      event.preventDefault();
      this.toastr.error(this.translate.instant('langPasswordPromptOn'), '', { timeOut: 3000 });
    }
    //else if (this.selectedRequire2FACodeToAccessOption != '0' && value == '1') {
    //  event.preventDefault();
    //  this.toastr.error(this.translate.instant('lang2FAPasswordPromptOn'), '', { timeOut: 3000 });
    //}
    else {
      this.passwordPolicies.DisplayCredentialsInList.Value = Number(value);
    }
  }

  public switchDisplayEncryptionKey(): void {
    this.displayEncryptionKey = !this.displayEncryptionKey;
  }

  public testEncryptionKey(encryptionKey: string): void {
    if (this._utilities.isNullOrWhiteSpace(encryptionKey)) {
      return;
    }

    this.loader.show();
    const data = {
      Data: {
        Key: encryptionKey
      }
    };

    this.service.testEncryptionKey(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.Status === false) this.toastr.error(response.Message);
      if (response.Status === true) this.toastr.success(response.Message);
    }, error => {
      this.toastr.error(this.translate.instant('langTestingEncryptionKeyError'));
      throw error;
    });
  }

  async checkCustomKeyExists() {
    const responseCustomKey = await this.service.checkCustomKeyIfExists().toPromise();

    if (responseCustomKey) {
      if (responseCustomKey.length > 0) {
        var userHTML = "";
        responseCustomKey.forEach((res) => {
          userHTML = userHTML + "<span>" + res.Username + "(" + res.Email + ")" + "</span><br>"
        });
        Swal.fire({
          html:
            `<label style="color:red;font-weight:bold">The following users have custom encryption keys.  Their custom encryption keys will be invalidated and they will not be able to log in until they are updated</label>
            <label>${userHTML}</label`,
          focusConfirm: false,
          confirmButtonText: 'Ok',
        }).then((result) => {
          /* Read more about isConfirmed, isDenied below */
          if (result.isConfirmed) {
            this.resetEncryptionKey();
          }
        })
      }
      else {
        this.resetEncryptionKey();
      }
    }

  }

  /**
   * Shows a modal for the callback on the reset encryption key button.
   * 
   * This modal will be shown with a message, two inputs for the old and new encryption keys,
   * and two checkbox for the migrate passwords and migrate files options.
   * 
   * Note: We are only migrating passwords and not files to new encryption key at this point.
   * So there has to be  a disclaimer when both setting up a new key and resetting an existing that all uploaded files and images will be lost permanently.
   */
  async resetEncryptionKey() {

    const { value } = await Swal.fire({
      html:
        `<label for="old-key" class="swal2-input-label">${this.translate.instant('langOldEncryptionKey')}</label>
         <input class="swal2-input" style="display: flex;" id="old-key" placeholder="" type="text">
         <label for="new-key" class="swal2-input-label">${this.translate.instant('langNewEncryptionKey')}</label>
         <input class="swal2-input" style="display: flex;" id="new-key" placeholder="" type="text">
         <label style="color:red;font-weight:bold">*Migrating files and passwords will take a while</label>`,
      focusConfirm: false,
      preConfirm: () => {
        return {
          oldKey: (document.getElementById('old-key') as HTMLInputElement).value,
          newKey: (document.getElementById('new-key') as HTMLInputElement).value
        };
      }
    });

    if (value && value.oldKey && value.newKey) {

      const response = await this.service.resetEncryptionKey(
        value.oldKey,
        value.newKey,
        true,
        true
      ).toPromise();

      var canProceed = false;

      if (response) {
        if (response.Success === true) {
          canProceed = true;
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langPasswordPoliciesSaveError'));
          console.log('response: ', response);
        }
      }

      if (canProceed) {
        this.modalProgress.show();
        var successDescription = this.translate.instant('langMigratedSuccessDescription');

        this.service.executeObjectPasswordsMigration(value.oldKey, value.newKey)
          .pipe(
            finalize(() => {
              this.service.executeFileObjects(value.oldKey, value.newKey)
                .pipe(
                  finalize(() => {
                    var htmlError = '<table border="1" style="height:400px; overflow-y: scroll !important;  display: block;"><thead><tr><th>Object Type</th><th>File Name</th><th>Error </th></tr> </thead><tbody>';
                    if (this.ErrorList.length > 0 && this.maxObjects == this.currentCount) {
                      this.ErrorList.forEach((res) => {
                        htmlError = htmlError + '<tr><td>' + res.type + '</td><td>' + res.fileName + '</td><td style="color:red">' + res.Error + '</td></tr> '
                      });
                      htmlError = htmlError + ' </tbody></table>';
                      this.modalProgress.close(false);
                      Swal.fire({
                        title: this.translate.instant('langMigratedSuccessWithErrorTitle'),
                        html: htmlError,
                        icon: 'success',
                        width: 800
                      });
                    } else {
                      this.modalProgress.close(false);
                      Swal.fire({
                        title: this.translate.instant('langMigratedSuccessTitle'),
                        text: successDescription,
                        icon: 'success',
                      });
                    }

                  }),

                )
                .subscribe(response => {
                  this.maxObjects = response["maxObjects"];
                  this.currentCount = response["count"];
                  this.currentItemDescription = response["currentItem"].ItemType;
                  this.ErrorList = response["errorList"];
                });
            }),
          )
          .subscribe(response => {
            this.maxObjects = response["maxObjects"];
            this.currentCount = response["count"];
            this.currentItemDescription = response["currentItem"].ItemType;
          });
      }
    }
  }

  /**
   * Callback when user has stopped the password migration.
   */
  cancelPasswordMigration() {
    // Calling the subject to emit will stop the execution of password migration
    this.service.stopObjectPasswordMigration.next();
    this.service.stopObjectFileMigration.next();
  }

  updatePassphraseGeneratorSettingsValue(optionIndex,value) {
    this.passwordPolicies.PassphraseGeneratorSettings.PassphraseGenerationOptions[optionIndex].Value = value;
  }

  getName(radioOptions, indexOfradioOptions) {
    return radioOptions + '-' + indexOfradioOptions;
  }
}

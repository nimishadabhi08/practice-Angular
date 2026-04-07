import { Component, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../shared.service';
import { concatMap } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { Utilities } from '../../services/utilities';
import { TranslateService } from '@ngx-translate/core';
import base32Encode from 'base32-encode';
import { LoaderService } from '../../components/loader/loader.service';

@Component({
  selector: 'add-edit-credentials',
  templateUrl: './add-edit-credentials.template.html',
})

export class AddCredentialComponent {
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  router: Router;
  userName: string;
  password: string;
  credentials: any;
  isView: boolean = false;
  clientId: number;
  PasswordSpelling: any;
  UserSpelling: any;
  spellUserName: boolean = false;
  spellUserPassword: boolean = false;
  type: string;
  userNameEncrypted: string;
  passwordEncrypted: string;
  credentialsTypeDropdowns: any[] = [];
  credentialType: string;
  description: string;
  url: string;
  newCredType: string;
  newType: boolean = false;
  notes: string;

  qrCodeStep: 'prompt' | 'image' | 'secret';
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  uploadQRCodeResponse: string = "";
  form: any;
  QRCodeFiles: any[] = [];
  formData: FormData;
  is_2fa_qr_code_available: boolean = false;
  otpCode = '';
  otpCodeLengthError: boolean = false;
  secretEncodeType: string = "base32";
  passwordLocalID: any;
  isTwoFARecoveryCodes: boolean = false;
  twoFARecoveryCodes: any;
  spaceNotAllow: boolean = false;
  @ViewChild('addEditCredentialModal', { static: true }) public addEditCredentialModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    router: Router,
    private sharedService: SharedService,
    private toastr: ToastrService,
    private utilities: Utilities,
    private translate: TranslateService,
    private loader: LoaderService
  ) {
    this.router = router;
  }

  show(credentials, type, isDetailView?: boolean, ClientID?) {
    this.spellUserName = false;
    this.spellUserPassword = false;
    this.newType = false;
    this.type = type;
    this.clientId = ClientID;
    this.isView = isDetailView;
    this.credentials = credentials;
    this.twoFARecoveryCodes = '';
    this.isTwoFARecoveryCodes = credentials.is_2fa_qr_recovery_codes_available;
    if (credentials.typeDropdown) {
      this.credentialsTypeDropdowns = credentials.typeDropdown.filter(x => x.value != '');
    }
    this.credentialType = this.credentials.Type;
    this.description = this.credentials.Description;
    this.notes = this.credentials.Notes;
    this.url = this.credentials.Url;

    if (credentials.credentialID) {
      this.getUserNamePassword(credentials);
    } else {
      this.password = this.credentials.Password;
      this.userName = this.credentials.Username;
      this.addEditCredentialModal.show();

      // Disable if credential sharing is disabled
    if (credentials && credentials.CredentialSharing === false) {
      setTimeout(() => {
        this.utilities.preventCopyOn('.prevent-copy');
      }, 100);
    }
    }
    this.qrCodeStep = 'image';
    this.otpCode = '';
    //this.secretEncodeType = '';
  }

  credentialTypeInput(show: boolean) {
    if (show) {
      this.newCredType = '';
      this.newType = true;
    } else {
      this.newCredType = null;
      this.newType = false;
    }

  }

  getUserNamePassword(credentials) {
    this.sharedService.getUsername(credentials.credentialID, credentials.credentialType, this.clientId).subscribe(response => {
      if (response) {
        this.userName = response.Error ? '' : response.UserName;
        this.userNameEncrypted = response.UserNameEncrypted;
        // tslint:disable-next-line: no-shadowed-variable
        this.sharedService.getPassword(credentials.credentialID, credentials.credentialType, this.clientId).subscribe(response => {
          if (response) {
            this.password = response.Error ? '' : response.Password;
            this.passwordEncrypted = response.PasswordEncrypted;
            this.addEditCredentialModal.show();

            // Disable if credential sharing is disabled
            if (credentials && credentials.CredentialSharing === false) {
              setTimeout(() => {
                this.utilities.preventCopyOn('.prevent-copy');
              }, 400);
            }
          }
        }, error => {
          console.log('error', error);
        });        
      }
    }, error => {
      console.log('error', error);
    });
  }

  updateCredentials() {
    const isUsernameValid = /^\s*$/.test(this.userName);

    if (this.spaceNotAllow) {
      this.toastr.error(this.translate.instant('langSpaceNotAllowInUsername'));
      return;
    }

    if (this.otpCode.length === 0 && this.qrCodeStep === 'secret') {
      this.toastr.error(this.translate.instant('langOneTimePasswordCodeError'), null);
      this.otpCodeLengthError = true;
      return;
    }

    if (this.password.length==0) {
      this.toastr.error(this.translate.instant('langPleaseESelectUsernamePassword'));
      return;
    }

    //if (isUsernameValid) {
    //  this.toastr.error(this.translate.instant('langPleaseSelectUsername'));
    //  return;
    //}

    const data = {
      Username: this.userName,
      Password: this.password,
      Description: this.description,
      Notes: this.notes,
      Url: this.url,
      Type: this.newType ? this.newCredType : this.credentialType,
      TwoFACodeText: "",
      TwoFARecoveryCodes: ""
    };
    // Add 2FACodeText on the body when provided
    if (this.qrCodeStep === 'secret' && this.otpCode.length > 0) {
      if (this.secretEncodeType == "text") {
        var enc = new TextEncoder();
        data["TwoFACodeText"] = base32Encode(enc.encode(this.otpCode), 'RFC4648', { padding: false });
      }
      else
        data["TwoFACodeText"] = this.otpCode
    }
    if (this.twoFARecoveryCodes) {
      data["TwoFARecoveryCodes"] = this.twoFARecoveryCodes;
    }
    this.sharedService.checkPassword(this.password).pipe(
      concatMap((cp) => {
        if (cp && cp.Success === true) {
          return this.sharedService.updateCredentialJSON(this.credentials.credentialID, data);
        } else {
          return throwError(cp);
        }
      })
    ).subscribe(response => {      
      if (response && response.Save == 'Success') {
        if (this.QRCodeFiles.length > 0) {
          this.uploadQRCode(this.credentials.PasswordLocalID, response.Message)
        }
        this.toastr.success(this.translate.instant('langCredentialsUpdateSuccess'));
        this.credentials.Username = this.userName;
        this.credentials.Password = this.password;
        this.credentials.Type = this.newType ? this.newCredType : this.credentialType;
        this.credentials.Description = this.description;
        this.credentials.Url = this.url;
        this.credentials.Notes = this.notes;
        this.credentials.is_2fa_qr_code_available = (data["TwoFACodeText"] || this.QRCodeFiles.length>0)? true : false
        this.modalSave.emit(this.credentials);
        this.close();
      } else if (response && response.Error) {
        this.toastr.error(response.Error);
      } else if (response && response.Save == 'Failed') {
        this.toastr.error(this.translate.instant('langUpdateCredetialsError'));
      }
    }, error => {
      if (!error.Success && error.Message) {
        this.toastr.error(error.Message + ' ' + this.translate.instant('langCustomizePasswordSetting'));
        return;
      } else {
        this.toastr.error(this.translate.instant('langUpdateCredetialsError'));
      }
      
      throw error;
    });
  }

  close() {
    this.addEditCredentialModal.hide();
  }

  spellUser() {
    this.sharedService.spellPassword(this.clientId, this.userNameEncrypted)
      .subscribe(response => {
        this.UserSpelling = response;
        this.spellUserName = !this.spellUserName;
      });
  }

  spellPassword() {
    this.sharedService.spellPassword(this.clientId, this.passwordEncrypted)
      .subscribe(response => {
        this.PasswordSpelling = response;
        this.spellUserPassword = !this.spellUserPassword;
      });
  }

  applyGeneratePassword(password) {
    this.password = password;
  }

  copyGeneratedPasswordToClipboard(value: string) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langCopyToClipBoard'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileCopied'));
  }

  addQRCodeForEditAdditionalCred(event, form) {
    this.uploadQRCodeResponse = "";
    this.QRCodeFiles = [];
    const fileList = event.files;
    this.form = form;
    for (let i = 0; i < fileList.length; i++) {
      this.QRCodeFiles.push(fileList[i]);
    }
  }


  uploadQRCode(passwordLocalId, message) {
    this.uploadQRCodeResponse = "";
    this.loader.show();

    for (let i = 0; i < this.QRCodeFiles.length; i++) {
      this.formData = new FormData();
      this.formData.append('file', this.QRCodeFiles[i], this.QRCodeFiles[i].name);
    }
    this.sharedService.uploadQRCode(this.formData, passwordLocalId).subscribe(response => {
      if (response) {
        if (response.Status === true) {
          this.QRCodeFiles = [];
          this._emitter.emit();
          this.is_2fa_qr_code_available = true;
          if (message)
            this.toastr.success(message);

        } else if (response.Status === false) {
          this.toastr.error(response.Message, '', {
            enableHtml: true
          });
        } else {
          this.toastr.error(this.translate.instant('langUploadFailed'));
          console.log('response: ', response);
        }
      } else
        this.toastr.error(this.translate.instant('langUploadFailed'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langUploadFailed'));
      this.loader.hide();
    });
  }

  public async removeQRCode() {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to remove 2FA QR Code?';
    this.confirmationMessageHeader = 'Remove 2FA QR Code?';
    this.confirmationId = '';
    this.confirmationType = 'Remove2FAQACode';
  }

  private confirmRemove2FAQACode() {
    this.sharedService.DeleteQRCode(this.credentials.PasswordLocalID).subscribe(response => {
      if (response && (response.Status === 'true' || response.Status == true)) {
        this.toastr.success(this.translate.instant('langQRCodeRemoveSuccess'));
        this.closeConfirmation();
        this.credentials.is_2fa_qr_code_available = false;
        this._emitter.emit();
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDeleteQR'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeleteQR'));
      throw error;
    });
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Remove2FAQACode': this.confirmRemove2FAQACode(); break;
    }
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }
  updateQrCodeStep(step: 'prompt' | 'image' | 'secret') {
    setTimeout(() => {
      const chooseButton = document.querySelector('.object-file-upload .ui-fileupload-buttonbar .ui-fileupload-choose').firstChild as HTMLInputElement;
      chooseButton.click();
    })
    this.qrCodeStep = step;
  }
  onOtpCodeChange() {
    const isOtpCodeValid = /^\s*$/.test(this.otpCode);
    if (!isOtpCodeValid) {
      this.otpCodeLengthError = false;
    }
    else {
      this.otpCodeLengthError = true;
    }
  }
  twoFARecoveryCodesView() {
    this.sharedService.getAdditionalCredentialTwoFARecoveryCodes(this.credentials.PasswordLocalID).subscribe(response => {
      if (response && response.Success) {
        this.twoFARecoveryCodes = response.Message;
        this.credentials.is_2fa_qr_recovery_codes_available = true;
      }
    });
  }
  twoFARecoveryCodesRemove() {
    this.sharedService.deletetAdditionalCredentialTwoFARecoveryCodes(this.credentials.PasswordLocalID).subscribe(response => {
      if (response && response.Status) {
        this.twoFARecoveryCodes = '';
        this.credentials.is_2fa_qr_recovery_codes_available = false;
        this.toastr.success(this.translate.instant('lang2faRecoveryCodesDeletedSucces'));
      }
    });
  }

  checkUsernameValid() {
    const isUsernameValid = /^[^\s].*[^\s]$/.test(this.userName);
    if (!isUsernameValid && this.userName.length > 0)
      this.spaceNotAllow = true;
    else
      this.spaceNotAllow = false;
  }
}

import { Component, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../shared.service';
import { concatMap } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { Utilities } from '../../services/utilities';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../components/loader/loader.service';
import base32Encode from 'base32-encode';
import { UntypedFormControl } from '@angular/forms';

@Component({
  selector: 'additional-credentials',
  templateUrl: './additional-credentials.template.html',
})

export class AdditionalCredentialComponent {
  @ViewChild('additionalCredentialModal', { static: true }) public additionalCredentialModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('otpCodeInput', { static: true }) otpCodeInput: UntypedFormControl;
  credentialType: any[] = [];;
  credentialsAdd: any;
  itemId: any;
  clientId: any;
  credentialValue: any;
  type: any;

  submitted: boolean = false;
  newType: boolean = false;
  form: any;
  credentialsTypeError: boolean = false;
  credentialsUsernameError: boolean = false;
  credentialTypeVisible: boolean = true;
  uploadedQRCodeFiles: any[] = [];
  formData: FormData;
  uploadQRCodeResponse: string = "";
  is_2fa_qr_code_available: boolean = false;
  qrCodeStep: 'prompt' | 'image' | 'secret';
  otpCode = '';
  secretEncodeType: string = "base32";
  passwordLocalID: any;
  otpCodeLengthError: boolean = false;
  twoFARecoveryCodes: string = '';
  QRUploadShow: boolean = false;
  spaceNotAllow: boolean = false;
  constructor(public router: Router, private sharedService: SharedService,
    private translate: TranslateService,
    private loader: LoaderService,
    private toastr: ToastrService,
    protected utilities: Utilities,
    ) {
    this.credentialsAdd = {
      Type: '0',
      Description: '',
      Url: '',
      Username: '',
      Password: '',
      ItemID: '',
      ItemType: '',
      Notes: '',
     // 2FACodeText:''
    };
  }

  show(type, itemId, clientId, credentialType, credentialsAdd, credentialValue) {
    this.type = JSON.parse(JSON.stringify(type));
    this.itemId = JSON.parse(JSON.stringify(itemId));
    this.clientId = JSON.parse(JSON.stringify(clientId));
    this.credentialType = JSON.parse(JSON.stringify(credentialType));
    this.credentialsAdd = JSON.parse(JSON.stringify(credentialsAdd));
    this.credentialValue = JSON.parse(JSON.stringify(credentialValue));
    this.qrCodeStep = 'image';
    this.otpCode = '';
    //this.secretEncodeType = '';
    this.twoFARecoveryCodes = '';
    this.QRUploadShow = true;
    this.additionalCredentialModal.show();
  }

  close(val?) {
    if (val) {
      this.modalSave.emit(this.credentialValue);
    }
    this.type = '';
    this.submitted = false;
    this.itemId = '';
    this.clientId = '';
    this.credentialType = [];
    this.credentialsAdd = {
      Type: '0',
      Description: '',
      Url: '',
      Username: '',
      Password: '',
      ItemID: '',
      ItemType: '',
      Notes : '',
    };
    this.credentialValue = '';
    this.QRUploadShow = false;
    this.additionalCredentialModal.hide();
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

  credentialTypeInput(show: boolean) {
    if (show) {
      this.credentialsAdd.Type = '';
      this.newType = true;
    } else {
      this.credentialsAdd.Type = null;
      this.newType = false;
    }
  }
 
  addCredential() {
    const isUsernameValid = false;///^\s*$/.test(this.credentialsAdd.Username);
    //const isPasswordValid = /^\s*$/.test(this.credentialsAdd.Password);
    this.submitted = true;
    var codeTextData = '';
    if (this.otpCode.length === 0 && this.qrCodeStep === 'secret') {
      this.toastr.error(this.translate.instant('langOneTimePasswordCodeError'), null);
      this.otpCodeLengthError = true;
      return;
    }
    if (this.credentialsAdd.Type == '0') {
      this.submitted = false;
      this.credentialsTypeError = true;
      this.toastr.error(this.translate.instant('langPleaseSelectType'));
    } else if (this.spaceNotAllow) {
      this.toastr.error(this.translate.instant('langSpaceNotAllowInUsername'));
      this.submitted = false;
    }
    else if (isUsernameValid) {
      this.credentialsUsernameError = true;
      this.credentialsTypeError = false;
      this.toastr.error(this.translate.instant('langPleaseSelectUsername'));
      this.submitted = false;
    } else {
      this.loader.show();
      this.credentialsAdd.ItemID = this.itemId;
      /*this.credentialTypeVisible = false;*/
      if (this.qrCodeStep === 'secret' && this.otpCode.length > 0) {
        if (this.secretEncodeType == "text") {
          var enc = new TextEncoder();
          codeTextData = base32Encode(enc.encode(this.otpCode), 'RFC4648', { padding: false });
        }
        else
          codeTextData = this.otpCode;
      }

      const data = {
        ItemType: this.type,
        ItemID: this.credentialsAdd.ItemID,
        Username: this.credentialsAdd.Username,
        Password: this.credentialsAdd.Password,
        Description: this.credentialsAdd.Description,
        Url: this.credentialsAdd.Url,
        Type: this.credentialsAdd.Type,
        Notes: this.credentialsAdd.Notes,
        TwoFACodeText: "",
        TwoFARecoveryCodes:"",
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

      this.sharedService.checkPassword(this.credentialsAdd.Password).pipe(
        concatMap((cp) => {
          if (cp && cp.Success === true) {
            return this.sharedService.addCredential(data, this.clientId);
          } else {
            this.submitted = false;
            this.loader.hide();
            return throwError(cp);
          }
        })
      ).subscribe(response => {
        this.submitted = false;
        if (response && response.Save === 'Success') {
          this.credentialTypeVisible = true;
          this.credentialValue.LocalCredentials.push({
            Description: this.credentialsAdd.Description,
            Password: this.credentialsAdd.Password,
            Type: this.credentialsAdd.Type,
            Url: this.credentialsAdd.Url,
            Username: this.credentialsAdd.Username,
            PasswordLocalID: response.NewID,
            credentialID: response.NewID,
            Notes: this.credentialsAdd.Notes,
            credentialType: 'LocalPassword',
            is_2fa_qr_code_available: (data["TwoFACodeText"] || this.uploadedQRCodeFiles.length > 0)? true : false,
            is_2fa_qr_recovery_codes_available:data["TwoFARecoveryCodes"]? true : false
          });
         
          this.passwordLocalID = response.NewID;
          this.credentialValue['NewCredentialTypeAdd'] = { label: this.credentialsAdd.Type, value: response.NewID };
          if (this.credentialValue['LocalCredentials'].length > 10) {
            this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
              return [item.Type];
            });
          }

          if (this.uploadedQRCodeFiles.length > 0) {
            this.uploadQRCode(response.NewID, response.Message)
          } else {
            this.close(true);
            this.newType = false;
            this.toastr.success(this.translate.instant('langCredentialsSavedSuccess'));
          }

          
          this.newType = false;
          this.credentialTypeVisible = true;
          this.toastr.success(this.translate.instant('langCredentialsSavedSuccess'));

          this.close(true);
        } else {
          this.credentialTypeVisible = true;
          this.toastr.error(this.translate.instant('langAddingCredentialsError'));
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        if (!error.Success && error.Message) {
          this.toastr.error(error.Message + ' ' + this.translate.instant('langCustomizePasswordSetting'));
          return;
        } else {
          this.toastr.error(this.translate.instant('langAddingCredentialsError'));
        }
        
        throw error;
      });

    }
  }

  applyGeneratePassword(password) {
    this.credentialsAdd.Password = password;
  }

  copyGeneratedPasswordToClipboard(value: string) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langCopyToClipBoard'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileCopied'));
  }

  updateQrCodeStep(step: 'prompt' | 'image' | 'secret') {
    setTimeout(() => {
      const chooseButton = document.querySelector('.object-file-upload .ui-fileupload-buttonbar .ui-fileupload-choose').firstChild as HTMLInputElement;
      chooseButton.click();
    })
    this.qrCodeStep = step;
  }


  addQRCodeForAdditionalCred(event, form) {
    this.uploadQRCodeResponse = "";
    this.uploadedQRCodeFiles = [];
    const fileList = event.files;
    this.form = form;
    for (let i = 0; i < fileList.length; i++) {
      this.uploadedQRCodeFiles.push(fileList[i]);
    }
  }

  uploadQRCode(passwordLocalId, message) {
    this.uploadQRCodeResponse = "";
    this.loader.show();

    for (let i = 0; i < this.uploadedQRCodeFiles.length; i++) {
      this.formData = new FormData();
      this.formData.append('file', this.uploadedQRCodeFiles[i], this.uploadedQRCodeFiles[i].name);
    }
    this.sharedService.uploadQRCode(this.formData, passwordLocalId).subscribe(response => {
      if (response) {
        if (response.Status === true) {
          this.uploadedQRCodeFiles = [];
          this._emitter.emit();
          this.is_2fa_qr_code_available = true;
          if (message)
            this.toastr.success(message);
          if (this.credentialValue.LocalCredentials) {
            var index = this.credentialValue.LocalCredentials.findIndex((obj) => obj.PasswordLocalID == passwordLocalId);
            if (index != -1) {
              this.credentialValue.LocalCredentials[index].is_2fa_qr_code_available = true;
            }
          }
          this.close(true);
          this.newType = false;
          this.toastr.success(this.translate.instant('langCredentialsSavedSuccess'));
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

  onOtpCodeChange() {
    const isOtpCodeValid = /^\s*$/.test(this.otpCode);
    if (!isOtpCodeValid) {
      this.otpCodeLengthError = false;
    }
    else {
      this.otpCodeLengthError = true;
    }
  }

  checkUsernameValid() {
    const isUsernameValid = /^[^\s].*[^\s]$/.test(this.credentialsAdd.Username);
    if (!isUsernameValid && this.credentialsAdd.Username.length > 0) 
      this.spaceNotAllow = true;
    else
      this.spaceNotAllow = false;
  }
}

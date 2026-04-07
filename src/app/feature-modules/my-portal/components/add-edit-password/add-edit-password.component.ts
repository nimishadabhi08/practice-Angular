import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { LoaderService } from '../../../../components/loader/loader.service';
import { PrimeOption } from '../../../../shared/models/prime-option.model';
import { PasswordItem, PasswordType } from '../../models/my-password-list/my-password-list.model';
import { MyPasswordListService } from '../../services/my-password-list.service';
import base32Encode from 'base32-encode';

@Component({
  selector: 'add-edit-password',
  templateUrl: './add-edit-password.component.html',
  styleUrls: ['./add-edit-password.component.scss']
})
export class AddEditPasswordComponent implements OnInit {

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  @ViewChild('addEditPasswordModal', { static: true }) public addEditPasswordModal: ModalDirective;
  @ViewChild('otpCodeInput', { static: true }) otpCodeInput: UntypedFormControl;
  @Output() refreshList: EventEmitter<any> = new EventEmitter<any>();
  public isEdit: boolean = false;
  public passwordItem: PasswordItem;
  public passwordGroup: UntypedFormGroup;
  public isAddCredentialType: boolean = false;
  public credentialTypeOptions: PrimeOption[];
  qrCodeStep: 'prompt' | 'image' | 'secret';
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  uploadQRCodeResponse: string = "";
  form: any;
  uploadedQRCodeFiles: any[] = [];
  formData: FormData;
  is_2fa_qr_code_available: boolean = false;
  otpCode = '';
  otpCodeLengthError: boolean = false;
  secretEncodeType: string = "base32";
  QRUpload = false;
  isTwoFARecoveryCodes: boolean = false;
  twoFARecoveryCodes: any;
  constructor(
    private translate: TranslateService,
    private _fb: UntypedFormBuilder,
    private _myPasswordListService: MyPasswordListService,
    private loader: LoaderService,
    private toastr: ToastrService,
  ) {
    this.passwordGroup = this._fb.group({
      credentialType: [''],
      newCredentialType: [''],
      description: [''],
      url: [''],
      username: [''],
      password: [''],
      notes: ['']
    });
  }

  ngOnInit() {
  }

  private reset() {
    this.passwordItem = null;
    this.credentialTypeOptions = [];
    this.isAddCredentialType = false;

    this.passwordGroup.patchValue({
      credentialType: '',
      description: '',
      url: '',
      username: '',
      password: '',
      notes: ''
    });

    this.secretEncodeType = "base32";
    this.otpCode = "";
    this.qrCodeStep = 'prompt';
    this.uploadedQRCodeFiles = [];
    this.is_2fa_qr_code_available = false;
    this.QRUpload = false;
    this.twoFARecoveryCodes = '';
  }

  public show(passwordTypes: PasswordType[], record?: PasswordItem) {
    this.reset();
    
    this.isEdit = record ? true : false;
    this.passwordItem = record;
    if (passwordTypes) {
      passwordTypes.forEach(item => {
        this.credentialTypeOptions.push({
          label: item.label,
          value: item.value
        });
      });
    }

    this.passwordGroup.patchValue({
      credentialType: this.credentialTypeOptions[0].value
    });
    this.isTwoFARecoveryCodes = (record && record.is_2fa_qr_recovery_codes_available)?true:false;
    if (record) {
      this.is_2fa_qr_code_available = record.is_2fa_qr_code_available;
      this.passwordGroup.patchValue({
        credentialType: record.Type,
        description: record.Description,
        url: record.URL,
        username: record.UserName,
        password: record.Password,
        notes: record.Notes
      });
    }
    if ($('#tab-2FAQRCode').hasClass('active')) {
      $('.nav-tabs a[href="#tab-2FAQRCode"]').removeClass('active');
      document.getElementById('tab-2FAQRCode').className = 'tab-pane';
      $('.nav-tabs a[href="#tab-General"]').addClass('active');
      document.getElementById('tab-General').className = 'tab-pane show active';
    }
    
    this.addEditPasswordModal.show();
  }

  public close() {
    this.uploadedQRCodeFiles = [];
    this.otpCode = "";
    this.qrCodeStep = "image";
    this.addEditPasswordModal.hide();
  }

  public saveAndClose() {
    //this.submit.emit(this.passwordGroup);

    if (!this.passwordGroup.value.username || !this.passwordGroup.value.password) {
      this.toastr.error('Please, specify values in either of the username and password fields.');
      return;
    }

    if (this.otpCode.length === 0 && this.qrCodeStep === 'secret') {
      this.toastr.error(this.translate.instant('langOneTimePasswordCodeError'), null);
      this.otpCodeLengthError = true;
      return;
    }

    let data = {};

    if (this.isEdit) {
      data = {
        Data: {
          PasswordLocalID: this.passwordItem.PasswordLocalID,
          User: this.passwordGroup.value.username,
          Pass: this.passwordGroup.value.password,
          Descr: this.passwordGroup.value.description,
          Url: this.passwordGroup.value.url,
          Notes: this.passwordGroup.value.notes,
          CredentialType: this.isAddCredentialType
            ? this.passwordGroup.value.newCredentialType
            : this.passwordGroup.value.credentialType,

          TwoFACodeText: "",
          TwoFARecoveryCodes: ""
        }
      };
      if (this.twoFARecoveryCodes) {
        data['Data']["TwoFARecoveryCodes"] = this.twoFARecoveryCodes;
      }
      // Add 2FACodeText on the body when provided
      if (this.qrCodeStep === 'secret' && this.otpCode.length > 0) {
        if (this.secretEncodeType == "text") {
          var enc = new TextEncoder();
          data["Data"]["TwoFACodeText"] = base32Encode(enc.encode(this.otpCode), 'RFC4648', { padding: false });
        }
        else
          data["Data"]["TwoFACodeText"] = this.otpCode
      }

      this.loader.show();
      this._myPasswordListService.editMyPassword(data).pipe(
        takeUntil(this._ngUnsubscribe),
        finalize(() => this.loader.hide())
      ).subscribe(response => {
        if (response.Success === true || response.Save === true || response.Save === 'Success') {
          var self = this;
          if (this.uploadedQRCodeFiles.length > 0) {
            this.uploadQRCode(this.passwordItem.PasswordLocalID, response.Message, function () {
              self.refreshList.emit();
              self.close();
            });
          }
          else {
            this.toastr.success(response.Message);
            this.refreshList.emit();
            this.close();
          }
        } else {
          this.toastr.error(response.Message);
        }
      }, error => {
        this.toastr.error('Error while updating password');
        throw error;
      });

    } else {
      data = {
        Data: {
          User: this.passwordGroup.value.username,
          Pass: this.passwordGroup.value.password,
          Descr: this.passwordGroup.value.description,
          Url: this.passwordGroup.value.url,
          Notes: this.passwordGroup.value.notes,
          CredentialType: this.isAddCredentialType
            ? this.passwordGroup.value.newCredentialType
            : this.passwordGroup.value.credentialType,
          TwoFACodeText: "",
          TwoFARecoveryCodes: ""
        }
      };

      // Add 2FACodeText on the body when provided
      if (this.qrCodeStep === 'secret' && this.otpCode.length > 0) {
        if (this.secretEncodeType == "text") {
          var enc = new TextEncoder();
          data["Data"]["TwoFACodeText"] = base32Encode(enc.encode(this.otpCode), 'RFC4648', { padding: false });
        }
        else
          data["Data"]["TwoFACodeText"] = this.otpCode
      }
      if (this.twoFARecoveryCodes) {
        data['Data']["TwoFARecoveryCodes"] = this.twoFARecoveryCodes;
      }
      this.loader.show();
      this._myPasswordListService.addMyPassword(data).pipe(
        takeUntil(this._ngUnsubscribe),
        finalize(() => this.loader.hide())
      ).subscribe(response => {
        if (response.Success === true || response.Save === true || response.Save === 'Success') {
          var self = this;
          if (this.uploadedQRCodeFiles.length > 0) {
            this.uploadQRCode(response.Id, response.Message, function () {
              self.refreshList.emit();
              self.close();
            });
          }
          else {
            this.toastr.success(response.Message);
            this.refreshList.emit();
            this.close();
          }
        } else {
          this.toastr.error(response.Message);
        }
      }, error => {
        this.toastr.error('Error while updating password');
        throw error;
      });
    }
  }

  applyGeneratePassword(password) {
    this.passwordGroup.patchValue({
      password: password
    });
  }

  public async removeQRCode() {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to remove 2FA QR Code?';
    this.confirmationMessageHeader = 'Remove 2FA QR Code?';
    this.confirmationId = '';
    this.confirmationType = 'Remove2FAQACode';
  }


  addQRCode(event, form) {
    this.uploadQRCodeResponse = "";
    const fileList = event.files;
    this.form = form;
    for (let i = 0; i < fileList.length; i++) {
      this.uploadedQRCodeFiles.push(fileList[i]);
    }

    if (this.isEdit) {
      setTimeout(() => {
        this.uploadQRCode(this.passwordItem.PasswordLocalID, null, function () {
          
        });
      }, 1000);
    }
    this.QRUpload = true;
  }

  updateQrCodeStep(step: 'prompt' | 'image' | 'secret') {
    if (step == "image") {
      setTimeout(() => {
        const chooseButton = document.querySelector('.object-file-upload .ui-fileupload-buttonbar .ui-fileupload-choose').firstChild as HTMLInputElement;
        chooseButton.click();
      })
    }
    this.QRUpload = false;
    this.qrCodeStep = step;
  }

  uploadQRCode(passwordLocalId, message,callBack) {
    this.uploadQRCodeResponse = "";
    this.loader.show();

    for (let i = 0; i < this.uploadedQRCodeFiles.length; i++) {
      this.formData = new FormData();
      this.formData.append('file', this.uploadedQRCodeFiles[i], this.uploadedQRCodeFiles[i].name);
    }

    this._myPasswordListService.uploadQRCode(this.formData, passwordLocalId).subscribe(response => {
      if (response) {
        if (response.Status === true) {
          this.uploadedQRCodeFiles = [];
          this.is_2fa_qr_code_available = true;
          if (message)
            this.toastr.success(message);

          if (callBack)
            callBack();
        } else if (response.Status === false) {
          this.toastr.error(response.Message, '', {
            enableHtml: true
          });
          
        } else {
          this.toastr.error('Upload Failed!');
          console.log('response: ', response);
        }
      } else
        this.toastr.error('Upload Failed!');
      this.loader.hide();
    }, error => {
      this.toastr.error('Upload Failed!');
      this.loader.hide();
    });
  }

  onOtpCodeChange() {
    if (this.otpCode && this.otpCode.length > 0) {
      this.otpCodeLengthError = false;
    }
    else {
      this.otpCodeLengthError = true;
    }
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Remove2FAQACode': this.confirmRemove2FAQACode(); break;
    }
  }

  private confirmRemove2FAQACode() {
    this.loader.show();
    this._myPasswordListService.DeleteQRCode(this.passwordItem.PasswordLocalID).subscribe(response => {
      if (response && (response.Status === 'true' || response.Status == true)) {
        this.loader.hide();
        this.toastr.success(this.translate.instant('langQRCodeRemoveSuccess'));
        this.closeConfirmation();
        this.is_2fa_qr_code_available = false;
        this.QRUpload = false;
        this.refreshList.emit();
      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDeleteQR'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeleteQR'));
      throw error;
    });
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  twoFARecoveryCodesView() {
    this._myPasswordListService.getMyPasswordTwoFARecoveryCodes(this.passwordItem.PasswordLocalID).subscribe(response => {
      if (response && response.Success) {
        this.twoFARecoveryCodes = response.Message;
        this.isTwoFARecoveryCodes = true;
      }
    });
  }

  twoFARecoveryCodesRemove() {
    this._myPasswordListService.deletetAdditionalCredentialTwoFARecoveryCodes(this.passwordItem.PasswordLocalID).subscribe(response => {
      if (response && response.Status) {
        this.twoFARecoveryCodes = '';
        this.passwordItem.is_2fa_qr_recovery_codes_available = false;
        this.toastr.success(this.translate.instant('lang2faRecoveryCodesDeletedSucces'));
        this.isTwoFARecoveryCodes = (this.passwordItem && this.passwordItem.is_2fa_qr_recovery_codes_available) ? true : false;
      }
    });
  }
}

import { Component, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { Utilities } from '../../../services/utilities';
import { LoaderService } from '../../../components/loader/loader.service';
import { SharedService } from '../../../shared/shared.service';
import { PasswordsService } from '../passwords.service';

@Component({
    selector: 'add-edit-password',
    templateUrl: './add-edit-password.component.html',
})

export class AddPasswordComponent {
    @ViewChild('addEditPasswordModal', { static: true }) public addEditPasswordModal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    @Output() copy2FACode: EventEmitter<any> = new EventEmitter<any>();

    router: Router;
    isEdit: boolean;
    userInfo: any = {
        userName: '',
        password: '',
        credentialID: '',
        type: ''
    };
    constructor(
        router: Router,
        private sharedService: SharedService,
        private toastr: ToastrService,
        private passwordService: PasswordsService,
        private translate: TranslateService,
        private loader: LoaderService,
        private utilities: Utilities,
    ) {
        this.router = router;
    }

    show(userInfo, val) {
        this.userInfo = userInfo;
        this.isEdit = val;
        this.addEditPasswordModal.show();
    }

    close() {
        this.addEditPasswordModal.hide();
    }

    save(userInfo) {
        const credentialInfo = {
            Username: userInfo.userName,
            Password: userInfo.password
        };
        this.sharedService.checkPassword(credentialInfo.Password).subscribe(response => {
            // tslint:disable-next-line: no-shadowed-variable
            this.passwordService.updateCredentials(credentialInfo, this.userInfo.credentialID, this.userInfo.type).subscribe(response => {
                if (response.Save == 'Success') {
                    this.toastr.success(this.translate.instant('langCredentialsUpdateSuccess'), null, { positionClass: 'toast-top-left' });
                } else
                    this.toastr.error(this.translate.instant('langCredentialsUpdateFailed'), null, { positionClass: 'toast-top-left' });
                this.close();
            }, error => {
                console.log('error', error);
                this.toastr.error(error, null, { positionClass: 'toast-top-left' });
            });
        }, error => {
            console.log('error', error);
            if (error.error) {
                if (error.error.text)
                    this.toastr.error(error.error.text, null, { positionClass: 'toast-top-left' });
            }
        });
    }

  copy2faCode() {
    if (this.userInfo.record.credentialType.includes('LocalPassword -') && this.userInfo.record.is_2fa_qr_code_available == true) {
      this.generateOTP(this.userInfo.record.credentialID)
    } else {
      this.loader.show();
      this.passwordService.getOTP(this.userInfo.itemId, this.userInfo.itemType)
        .subscribe(response => {
          this.loader.hide();
          if (response) {
            if (response.Success) {
              try {
                var message = response.Message;
                if (message.Error || message.ERROR)
                  this.toastr.error(message.Error || message.ERROR);
                else {
                  this.utilities.copyToClipboard(message.OTP);
                  this.toastr.success(this.translate.instant('langCopy2faCodeSuccess'));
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
            console.error(err);
            this.toastr.error(this.translate.instant('langCopy2faCodeError'));
          }
        );
    }
  }
  generateOTP(credentialID) {
    this.loader.show();
    this.sharedService.getAdditionalCredentialOTP(credentialID)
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
  
}

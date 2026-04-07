import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { HaveIBeenPwnedService } from './service/haveibeenpwned.service';
import {
  HaveIBeenPwnedModel
} from './models/response/haveibeenpwned-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { ModalProgressComponent } from '../../../../../shared/components/modal-progress/modal-progress.component';
import { finalize } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AppConfig } from '../../../../../app.config';
import { IframeModalomponent } from '../../../../../shared/iframe-modal/iframe-modal.component';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';

export function validIdValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const valid = control && control.value && control.value.length > 0 && control.value !== '0' && parseInt(control.value) > 0;
    return !valid
      ? {
        invalidId: {
          value: control.value
        }
      }
      : null;
  };
}

@Component({
  selector: 'app-integration-haveibeenpwned',
  templateUrl: './haveibeenpwned.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class HaveIBeenPwnedComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  @ViewChild(ModalProgressComponent) modalProgress: ModalProgressComponent;

  tenancyName: any = "";
  initBrowse: any = true;
  loading: boolean;
  haveibeenpwnedModel: HaveIBeenPwnedModel;
  haveIBeenPwnedForm: UntypedFormGroup;

  maxObjects: number;
  currentCount: number;
  pwnedRequestErrors = [];
  currentScanItemTitle: string = '';
  pwnedCancelText: string = '';
  pwnedTitle: string = '';

  pwnedScanIndexResponse: string = '';

  get notificationEmail(): AbstractControl { return this.haveIBeenPwnedForm.get('notificationEmail'); }
  get apiKey(): AbstractControl { return this.haveIBeenPwnedForm.get('apiKey'); }

  public configurationFilled: boolean = false;
  baseURL: any;
  current_user: any;
  constructor(
    private service: HaveIBeenPwnedService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private translate: TranslateService,
    private loader: LoaderService,
    private sharedService: SharedService,
    private modals: ModalsService,
    private router: Router,
    private appConfig: AppConfig,
    private storageManager: LocalStoreManager,
  ) {
    this.baseURL = this.appConfig.config.rootURL;
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    this.haveIBeenPwnedForm = this.fb.group({
      allowNightScans: [''],
      apiKey: ['', Validators.required],
      notificationEmail : ['', Validators.required],
    });

    this.getSetting()
  }

  public async getSetting() {
    try {
      this.loader.show();
      const response = await this.service.getSetting().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      this.haveibeenpwnedModel = response;

      this.haveIBeenPwnedForm.patchValue({
        allowNightScans: this.haveibeenpwnedModel.AllowNightScans.Value,
        notificationEmail: this.haveibeenpwnedModel.NotificationEmail.Text,
        apiKey: this.haveibeenpwnedModel.APIKey.Text
      });

      if (this.haveibeenpwnedModel.APIKey.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorHaveIBeenPwnedSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit() {
    try {
      this.loader.show();

      const data = {
        Data: {
          NotificationEmail: this.haveIBeenPwnedForm.value.notificationEmail,
          AllowNightScans: this.haveIBeenPwnedForm.value.allowNightScans,
          APIKey : this.haveIBeenPwnedForm.value.apiKey
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.configurationFilled = true;
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorHaveIBeenPwnedSavingSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorHaveIBeenPwnedSavingSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async testSetting() {
    try {
      this.loader.show();
      const data = {
        Data: {
          APIKey: this.haveIBeenPwnedForm.value.apiKey
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message, "", {
            timeOut: 4000,
          });
        } else if (response.Status === false) {
          const html = Helpers.getMessageFromIntegrationTestingResponse(response);
          this.modals.enqueue({
            icon: 'error',
            title: "Error",
            html
          }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
        } else {
          this.toastr.error(this.translate.instant('langTestDattoAEMError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestDattoAEMError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  async scanCredentials() {
    this.pwnedScanIndexResponse = "";
    this.maxObjects = 0;
    this.currentCount = 0;
    this.pwnedTitle = this.translate.instant('langScanCredentialsForPwned');
    this.modalProgress.show();
    this.service.executeCredentialPwnedScans()
      .pipe(
        finalize(() => {
          this.modalProgress.close(false);

          if (this.pwnedRequestErrors.length == 0) {
            this.pwnedScanIndexResponse = "<span class='text-success'>" + this.maxObjects + " credential(s) scan successfully.</span>";
          }
          else {
            var successCount = this.maxObjects - this.pwnedScanIndexResponse.length;
            var errorMessage = successCount == 0 ? this.pwnedScanIndexResponse.length + " credential(s) occurs error while scan" : successCount + " credential(s) has been successfully scaned.<br>" + this.pwnedScanIndexResponse.length + "credential(s) occurs error while scaning";
            this.pwnedScanIndexResponse = "<span class='text-warning'>" + errorMessage + "</span>";
          }
        }),
      )
      .subscribe(response => {
        this.maxObjects = response.maxObjects;
        this.currentCount = response.count;
        this.currentScanItemTitle = response.title;

        if (response.currentItem.Success == false || response.currentItem.hasOwnProperty('Error')) {
          this.pwnedRequestErrors.push(
            {
              'Title': response.title,
              'Message': response.currentItem.Message || response.currentItem.Error
            });
        }
      });
  }

  async scanContacts() {
    this.pwnedScanIndexResponse = "";
    this.maxObjects = 0;
    this.currentCount = 0;
    this.pwnedTitle = this.translate.instant('langScanContactPhonesForPwned');
    this.modalProgress.show();
    this.service.executeContactsPwnedScans()
      .pipe(
        finalize(() => {
          this.modalProgress.close(false);

          if (this.pwnedRequestErrors.length == 0) {
            this.pwnedScanIndexResponse = "<span class='text-success'>" + this.maxObjects + " credential(s) scan successfully.</span>";
          }
          else {
            var successCount = this.maxObjects - this.pwnedScanIndexResponse.length;
            var errorMessage = successCount == 0 ? this.pwnedScanIndexResponse.length + " credential(s) occurs error while scan" : successCount + " credential(s) has been successfully scaned.<br>" + this.pwnedScanIndexResponse.length + "credential(s) occurs error while scaning";
            this.pwnedScanIndexResponse = "<span class='text-warning'>" + errorMessage + "</span>";
          }
        }),
      )
      .subscribe(response => {
        this.maxObjects = response.maxObjects;
        this.currentCount = response.count;
        this.currentScanItemTitle = response.title;

        if (response.currentItem.Success == false || response.currentItem.hasOwnProperty('Error')) {
          this.pwnedRequestErrors.push(
            {
              'Title': response.title,
              'Message': response.currentItem.Message || response.currentItem.Error
            });
        }
      });
  }

  async scanAddresses() {
    this.pwnedScanIndexResponse = "";
    this.maxObjects = 0;
    this.currentCount = 0;
    this.modalProgress.show();
    this.pwnedTitle = this.translate.instant('langScanAddressPhonesForPwned');
    this.service.executeAddressePwnedScans()
      .pipe(
        finalize(() => {
          this.modalProgress.close(false);

          if (this.pwnedRequestErrors.length == 0) {
            this.pwnedScanIndexResponse = "<span class='text-success'>" + this.maxObjects + " credential(s) scan successfully.</span>";
          }
          else {
            var successCount = this.maxObjects - this.pwnedScanIndexResponse.length;
            var errorMessage = successCount == 0 ? this.pwnedScanIndexResponse.length + " credential(s) occurs error while scan" : successCount + " credential(s) has been successfully scaned.<br>" + this.pwnedScanIndexResponse.length + "credential(s) occurs error while scaning";
            this.pwnedScanIndexResponse = "<span class='text-warning'>" + errorMessage + "</span>";
          }
        }),
      )
      .subscribe(response => {
        this.maxObjects = response.maxObjects;
        this.currentCount = response.count;
        this.currentScanItemTitle = response.title;

        if (response.currentItem.Success == false || response.currentItem.hasOwnProperty('Error')) {
          this.pwnedRequestErrors.push(
            {
              'Title': response.title,
              'Message': response.currentItem.Message || response.currentItem.Error
            });
        }
      });
  }

  cancelScan() {
    // Calling the subject to emit will stop the execution of password migration
    this.service.stopPwnedScanProcess.next();
    this.pwnedScanIndexResponse = "";
  }

  showLog() {
    this.router.navigate(['app/admin-settings/security/logs/pwned-logs']);
  }

  public async resetPwned(type) {
    try {
      this.loader.show();

      const response = await this.service.resetPwned(type).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorHaveIBeenPwnedResetStatus"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorHaveIBeenPwnedSavingSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  showSyncLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=pwned');
  }
}

import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { YubiKeyService } from './service/yubikey.service';
import {
  YubiKeyModel,
  YubiKeyAccount
} from './models/response/yubikey-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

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
  selector: 'app-integration-yubikey',
  templateUrl: './yubikey.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class YubiKeyComponent implements OnInit {

  @ViewChild('authSettingModal', { static: true }) public authSettingModal: ModalDirective;

  tenancyName: any = "";
  initBrowse: any = true;
  loading: boolean;
  yubiKeyModel: YubiKeyModel;
  selectedAccount: YubiKeyAccount;
  yubikeyAccountForm: UntypedFormGroup;
  

  get accountName(): AbstractControl { return this.yubikeyAccountForm.get('accountName'); }
  get clientID(): AbstractControl { return this.yubikeyAccountForm.get('clientID'); }
  get apiKey(): AbstractControl { return this.yubikeyAccountForm.get('apiKey'); }

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;


  constructor(
    private service: YubiKeyService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private storageManager: LocalStoreManager,
    private translate: TranslateService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
  }

  ngOnInit() {
    this.yubikeyAccountForm = this.fb.group({
      accountName: ['', Validators.required],
      clientID: ['', Validators.required],
      apiKey: ['', Validators.required]
    });

    this.getSetting()
  }

  public async getSetting() {
    try {
      this.loader.show();
      const response = await this.service.getSetting().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      this.yubiKeyModel = response;
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorYubiKeySetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit() {
    try {
      this.loader.show();

      var yubikeyAuthSettingID = "0";

      if (this.selectedAccount)
        yubikeyAuthSettingID = this.selectedAccount.YubiKeyAuthSettingID;

      const data = {
        Data: {
          YubiKeyAuthSettingID: yubikeyAuthSettingID,
          Name: this.yubikeyAccountForm.value.accountName,
          ClientID: this.yubikeyAccountForm.value.clientID,
          ApiKey: this.yubikeyAccountForm.value.apiKey
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.close();
          this.getSetting();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorYubiKeySavingSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorYubiKeySavingSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public deleteAuthSetting(tableTitle: string, record: any) {
    this.isConfirmation = true;
    this.confirmationMessage = this.translate.instant("langConfirmDeleteYubiKeyAccount") + " " + record.Name + "?";
    this.confirmationMessageHeader = this.translate.instant("langDeleteYubiKeyAccount");
    this.confirmationId = record.YubiKeyAuthSettingID.toString();
    this.confirmationType = 'DeleteAccount';
    this.objectID = record.YubiKeyAuthSettingID;
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeleteAccount': this.delAuthSetting(id);
        break;
    }
  }

  private delAuthSetting(id: string) {
    const notifyId = Number(id);

    const data = {
      Data: {
        YubiKeyAuthSettingID: id
      }
    };

    this.service.delAuthSetting(data).subscribe(response => {
      if (response.Status === true) {

        this.getSetting();

        this.toastr.success(response.Message);
        this.closeConfirmation();
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      }
    }, error => {
      this.toastr.error(this.translate.instant("langErrorYubiKeyDelAuthSetting"));
      throw error;
    });
  }

  public async getAuthSettingDetails(record) {
    try {

      this.selectedAccount = record;

      this.yubikeyAccountForm.reset({});

      this.yubikeyAccountForm.patchValue({
        accountName: record.Name,
        clientID: record.ClientID,
        apiKey: record.APIKey
      });

      this.authSettingModal.show();
      

    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorYubiKeySetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  addNew() {
    this.selectedAccount = null;
    this.yubikeyAccountForm.reset({});
    this.authSettingModal.show();
  }

  public close() {
    this.authSettingModal.hide();
  }

}

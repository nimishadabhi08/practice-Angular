import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { DuoService } from './service/duo.service';
import {
  DuoAccount,
  DuoModel
} from './models/response/duo-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { TranslateService } from '@ngx-translate/core';
import { DriveExplorerComponent } from '../../../../../shared/drive-explorer/drive-explorer.component';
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
  selector: 'app-integration-duo',
  templateUrl: './duo.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DuoComponent implements OnInit {

  @ViewChild('authSettingModal', { static: true }) public authSettingModal: ModalDirective;

  tenancyName: any = "";
  initBrowse: any = true;
  loading: boolean;
  duoModel: DuoModel;
  selectedAccount: DuoAccount;
  duoAccountForm: UntypedFormGroup;
  

  get accountName(): AbstractControl { return this.duoAccountForm.get('accountName'); }
  get ikey(): AbstractControl { return this.duoAccountForm.get('ikey'); }
  get skey(): AbstractControl { return this.duoAccountForm.get('skey'); }
  get akey(): AbstractControl { return this.duoAccountForm.get('akey'); }
  get host(): AbstractControl { return this.duoAccountForm.get('host'); }

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;


  constructor(
    private service: DuoService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private storageManager: LocalStoreManager,
    private translate: TranslateService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
  }

  ngOnInit() {
    this.duoAccountForm = this.fb.group({
      accountName: ['', Validators.required],
      ikey: ['', Validators.required],
      skey: ['', Validators.required],
      akey: ['', Validators.required],
      host: ['', Validators.required]
    });

    this.getSetting()
  }

  public async getSetting() {
    try {
      this.loader.show();
      const response = await this.service.getSetting().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      this.duoModel = response;
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorDuoSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit() {
    try {
      this.loader.show();

      var duoAuthSettingID = "0";

      if (this.selectedAccount)
        duoAuthSettingID = this.selectedAccount.DuoAuthSettingID;

      const data = {
        Data: {
          DuoAuthSettingID: duoAuthSettingID,
          Name: this.duoAccountForm.value.accountName,
          skey: this.duoAccountForm.value.skey,
          akey: this.duoAccountForm.value.akey,
          ikey: this.duoAccountForm.value.ikey,
          host: this.duoAccountForm.value.host,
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
          this.toastr.error(this.translate.instant("langErrorDuoSavingSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorDuoSavingSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public deleteAuthSetting(tableTitle: string, record: any) {
    this.isConfirmation = true;
    this.confirmationMessage = this.translate.instant("langConfirmDeleteDuoAccount") + " " + record.Name + "?";
    this.confirmationMessageHeader = this.translate.instant("langDeleteDuoAccount");
    this.confirmationId = record.DuoAuthSettingID.toString();
    this.confirmationType = 'DeleteAccount';
    this.objectID = record.DuoAuthSettingID;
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
        DuoAuthSettingID: id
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
      this.toastr.error(this.translate.instant("langErrorDuoDelAuthSetting"));
      throw error;
    });
  }

  public async getAuthSettingDetails(record) {
    try {

      this.selectedAccount = record;

      this.duoAccountForm.reset({});

      this.duoAccountForm.patchValue({
        accountName: record.Name,
        ikey: record.ikey,
        skey: record.skey,
        akey: record.akey,
        host: record.host
      });

      this.authSettingModal.show();
      

    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365AuthSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  addNew() {
    this.selectedAccount = null;
    this.duoAccountForm.reset({});
    this.authSettingModal.show();
  }

  public close() {
    this.authSettingModal.hide();
  }

}

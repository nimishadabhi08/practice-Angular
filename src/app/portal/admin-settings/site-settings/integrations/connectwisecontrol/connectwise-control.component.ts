import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl, Validators, UntypedFormControl } from '@angular/forms';
import { ConnectWiseControlService } from './service/connectwise_control.service';
import { ConnectWiseControlModel, ConnectwiseControlKey } from './models/response/connectwise-control-model';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';
import { Utilities } from '../../../../../services/utilities';
import * as CryptoJS from 'crypto-js';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { UserModel } from '../../../security/users/models/user.model';
import { KEYS } from '../../../../../services/keys';

@Component({
  selector: 'app-continuum',
  templateUrl: './connectwise-control.component.html'
})
export class ConnectwiseControlComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public configurationFilled: boolean = false;
  public connectwiseControlModel: ConnectWiseControlModel;
  public configurationGroup: UntypedFormGroup;
  get enableConnectwiseControl(): AbstractControl { return this.enableConnectwiseControl.get('enableConnectwiseControl'); }
  get enableConnectwiseControlForAllUsers(): AbstractControl { return this.enableConnectwiseControl.get('enableConnectwiseControlForAllUsers'); }
  dhcpOptions: any[];

  public controlKeys: ConnectwiseControlKey[];
  public controlKeyMessage: string;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;
  submitted: boolean = false;

  public controlKeyGroup: UntypedFormGroup;
  get name(): AbstractControl { return this.controlKeyGroup.get('name'); }

  public _currentUser: any;

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;

  constructor(
    private _fb: UntypedFormBuilder,
    private _connectwiseControlService: ConnectWiseControlService,
    private _toastr: ToastrService,
    private modals: ModalsService,
    private _storageManager: LocalStoreManager,
    private loader: LoaderService,
    private _utilities: Utilities,
    private sharedService: SharedService,
    public translate: TranslateService
  ) {

    this._currentUser = this._storageManager.getDataObject<UserModel>(KEYS.CURRENT_USER);

    this.configurationGroup = this._fb.group({
      enableConnectwiseControl: [false],
      enableConnectwiseControlForAllUsers: [false],
    });

    this.controlKeyGroup = this._fb.group({
      name: new UntypedFormControl('', [Validators.required]),
    });

    this.getSettings();
  }

  ngOnInit() {

  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  public getSettings() {
    this.loader.show();
    this._connectwiseControlService.getSetting().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.sharedService.setAdminSettingsTitle(response, "");
        this.connectwiseControlModel = response;
        console.log(this.connectwiseControlModel);
        this.controlKeys = response.ConnectWiseControlKeys;
        this.configurationGroup.patchValue({
          enableConnectwiseControl: this.connectwiseControlModel.CWControlEnable.Value,
          enableConnectwiseControlForAllUsers: this.connectwiseControlModel.CWControlEnableForAllUsers.Value
        });
      } else {
        this._toastr.error('Error while getting Connectwise Control Settings');
      }
    }, error => {
      this._toastr.error('Error while getting Connectwise Control Settings');
      throw error;
    });
  }

  generateControlKey() {
    this.submitted = true;
    if (!this.controlKeyGroup.valid) {
      return;
    }
    this.loader.show();
    const name = this.controlKeyGroup.value.name;
    this.controlKeyMessage = "";
    this._connectwiseControlService.generateControlKey(name).subscribe(async response => {
      this.loader.hide();
      if (response) {
        if (response.Status === false) {
          this._toastr.error(response.Message);
        }
        else {
          this.controlKeys = response.ChromeExtenstionKeys;
          this.controlKeyMessage = CryptoJS.AES.encrypt(response.Key, "CHr0m3ExtenS10n").toString();
          const result = await Swal.fire({
            icon: 'success',
            title: this.translate.instant('langKeyGenerated'),
            text: this.translate.instant('langKeyGeneratedDescription'),
            showCancelButton: false,
            showConfirmButton: true,
            backdrop: false,
            confirmButtonText: this.translate.instant('langCopy'),
          });
          if (result.isConfirmed) {
            this._utilities.copyToClipboard(this.controlKeyMessage);
            this._toastr.success(this.translate.instant('langKeyCopiedToClipboard'));
          }
        }
      }
      else {
        this._toastr.error('Error while generating control key.');
      }
    }, error => {
      this.loader.hide();
      this._toastr.error('Error while generating control key.');
      throw error;
    });
  }

  copyControlKey(item) {
    this._connectwiseControlService.copyControlKey(item.ID).subscribe(response => {
      if (response.Status === true) {
        if (this._utilities.copyToClipboard(CryptoJS.AES.encrypt(response.Key, "7X01yHWRfM").toString()))
          this._toastr.success('Key copied');
        else
          this._toastr.error('Error while copying key');
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while c opying key');
      throw error;
    });
  }

  logOutControlKey(item) {

    this._connectwiseControlService.logoutControlKey(item.ID, this._currentUser.CompanyName).subscribe(response => {
      if (response.Status === true) {
        this._toastr.success("Deactivated Successfully.");
        this.getChromeExtensionKeyList();
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while logout from connectwise control');
      throw error;
    });
  }

  delControlKey(item) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete selected control key for ${item.Name}?`;
    this.confirmationMessageHeader = `Delete Connectwise Control Key`;
    this.confirmationId = item.ChromeID.toString();
    this.confirmationType = 'DeleteControlKey';
    this.objectID = item.ChromeID;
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
      case 'DeleteControlKey': this.confirmDeleteControlKey(id);
        break;
    }
  }

  private confirmDeleteControlKey(id: string) {
    this._connectwiseControlService.delControlKey(id).subscribe(response => {
      if (response.Status === true) {
        this.controlKeys = this.controlKeys.filter(x => x.ID != id);
        this._toastr.success(response.Message);
        this.closeConfirmation();
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while deleting chrome extension key');
      throw error;
    });
  }

  getChromeExtensionKeyList() {
    this._connectwiseControlService.getControlKeyList().subscribe(response => {
      this.controlKeys = response;
    }, error => {
      this._toastr.error('Error while getting chrome extension key list');
      throw error;
    });
  }

  async updateSetting() {

    try {
      this.loader.show();
      const data = {
        ItemType: "CWControl",
        Data: {
          CWControlEnable: this.configurationGroup.value.enableConnectwiseControl,
        }
      };

      const response = await this._connectwiseControlService.updateSettings(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this._toastr.success(response.Message);
        } else if (response.Success === false) {
          this._toastr.error(response.Message);
        } else {
          this._toastr.error(this.translate.instant('langSavingSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this._toastr.error(this.translate.instant('langSavingSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  enableDisableAccess(user) {
    this._connectwiseControlService.enableDisableUserAccess(user.UserID).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error(this.translate.instant('langErrorUpdateUserAccess'));
      }
    }, error => {
      this._toastr.error(this.translate.instant('langErrorUpdateUserAccess'));
      throw error;
    });
  }

  enableForAllUsers() {
    this.loader.show();
    this._connectwiseControlService.enableForAllUsers().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.loader.hide();
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this.getSettings();
        this._toastr.success(response.Message);
      } else {
        this._toastr.error(this.translate.instant('langSavingSettingError'));
      }
    }, error => {
      this.loader.hide();
      this._toastr.error(this.translate.instant('langSavingSettingError'));
      throw error;
    });
  }
}

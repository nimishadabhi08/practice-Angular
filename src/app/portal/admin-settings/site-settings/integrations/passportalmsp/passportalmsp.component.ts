import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { PassPortalMSPService } from './service/passportalmsp.service';
import { Router } from '@angular/router';
import {
  PassportalMSPModel,
  RadioOption,
  TestPassportalMSPModel,
  PassportalMSPImportCustomerSettingsModel
} from './models/response/passportalmsp-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Utilities } from './../../../../../services/utilities';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { SharedService } from '../../../../../shared/shared.service';
import Swal from 'sweetalert2';
declare let moment: any;

@Component({
  selector: 'app-integration-pasportalmsp',
  templateUrl: './passportalmsp.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PassPortalMSPComponent implements OnInit {
  passportalMSPModel: PassportalMSPModel;
  testPassportalMSPModel: TestPassportalMSPModel;
  testPassportalMSPUserModel: TestPassportalMSPModel;
  passportalMSPImportCustomerSettingsModel: PassportalMSPImportCustomerSettingsModel;

  public ppDeleteMSPAccountsOption: any[] = [];
  customerList: any[] = [];
  selectedCustomerImportList: any[] = [];
  selectedCustomerImporCount: number = 0;

  selectedCustomerSyncCredentialList: any[] = [];
  selectedCustomerSyncCredentialCount: number = 0;

  passportalMSPForm: UntypedFormGroup;
  passportalMSPFormUser: UntypedFormGroup;
  isTestPP: any;
  isTestPPUser: any;
  PPTokenPromptModel: any;

  get ppEnable(): AbstractControl { return this.passportalMSPForm.get('ppEnable'); }
  get ppEnableV2(): AbstractControl { return this.passportalMSPForm.get('ppEnableV2'); }
  get ppUrl(): AbstractControl { return this.passportalMSPForm.get('ppUrl'); }
  get ppEmail(): AbstractControl { return this.passportalMSPForm.get('ppEmail'); }
  get ppPass(): AbstractControl { return this.passportalMSPForm.get('ppPass'); }
  get ppPassphrase(): AbstractControl { return this.passportalMSPForm.get('ppPassphrase'); }
  get ppDeleteMSPAccounts(): AbstractControl { return this.passportalMSPForm.get('ppDeleteMSPAccounts'); }

  get ppEmailUser(): AbstractControl { return this.passportalMSPForm.get('ppEmailUser'); }
  get ppPassUser(): AbstractControl { return this.passportalMSPForm.get('ppPassUser'); }
  get ppPassphraseUser(): AbstractControl { return this.passportalMSPForm.get('ppPassphraseUser'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  configurationFilled: boolean = false;

  reSyncPassword: boolean = false;

  @ViewChild('PPCredentialModal', { static: true }) public PPCredentialModal: ModalDirective;

  constructor(
    private service: PassPortalMSPService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    protected utilities: Utilities,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService: SharedService
  ) {

  }

  ngOnInit() {
    this.passportalMSPForm = this.fb.group({
      ppEnable: ['', Validators.required],
      ppEnableV2: ['', Validators.required],
      ppUrl: ['', Validators.required],
      ppEmail: ['', Validators.required],
      ppPass: ['', Validators.required],
      ppPassphrase: ['', Validators.required],
      ppDeleteMSPAccounts: ['', Validators.required]
    });

    this.passportalMSPFormUser = this.fb.group({
      ppEmail: ['', Validators.required],
      ppPass: ['', Validators.required],
      ppPassphrase: ['', Validators.required],
    });

    this.getSetting()
  }

  public async getSetting() {
    try {
      this.loader.show();

      const response = await this.service.getSetting().toPromise();

      this.sharedService.setAdminSettingsTitle(response, "");

      this.passportalMSPModel = response;

      if (this.passportalMSPModel.ppImportUP) 
        this.reSyncPassword = this.passportalMSPModel.ppImportUP.Value;
      
      this.ppDeleteMSPAccountsOption = [];

      this.ppDeleteMSPAccountsOption.push({
        label: "Select Option",
        value: ""
      });

      this.passportalMSPModel.ppDeleteMSPAccounts.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.ppDeleteMSPAccountsOption.push({
          label: item.text,
          value: item.Value
        });
      });

      if (this.passportalMSPModel.ppUrl.Text &&
        this.passportalMSPModel.ppEmail.Text &&
        this.passportalMSPModel.ppPass.Text &&
        this.passportalMSPModel.ppPassphrase.Text
      ) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

      var ppDeleteMSPAccounts = this.passportalMSPModel.ppDeleteMSPAccounts.Value.toString();

      this.passportalMSPForm.patchValue({
        ppEnable: this.passportalMSPModel.ppEnable.Value,
        ppEnableV2: this.passportalMSPModel.ppEnableV2.Value,
        ppUrl: this.passportalMSPModel.ppUrl.Text,
        ppEmail: this.passportalMSPModel.ppEmail.Text,
        ppPass: this.passportalMSPModel.ppPass.Text,
        ppPassphrase: this.passportalMSPModel.ppPassphrase.Text,
        ppDeleteMSPAccounts: this.ppDeleteMSPAccountsOption.find(i => i.value === ppDeleteMSPAccounts).value
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingPassPortalMSPError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit(isTest) {
    try {
      this.isTestPP = isTest;
      this.loader.show();
      const data = {
        Data: {
          ppEnable: this.passportalMSPForm.value.ppEnable,
          ppEnableV2: this.passportalMSPForm.value.ppEnableV2,
          ppUrl: this.passportalMSPForm.value.ppUrl,
          ppEmail: this.passportalMSPForm.value.ppEmail,
          ppPass: this.passportalMSPForm.value.ppPass,
          ppPassphrase: this.passportalMSPForm.value.ppPassphrase,
          ppTFKey: "",
          ppTFCode: "",
          ppTokenUserSave: false,
          ppDeleteMSPAccounts: this.passportalMSPForm.value.ppDeleteMSPAccounts
        }
      };

      if (this.testPassportalMSPModel) {
        data.Data.ppTFKey = this.testPassportalMSPModel.TwoFAKey;
        data.Data.ppTFCode = this.testPassportalMSPModel.TwoFACode.Text;
      }

      if (!this.isTestPP)
        data.Data.ppTokenUserSave = true;

      const response = await this.service.save(data, isTest).toPromise();

      if (response) {
        if (response.Success === true) {

          if (response["2FAEnabled"] == true) {

            response.TwoFAEnabled = response["2FAEnabled"];
            response.TwoFAMethod = response["2FAMethod"];
            response.TwoFACode = response["2FACode"];
            response.TwoFAKey = response["2FAKey"];

            this.testPassportalMSPModel = response;

            this.toastr.error(this.translate.instant('langEnterTwoFactorAuth'),
              null, { positionClass: 'toast-top-left', timeOut: 3000 });
          }
          else {
            this.testPassportalMSPModel = null;
            this.toastr.success(response.Message);
          }
        } else if (response.Success === false) {
          this.testPassportalMSPModel = null;
          this.toastr.error(response.Message, "", {
            enableHtml: true,
          });
        } else {
          if (this.isTestPP)
            this.toastr.error(this.translate.instant('langErrorInPassportalMSP'));
          else
            this.toastr.error(this.translate.instant('langErrorInsavePassportalMSP'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      if (this.isTestPP)
        this.toastr.error(this.translate.instant('langErrorInPassportalMSP'));
      else
        this.toastr.error(this.translate.instant('langErrorInsavePassportalMSP'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async verifyPush(isVerify) {
    try {
      this.loader.show();
      const data = {
        Data: {
          SendCode: isVerify,
          ppTFKey: this.testPassportalMSPModel.TwoFAKey,
          ppTFCode: this.testPassportalMSPModel.TwoFACode.Text,
          ppTokenUserSave: this.isTestPP,
          UserID: "",
          ppUrl: this.passportalMSPForm.value.ppUrl,
          ppEmail: this.passportalMSPForm.value.ppEmail,
          ppPass: this.passportalMSPForm.value.ppPass,
          ppPassphrase: this.passportalMSPForm.value.ppPassphrase
        }
      };

      const response = await this.service.verifyPush(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(this.translate.instant('langConnectionToPassPortalMSPSuccess'));
          this.testPassportalMSPModel = null;
        } else if (response.Success === false) {
          this.toastr.error(response.Message, "", {
            enableHtml: true,
            timeOut: 50000
          });
        } else {
          if (isVerify)
            this.toastr.error(this.translate.instant('langErrorVerify'));
          else
            this.toastr.error(this.translate.instant('langErrorPush'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      if (isVerify)
        this.toastr.error(this.translate.instant('langErrorVerify'));
      else
        this.toastr.error(this.translate.instant('langErrorPush'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public getPassportalMSPImportCustomerSettings() {
    this.passportalMSPImportCustomerSettingsModel = null;
    this.loader.show();
    this.service.getPassportalMSPImportCustomerSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingImportCustomerSettingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.passportalMSPImportCustomerSettingsModel = response;
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingImportCustomerSettingError'));
      throw error;
    });
  }



  public displayCustomer($event, isFilter) {
    if (this.passportalMSPImportCustomerSettingsModel.CustomerDisplayType.Value == '') {
      return;
    }

    this.loader.show();
    this.service.getPassPortalCustomersRaw().pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.results) {
        let results = Object.entries(response.results);
        results = results.filter(r => r[1].isVault === false);

        this.customerList = [[]];
        let counter = 0;

        for (let i = 0; i < results.length; i++) {
          const passportalCompany = results[i][1];
          const matchingPortalCustomer = this.passportalMSPImportCustomerSettingsModel.PortalCustomers.find(c => c.ClientName === passportalCompany.name);

          if (this.passportalMSPImportCustomerSettingsModel.CustomerDisplayType.Value === '0' && !matchingPortalCustomer) {
            counter++;

            if (counter % 5 == 0) {
              this.customerList.push([]);
            }

            this.customerList[this.customerList.length - 1].push({
              ForeignClientID: passportalCompany.id,
              ForeignClientName: passportalCompany.name,
              ClientID: 0,
              Selected: false,
              ProcessStatus: '',
              Error: '',
              Exists: false,
              ID: passportalCompany.id
            });
          } else if (this.passportalMSPImportCustomerSettingsModel.CustomerDisplayType.Value === '1' && matchingPortalCustomer) {
            counter++;

            if (counter % 5 == 0) {
              this.customerList.push([]);
            }

            this.customerList[this.customerList.length - 1].push({
              ForeignClientID: passportalCompany.id,
              ForeignClientName: passportalCompany.name,
              ClientID: matchingPortalCustomer.ClientID,
              Selected: false,
              ProcessStatus: '',
              Error: '',
              Exists: matchingPortalCustomer.ForeignClientID ? true : false,
              ID: passportalCompany.id
            });
          }
        }

      } else {
        if (response.Status == false) {
          this.toastr.error(response.Message);
        }
        else
          this.toastr.error(this.translate.instant('langNoCustomerFound'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langCutomerListDisplayError'));
      throw error;
    });
  }

  checkAll() {
    this.customerList.forEach(function (list) {
      list.forEach(function (item) {
        item.Selected = true;
      });
    });
  }

  unCheckAll() {
    this.customerList.forEach(function (list) {
      list.forEach(function (item) {
        item.Selected = false;
      });
    });
  }

  onCompanyCheck($event, item) {
    item.Selected = $event.target.checked;
  }

  public async doImportCustomer() {

    if (this.selectedCustomerImporCount < this.selectedCustomerImportList.length) {
      var item = this.selectedCustomerImportList[this.selectedCustomerImporCount]
      item.ProcessStatus = "STARTED";

      const data = {
        Data: {
          ForeignClientID: item.ForeignClientID,
          ForeignClientName: item.ForeignClientName.replace(",", "<pp>")
        }
      };

      const response = await this.service.importCustomers(data).toPromise();

      if (response) {
        if (response.Status === true) {
          item.Selected = false;
          item.ProcessStatus = "COMPLETED";
        } else if (response.Status === false) {
          item.Error = response.Message;
        } else {
          item.Error = response.Message;
        }

        this.selectedCustomerImporCount++;
        this.doImportCustomer();
      }
    }


  }

  public importCustomers() {
    try {
      var companies = "";
      var self = this;
      this.selectedCustomerImportList = [];
      this.selectedCustomerImporCount = 0;
      this.customerList.forEach(function (list) {
        list.forEach(function (item) {
          if (item.Selected && !item.Exists && item.ProcessStatus != "COMPLETED") {
            self.selectedCustomerImportList.push(item);
          }
        });
      });

      if (this.selectedCustomerImportList.length == 0) {
        this.toastr.error(this.translate.instant('langSelectCompanyToImport'));
      }
      else {
        self.doImportCustomer();
      }
    }
    catch (error) {
      this.toastr.error(this.translate.instant('langImportCompanyError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }


  syncCredentials() {
    var self = this;
    this.loader.show();

    this.service.getPPCustomersForSync(this.reSyncPassword)
      .subscribe(response => {
        var doProcess = function () {
          if (response.length > 0) {
            self.selectedCustomerSyncCredentialList = response;
            self.selectedCustomerSyncCredentialCount = 0;

            self.doSyncPassword();
          }
          else {
            this.toastr.error(this.translate.instant('langNoCompanyFoundForSyncCredential'));
          }
        }
        this.loader.hide();

        if (response.hasOwnProperty("InvalidToken")) {
          if (this.reSyncPassword == true) {
            this.getPpTokenPrompt();
          }
          else
            doProcess();
        }
        else {
          doProcess();
        }

      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getPpTokenPrompt() {
    this.loader.show();
    this.PPTokenPromptModel = null;
    this.service.getPpTokenPrompt()
      .subscribe(response => {
        this.loader.hide();
        if (response) {
          this.PPTokenPromptModel = response;
          this.testPassportalMSPUserModel = null;
          this.isTestPPUser = false;
          this.PPCredentialModal.show();
        }
        else
          this.toastr.error(this.translate.instant('langErrorWhileGetPassportalToken'));
      });
  }

  public async doSyncPassword() {

    if (this.selectedCustomerSyncCredentialCount < this.selectedCustomerSyncCredentialList.length) {
      const item = this.selectedCustomerSyncCredentialList[this.selectedCustomerSyncCredentialCount]

      item.ProcessStatus = "STARTED";

      const response = await this.service.reSyncCustomer(item.ClientID, item.ForeignClientID, this.reSyncPassword).toPromise();

      if (response.Status === true) {
        item.CredentialSynced = true;
        item.ProcessStatus = "COMPLETED";
      } else if (response.Status === false) {
        item.CredentialSynced = false;
        item.Message = response.Message;
      } else {
        this.toastr.error(this.translate.instant('langSyncCredentialError'));
        console.log('response: ', response);
      }

      this.selectedCustomerSyncCredentialCount++;
      this.doSyncPassword();
    }
    else {
      this.selectedCustomerSyncCredentialCount = 0;
    }
  }

  changeSyncPasswordValue(event) {
    if (event.target.checked == true) {
      Swal.fire({
        icon: 'warning',
        html: this.passportalMSPModel.ppImportUPWarningIfTurnON,
        cancelButtonText: this.translate.instant('langNo'),
        confirmButtonText: this.translate.instant('langYes'),
        showCancelButton: true,
      }).then((result) => {
        if (result.isConfirmed) {
          this.reSyncPassword = event.target.checked;
          this.passportalMSPResyncTabUpdate(this.reSyncPassword);
        }
        else {
          $('#checkbox-ios-resyncpassword.ios').prop('checked', false);
          this.reSyncPassword = false;
        }
      })
    }
    else {
      this.reSyncPassword = event.target.checked;
      this.passportalMSPResyncTabUpdate(this.reSyncPassword);
    }
  }

  public async onSubmitUserToken(isTest) {
    try {
      this.isTestPPUser = isTest;
      this.loader.show();
      const data = {
        Data: {
          ppEmail: this.passportalMSPFormUser.value.ppEmail,
          ppPass: this.passportalMSPFormUser.value.ppPass,
          ppPassphrase: this.passportalMSPFormUser.value.ppPassphrase,
          ppTFKey: "",
          ppTFCode: "",
          ppTokenUserSave: this.isTestPPUser
        }
      };

      if (this.testPassportalMSPUserModel) {
        data.Data.ppTFKey = this.testPassportalMSPUserModel.TwoFAKey;
        data.Data.ppTFCode = this.testPassportalMSPUserModel.TwoFACode.Text;
      }

      const response = await this.service.saveUserPP(data).toPromise();

      if (response) {
        if (response.Success === true) {

          if (response["2FAEnabled"] == true) {

            response.TwoFAEnabled = response["2FAEnabled"];
            response.TwoFAMethod = response["2FAMethod"];
            response.TwoFACode = response["2FACode"];
            response.TwoFAKey = response["2FAKey"];

            this.testPassportalMSPUserModel = response;

            this.toastr.error(this.translate.instant('langEnterTwoFactorAuth'),
              null, { positionClass: 'toast-top-left', timeOut: 3000 });
          }
          else {
            this.testPassportalMSPUserModel = null;
            this.toastr.success(response.Message);
          }
        } else if (response.Success === false) {
          if (!this.isTestPPUser)
            this.syncCredentials();
          this.testPassportalMSPUserModel = null;
          this.toastr.error(response.Message, "", {
            enableHtml: true,
          });
          this.closePPSettingModel();
        } else {
          if (this.isTestPP)
            this.toastr.error(this.translate.instant('langErrorInPassportalMSP'));
          else
            this.toastr.error(this.translate.instant('langErrorInsavePassportalMSP'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      if (this.isTestPP)
        this.toastr.error(this.translate.instant('langErrorInPassportalMSP'));
      else
        this.toastr.error(this.translate.instant('langErrorInsavePassportalMSP'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async verifyPushUser(isVerify) {
    try {
      this.loader.show();
      const data = {
        Data: {
          SendCode: isVerify,
          ppTFKey: this.testPassportalMSPUserModel.TwoFAKey,
          ppTFCode: this.testPassportalMSPUserModel.TwoFACode.Text,
          ppTokenUserSave: this.isTestPPUser,
          UserID: "",
          ppEmail: this.passportalMSPFormUser.value.ppEmail,
          ppPass: this.passportalMSPFormUser.value.ppPass,
          ppPassphrase: this.passportalMSPFormUser.value.ppPassphrase
        }
      };

      const response = await this.service.verifyPush(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(this.translate.instant('langConnectionToPassPortalMSPSuccess'));
          this.testPassportalMSPUserModel = null;
        } else if (response.Success === false) {
          this.toastr.error(response.Message, "", {
            enableHtml: true,
            timeOut: 50000
          });
        } else {
          if (isVerify)
            this.toastr.error(this.translate.instant('langErrorVerify'));
          else
            this.toastr.error(this.translate.instant('langErrorPush'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      if (isVerify)
        this.toastr.error(this.translate.instant('langErrorVerify'));
      else
        this.toastr.error(this.translate.instant('langErrorPush'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  closePPSettingModel() {
    this.PPCredentialModal.hide();
  }


  async passportalMSPResyncTabUpdate(isImportUsernamePassword) {
    try {
      this.loader.show();
      const data = {
        ItemType: 'PpImportUP',
        Data: {
          Value: isImportUsernamePassword
        }
      };

      const response = await this.service.passportalMSPResyncTabUpdate(data).toPromise();
      if (response) {
        if (response.Success == true)
          this.toastr.success(response.Message);
        else
          this.toastr.error(response.Message);
      }
    } catch (error) {
        this.toastr.error(this.translate.instant('langSavingPassPortalMSPResyncError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
}

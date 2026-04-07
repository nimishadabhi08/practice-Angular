import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { SyncroMSPService } from './service/syncromsp.service';
import {
  SyncroMSPModel, RadioOption, SyncroMSPImportCustomerModel,
  SyncroMSPDeviceTypeMappingModel,
  DeviceForeignType,
  DeviceType,
  SyncroMSPImportDevicesSettingsModel,
  SyncroMSPMappedCompaniesModel,
  Company

} from './models/response/syncromsp-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { debounce } from 'lodash';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { IframeModalomponent } from '../../../../../shared/iframe-modal/iframe-modal.component';
import { AppConfig } from '../../../../../app.config';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { SharedService } from '../../../../../shared/shared.service';
declare let moment: any;

@Component({
  selector: 'app-integration-syncromsp',
  templateUrl: './syncromsp.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SyncroMSPComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
    syncroMSPModel: SyncroMSPModel;
  syncroMSPImportCustomerModel: SyncroMSPImportCustomerModel;
  syncroMSPDeviceTypeMappingModel: SyncroMSPDeviceTypeMappingModel;
  syncroMSPImportDevicesSettingsModel: SyncroMSPImportDevicesSettingsModel;
  syncroMSPMappedCompaniesModel: SyncroMSPMappedCompaniesModel
  syncroMSPForm: UntypedFormGroup;

  selectedCustomerImportList: any[] = [];
  selectedCustomerImporCount: number = 0;

  public defaultContactTypeOptions: any[] = [];
  public deviceTypeOptions: any[] = [];
  importDeviceResponse: string = "";
  importContactResponse: string = "";

  loadCustomerListResponse: string = "";
  loadCustomerListResponseNote: string = "";
  importCustomerResponse: string = "";

  customerList: any[] = [];

  public configurationFilled: boolean = false;

  debounce: any = null;

  get syncroMSPEnable(): AbstractControl { return this.syncroMSPForm.get('syncroMSPEnable'); }
  get syncroMSPClientCreate(): AbstractControl { return this.syncroMSPForm.get('syncroMSPClientCreate'); }
  get syncroMSPServer(): AbstractControl { return this.syncroMSPForm.get('syncroMSPServer'); }
  get syncroMSPAPIKey(): AbstractControl { return this.syncroMSPForm.get('syncroMSPAPIKey'); }
  get syncroMSPDefaultContactType(): AbstractControl { return this.syncroMSPForm.get('syncroMSPDefaultContactType'); }
  get syncroMSPUpdateCompanyName(): AbstractControl { return this.syncroMSPForm.get('syncroMSPUpdateCompanyName'); }
  get syncroMSPUpdateCompanySites(): AbstractControl { return this.syncroMSPForm.get('syncroMSPUpdateCompanySites'); }

  selectedDeviceImportList: any[] = [];
  selectedDeviceImporCount: number = 0;
  baseURL: any;
  current_user: any;
  deletePortalDevicesNoLongerInsyncroMSP: boolean = false;
  constructor(
    private service: SyncroMSPService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private appConfig: AppConfig,
    private storageManager: LocalStoreManager,
    private sharedService : SharedService
  ) {
    this.baseURL = this.appConfig.config.rootURL;
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    this.syncroMSPForm = this.fb.group({
      syncroMSPEnable: ['', Validators.required],
      syncroMSPClientCreate: [''],
      syncroMSPServer: ['', Validators.required],
      syncroMSPAPIKey: ['', Validators.required],
      syncroMSPDefaultContactType: ['', Validators.required],
      syncroMSPUpdateCompanyName: ['', Validators.required],
      syncroMSPUpdateCompanySites: ['', Validators.required]
    });

    this.getSetting();

    var self = this;
    this.debounce = debounce(function () {
      self.displayCustomer(null, false);
    }, 500);
  }

  public async getSetting() {
    try {
      this.loader.show();

      const response = await this.service.getSetting().toPromise();

      this.sharedService.setAdminSettingsTitle(response, "");

      this.syncroMSPModel = response;

      this.defaultContactTypeOptions = [];
      this.defaultContactTypeOptions.push({
        label: "Select Default Contact Type",
        value: ""
      });

      this.syncroMSPModel.SyncroMSPDefaultContactType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultContactTypeOptions.push({
          label: item.ContactType,
          value: item.ContactTypeID
        });
      });

      if (this.syncroMSPModel.SyncroMSPAPIKey.Text != "")
        this.syncroMSPModel.SyncroMSPAPIKey.Text = "********";

      if (this.syncroMSPModel.SyncroMSPAPIKey.Text && this.syncroMSPModel.SyncroMSPServer.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

      var syncroMSPDefaultContactTypeValue = this.syncroMSPModel.SyncroMSPDefaultContactType.Value.toString();
      if (syncroMSPDefaultContactTypeValue == "0")
        syncroMSPDefaultContactTypeValue = "";

      this.syncroMSPForm.patchValue({
        syncroMSPEnable: this.syncroMSPModel.SyncroMSPEnable.Value,
        syncroMSPClientCreate: this.syncroMSPModel.SyncroMSPClientCreate.Value,
        syncroMSPServer: this.syncroMSPModel.SyncroMSPServer.Text,
        syncroMSPAPIKey: this.syncroMSPModel.SyncroMSPAPIKey.Text,
        syncroMSPDefaultContactType: this.defaultContactTypeOptions.find(i => i.value === syncroMSPDefaultContactTypeValue).value,
        syncroMSPUpdateCompanyName: this.syncroMSPModel.SyncroMSPUpdateCompanyName.Value,
        syncroMSPUpdateCompanySites: this.syncroMSPModel.SyncroMSPUpdateCompanySites.Value,
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getImportCustomerSetting() {
    try {
      this.loader.show();

      const response = await this.service.getImportCustomerSetting().toPromise();

      this.syncroMSPImportCustomerModel = response;
      if (response.hasOwnProperty("LastUpdated"))
        this.loadCustomerListResponse = response.LastUpdated.Message.replace("--upd_date--", moment(response.LastUpdated.UpdatedOn).format('MM/DD/YY hh:mm:ss A'));
      this.loadCustomerListResponseNote = response.Note;
      //this.loadCustomerList();      

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingBrandingInfoError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.syncroMSPDeviceTypeMappingModel = response;

      this.deviceTypeOptions = [];
      this.deviceTypeOptions.push({
        label: "",
        value: "",
        selected: false
      });

      this.syncroMSPDeviceTypeMappingModel.Dropdowns[0].DeviceTypes.forEach((item: DeviceType) => {
        this.deviceTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID,
          selected: item.Selected
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingBrandingInfoError'));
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
          SyncroMSPServer: this.syncroMSPForm.value.syncroMSPServer,
          SyncroMSPAPIKey: this.syncroMSPForm.value.syncroMSPAPIKey,
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message, "", {
            timeOut: 4000
          });
        } else if (response.Status === false) {
          const html = Helpers.getMessageFromIntegrationTestingResponse(response);
          this.modals.enqueue({
            icon: 'error',
            title: "Error",
            html
          }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
        } else {
          this.toastr.error(this.translate.instant('langTestSyncroMSPError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestSyncroMSPError'));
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
          SyncroMSPEnable: this.syncroMSPForm.value.syncroMSPEnable,
          SyncroMSPClientCreate: this.syncroMSPForm.value.syncroMSPClientCreate,
          SyncroMSPServer: this.syncroMSPForm.value.syncroMSPServer,
          SyncroMSPAPIKey: this.syncroMSPForm.value.syncroMSPAPIKey,
          SyncroMSPDefaultContactType: this.syncroMSPForm.value.syncroMSPDefaultContactType,
          SyncroMSPUpdateCompanyName: this.syncroMSPForm.value.syncroMSPUpdateCompanyName,
          SyncroMSPUpdateCompanySite: this.syncroMSPForm.value.syncroMSPUpdateCompanySites,
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.configurationFilled = true;
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSaveSyncroMSPError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSaveSyncroMSPError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async doImportDevice() {

    if (this.selectedDeviceImporCount < this.selectedDeviceImportList.length) {
      const item = this.selectedDeviceImportList[this.selectedDeviceImporCount]
      item.ProcessStatus = "STARTED";
      this.importDeviceResponse = ""
      const response = await this.service.importDevices(item.ForeignClientID).toPromise();

      if (response.Status === true) {
        item.DevicesImported = true;
        item.ProcessStatus = "COMPLETED";
      } else if (response.Status === false) {
        item.DevicesImported = false;
        item.Message = response.Message;
      } else {
        this.toastr.error(this.translate.instant('langImportDeviceError'));
        console.log('response: ', response);
      }

      this.selectedDeviceImporCount++;
      this.doImportDevice();
    }
    else {
      this.selectedDeviceImporCount = 0;
    }
  }

  //public async importDevice(item: Company) {
  //  try {
  //    this.loader.show();
  //    this.importDeviceResponse = ""
  //    const response = await this.service.importDevices(item.ForeignClientID).toPromise();

  //    if (response) {
  //      if (response.Status === true) {
  //        item.DevicesImported = true;
  //        item.Message = "";
  //      } else if (response.Status === false) {
  //        item.DevicesImported = false;
  //        item.Message = response.Message;
  //      } else {
  //        this.toastr.error(this.translate.instant('langImportDeviceError'));
  //        console.log('response: ', response);
  //      }
  //    }
  //  } catch (error) {
  //    this.toastr.error(this.translate.instant('langImportDeviceError'));
  //    throw error;
  //  } finally {
  //    this.loader.hide();
  //  }
  //}

  public async importContacts() {
    try {
      this.loader.show();
      this.importContactResponse = "";
      const response = await this.service.importContacts().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importContactResponse = response.Message;
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langImportDeviceError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportDeviceError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async deviceTypeMappingChange($event, foreignType) {
    try {
      this.loader.show();
      const data = {
        Data: {
          DeviceTypeID: $event.target.options[$event.target.options.selectedIndex].value,
          ForeignDeviceTypeName: foreignType.ForeignType
        }
      };

      const response = await this.service.updateDeviceTypeMappings(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langUpdateDeviceTypeError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdateDeviceTypeError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async loadCustomerList() {
    try {
      this.loader.show();
      this.importContactResponse = "";
      const response = await this.service.loadCustomerList().toPromise();

      if (response) {
        if (response.Success === true) {
          this.loadCustomerListResponse = response.Message.replace("--upd_date--", moment(response.UpdatedOn).format('MM/DD/YY hh:mm:ss A'));

        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langCutomerListLoadError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langCutomerListLoadError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async displayCustomer($event, isFilter) {

    if (this.syncroMSPImportCustomerModel.CustomerDisplayType.Value == "") {
      this.customerList = [];
      return;
    }

    if (isFilter) {
      if (this.syncroMSPImportCustomerModel.CustomerFilterValue.Text == null ||
        this.syncroMSPImportCustomerModel.CustomerFilterValue.Text == "")
        return;
    }

    const data = {
      Data: {
        CustomerDisplayType: this.syncroMSPImportCustomerModel.CustomerDisplayType.Value,
        CustomerFilterValue: this.syncroMSPImportCustomerModel.CustomerFilterValue.Text,
        CustomerFilterType: this.syncroMSPImportCustomerModel.CustomerFilterType.Value
      }
    };

    if ($event) {
      if (isFilter) {
        data.Data.CustomerFilterType = $event.target.options[$event.target.options.selectedIndex].value
      }
      else
        data.Data.CustomerDisplayType = $event.target.options[$event.target.options.selectedIndex].value
    }



    this.customerList = [];

    try {
      this.loader.show();
      const response = await this.service.getCustomers(data).toPromise();

      if (response.Customers) {
        if (response.Customers.length > 0) {
          let items = [];
          response.Customers.forEach((item: any, index) => {

            if (index != 0 && index % 4 == 0) {
              this.customerList.push(items);
              items = [];
            }

            items.push({
              ForeignClientID: item.ForeignClientID,
              ForeignClientName: item.ForeignClientName,
              ClientID: item.ClientID,
              Selected: false,
              ProcessStatus: "",
              Error: "",
              Exists: item.Exists,
              ClientMapped: item.ClientMapped,
              ClientImportValue: item.ClientImportValue,
              ID: index
            });


          });

          if (items.length > 0)
            this.customerList.push(items);
        }
        else {
          this.toastr.error(this.translate.instant('langNoCustomerFound'));
        }
      }
      else {
        this.toastr.error(this.translate.instant('langCutomerListDisplayError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langCutomerListDisplayError'));
      throw error;
    } finally {
      this.loader.hide();
    }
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
      const item = this.selectedCustomerImportList[this.selectedCustomerImporCount]
      item.ProcessStatus = "STARTED";

      const data = {
        Data: {
          Company: item.ForeignClientID
        }
      };

      const response = await this.service.importCustomers(data).toPromise();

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
        this.doImportCustomer();
      }
    }
    catch (error) {
      this.toastr.error(this.translate.instant('langImportCompanyError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getImportDevicesSettings() {
    try {
      this.syncroMSPMappedCompaniesModel = null;
      this.loader.show();
      this.syncroMSPImportDevicesSettingsModel = await this.service.getImportDevicesSettings().toPromise();
      if (this.syncroMSPImportDevicesSettingsModel && this.syncroMSPImportDevicesSettingsModel.SyncroDeleted) {
          this.deletePortalDevicesNoLongerInsyncroMSP= this.syncroMSPImportDevicesSettingsModel.SyncroDeleted.Value
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingImportDeviceError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getMappedCompanies() {
    try {
      var self = this;
      this.selectedDeviceImportList = [];
      this.selectedDeviceImporCount = 0;

      const response = await this.service.getMappedCompanies().toPromise();

      this.syncroMSPMappedCompaniesModel = response;

      if (this.syncroMSPMappedCompaniesModel.Companies.length == 0) {
        this.toastr.error(this.translate.instant('langNoCompaniesFoundForImport'));
      }
      else {
        this.syncroMSPMappedCompaniesModel.Companies.forEach((item: Company) => {
          item.DevicesImported = false;
          item.Message = "";
          item.ProcessStatus = "";
          self.selectedDeviceImportList.push(item);
        });

        this.doImportDevice();
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingMapperdCompaniesInfoError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public filerCustomers() {
    this.debounce();
  }
  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=SyncroMSP');
  }

  public async onDeletePortalDevicesNoLongerInsyncroMspChange(event) {
    try {
      this.loader.show();
      const response = await this.service.toggleDeviceSyncDeletion().toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSyncroMSPErrorWhileChanging'));
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSyncroMSPErrorWhileChanging'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
}

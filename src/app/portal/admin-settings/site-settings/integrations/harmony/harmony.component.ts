import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { HarmonyService } from './service/harmony.service';
import {
 HarmonyModel, RadioOption,HarmonyImportCustomerModel,
 HarmonyDeviceTypeMappingModel,
  DeviceType,
 HarmonyImportDevicesSettingsModel,
 HarmonyMappedCompaniesModel,
  Company,
  HarmonyDeviceFieldMappingModel,
  DeviceFields

} from './models/response/harmony-model';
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
import Swal from 'sweetalert2';
@Component({
  selector: 'app-integration-harmony',
  templateUrl: './harmony.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class HarmonyComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  harmonyModel:HarmonyModel;
  harmonyImportCustomerModel:HarmonyImportCustomerModel;
  harmonyDeviceTypeMappingModel:HarmonyDeviceTypeMappingModel;
  harmonyImportDevicesSettingsModel:HarmonyImportDevicesSettingsModel;
  harmonyMappedCompaniesModel:HarmonyMappedCompaniesModel
  harmonyForm: UntypedFormGroup;
  harmonyDeviceFieldMappingModel: HarmonyDeviceFieldMappingModel;
  selectedCustomerImportList: any[] = [];
  selectedCustomerImporCount: number = 0;

  public defaultContactTypeOptions: any[] = [];
  public deviceTypeOptions: any[] = [];
  public deviceFieldOptions: any[] = [];

  importDeviceResponse: string = "";
  importContactResponse: string = "";

  loadCustomerListResponse: string = "";
  loadCustomerListResponseNote: string = "";
  importCustomerResponse: string = "";


  customerList: any[] = [];

  public configurationFilled: boolean = false;

  debounce: any = null;

  get harmonyServerz(): AbstractControl { return this.harmonyForm.get('harmonyEnable'); }
  get harmonyClientCreate(): AbstractControl { return this.harmonyForm.get('harmonyClientCreate'); }
  get harmonyServer(): AbstractControl { return this.harmonyForm.get('harmonyServer'); }
  get harmonyAPIKey(): AbstractControl { return this.harmonyForm.get('harmonyAPIKey'); }
  get harmonyDefaultContactType(): AbstractControl { return this.harmonyForm.get('harmonyDefaultContactType'); }
  get harmonyUpdateCompanyName(): AbstractControl { return this.harmonyForm.get('harmonyUpdateCompanyName'); }
 // get harmonyUpdateCompanySites(): AbstractControl { return this.harmonyForm.get('harmonyUpdateCompanySites'); }


  selectedDeviceImportList: any[] = [];
  selectedDeviceImporCount: number = 0;
  baseURL: any;
  current_user: any;
  constructor(
    private service:HarmonyService,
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
    this.harmonyForm = this.fb.group({
     harmonyEnable: ['', Validators.required],
     harmonyClientCreate: [''],
     harmonyServer: ['', Validators.required],
     harmonyAPIKey: ['', Validators.required],
     harmonyDefaultContactType: ['', Validators.required],
     harmonyUpdateCompanyName: ['', Validators.required],
     //harmonyUpdateCompanySites: ['', Validators.required],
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

      this.harmonyModel = response;

      this.defaultContactTypeOptions = [];
      this.defaultContactTypeOptions.push({
        label: "Select Default Contact Type",
        value: ""
      });

      this.harmonyModel.HarmonyDefaultContactType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultContactTypeOptions.push({
          label: item.ContactType,
          value: item.ContactTypeID
        });
      });

      if (this.harmonyModel.HarmonyAPIKey.Text != "")
        this.harmonyModel.HarmonyAPIKey.Text = "********";

      if (this.harmonyModel.HarmonyAPIKey.Text && this.harmonyModel.HarmonyServer.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

      var HarmonyDefaultContactTypeValue = this.harmonyModel.HarmonyDefaultContactType.Value.toString();
      if (HarmonyDefaultContactTypeValue == "0")
       HarmonyDefaultContactTypeValue = "";

      this.harmonyForm.patchValue({
       harmonyEnable: this.harmonyModel.HarmonyEnable.Value,
       harmonyClientCreate: this.harmonyModel.HarmonyClientCreate.Value,
       harmonyServer: this.harmonyModel.HarmonyServer.Text,
       harmonyAPIKey: this.harmonyModel.HarmonyAPIKey.Text,
       harmonyDefaultContactType: this.defaultContactTypeOptions.find(i => i.value ===HarmonyDefaultContactTypeValue).value,
       harmonyUpdateCompanyName: this.harmonyModel.HarmonyUpdateCompanyName.Value,
      // harmonyUpdateCompanySites: this.harmonyModel.HarmonyUpdateCompanySites.Value,
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingSettingError'));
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
          HarmonyEnable: this.harmonyForm.value.harmonyEnable,
          HarmonyClientCreate: this.harmonyForm.value.harmonyClientCreate,
          HarmonyServer: this.harmonyForm.value.harmonyServer,
          HarmonyAPIKey: this.harmonyForm.value.harmonyAPIKey,
          HarmonyDefaultContactType: this.harmonyForm.value.harmonyDefaultContactType,
          HarmonyUpdateCompanyName: this.harmonyForm.value.harmonyUpdateCompanyName,
         // HarmonyUpdateCompanySite: this.harmonyForm.value.harmonyUpdateCompanySites,
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.configurationFilled = true;
          this.toastr.success(response.Message);
          this.getSetting();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSaveHarmonyError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSaveHarmonyError'));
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
          Server: this.harmonyForm.value.harmonyServer,
          APIKey: this.harmonyForm.value.harmonyAPIKey,
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message, "", {
            timeOut: 4000
          });
        } else if (response.Status === false) {
          var html;
          if (!response.Response)
             html = response.Message + "<br>";
          else
             html = Helpers.getMessageFromIntegrationTestingResponse(response);

          this.modals.enqueue({
            icon: 'error',
            title: "Error",
            html
          }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();

        } else {
          this.toastr.error(this.translate.instant('langTestHarmonyError'));
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestHarmonyError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getImportCustomerSetting() {
    try {
      this.loader.show();

      const response = await this.service.getImportCustomerSetting().toPromise();

      this.harmonyImportCustomerModel = response;
      if (response.hasOwnProperty("LastUpdated") && response.LastUpdated)
        this.loadCustomerListResponse = response.LastUpdated.Message.replace("--upd_date--", moment(response.LastUpdated.UpdatedOn).format('MM/DD/YY hh:mm:ss A'));
      this.loadCustomerListResponseNote = response.Note;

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
      if (response) {
        if (response.Success) {
          this.harmonyDeviceTypeMappingModel = response;
          this.deviceTypeOptions = [];
          this.deviceTypeOptions.push({
            label: "select device type",
            value: "",
            selected: false
          });

          this.harmonyDeviceTypeMappingModel.Dropdowns[0].DeviceTypes.forEach((item: DeviceType) => {
            this.deviceTypeOptions.push({
              label: item.DeviceTypeCingular,
              value: item.DeviceTypeID,
              selected: item.Selected
            });
          });
        }

        else {
          this.harmonyDeviceTypeMappingModel = null;
          this.deviceTypeOptions = [];
          this.toastr.error(response.Message);
        }
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingDeviceMappingTypeError'));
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
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdateDeviceTypeError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDeviceFieldMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceFieldMappings().toPromise();

      this.harmonyDeviceFieldMappingModel = response;

      this.deviceFieldOptions = [];

      this.harmonyDeviceFieldMappingModel.Dropdowns[0].DeviceFields.forEach((item: DeviceFields) => {
        this.deviceFieldOptions.push({
          label: item.Text,
          value: item.Value,
          selected: item.Selected
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingDeviceMappingFieldError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async deviceFieldMappingChange($event, foreignType) {
    try {
      this.loader.show();
      const data = {
        Data: {
          FieldName: foreignType.ForeignFieldName,
          MappingField: $event.target.options[$event.target.options.selectedIndex].value
        }
      };

      const response = await this.service.updateDeviceFieldMappings(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langUpdateDeviceFieldError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdateDeviceFieldError'));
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

    if (this.harmonyImportCustomerModel.CustomerDisplayType.Value == "") {
      this.customerList = [];
      return;
    }

    if (isFilter) {
      if (this.harmonyImportCustomerModel.CustomerFilterValue.Text == null ||
        this.harmonyImportCustomerModel.CustomerFilterValue.Text == "")
        return;
    }

    const data = {
      Data: {
        CustomerDisplayType: this.harmonyImportCustomerModel.CustomerDisplayType.Value,
        CustomerFilterValue: this.harmonyImportCustomerModel.CustomerFilterValue.Text,
        CustomerFilterType: this.harmonyImportCustomerModel.CustomerFilterType.Value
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
              ID: index,
              IsSupplier: item.IsSupplier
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
          Company: item.ForeignClientID,
          IsSupplier: item.IsSupplier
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

  public async getMappedCompanies() {
    try {
      var self = this;
      this.selectedDeviceImportList = [];
      this.selectedDeviceImporCount = 0;

      const response = await this.service.getMappedCompanies().toPromise();

      this.harmonyMappedCompaniesModel = response;

      if (this.harmonyMappedCompaniesModel.Companies.length == 0) {
        this.toastr.error(this.translate.instant('langNoCompaniesFoundForImport'));
      }
      else {
        this.harmonyMappedCompaniesModel.Companies.forEach((item: Company) => {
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

  public async doImportDevice() {

    if (this.selectedDeviceImporCount < this.selectedDeviceImportList.length) {
      const item = this.selectedDeviceImportList[this.selectedDeviceImporCount]
      item.ProcessStatus = "STARTED";
      this.importDeviceResponse = ""
      const response = await this.service.importDevices(item.ForeignClientCode).toPromise();

      if (response.Status === true) {
        item.DevicesImported = true;
        item.ProcessStatus = "COMPLETED";
        item.Message = response.Message;
      } else if (response.Status === false) {
        item.DevicesImported = false;
        item.Message = response.Message;
      } else {
        this.toastr.error(this.translate.instant('langImportDeviceError'));
      }

      this.selectedDeviceImporCount++;
      this.doImportDevice();
    }
    else {
      this.selectedDeviceImporCount = 0;
    }
  }

  viewImportDevice(item) {
    Swal.fire({
      icon: 'info',
      html: item.Message,
      confirmButtonText: 'Ok',
    })
  }

  public filerCustomers() {
    this.debounce();
  }

  importDevice() {
    this.harmonyMappedCompaniesModel = null;
    this.selectedDeviceImportList = [];
  }
}

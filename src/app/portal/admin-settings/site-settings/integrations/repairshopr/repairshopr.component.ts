import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { RepairShoprService } from './service/repairshopr.service';
import {
  RepairShoprModel, RadioOption, RepairShoprImportCustomerModel,
  RepairShoprDeviceTypeMappingModel,
  DeviceForeignType,
  DeviceType

} from './models/response/repairshopr-model';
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
  selector: 'app-integration-repairshopr',
  templateUrl: './repairshopr.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RepairShoprComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
    repairShoprModel: RepairShoprModel;
  repairShoprImportCustomerModel: RepairShoprImportCustomerModel;
  repairShoprDeviceTypeMappingModel: RepairShoprDeviceTypeMappingModel;
  repairShoprForm: UntypedFormGroup;

  selectedCustomerImportList: any[] = [];
  selectedCustomerImporCount: number = 0;

  public defaultContactTypeOptions: any[] = [];
  public deviceTypeOptions: any[] = [];
  importDeviceResponse: string = "";
  importContactResponse: string = "";

  loadCustomerListResponse: string = "";
  importCustomerResponse: string = "";

  customerList: any[] = [];
  defaultContactType: string = "";

  debounce: any = null;

  get repairShoprEnable(): AbstractControl { return this.repairShoprForm.get('repairShoprEnable'); }
  get repairShoprServer(): AbstractControl { return this.repairShoprForm.get('repairShoprServer'); }
  get repairShoprAPIKey(): AbstractControl { return this.repairShoprForm.get('repairShoprAPIKey'); }
  get repairShoprDefaultContactType(): AbstractControl { return this.repairShoprForm.get('repairShoprDefaultContactType'); }
  baseURL: any;
  current_user: any;
  constructor(
    private service: RepairShoprService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private appConfig: AppConfig,
    private storageManager: LocalStoreManager,
    private sharedService : SharedService  ) {
    this.baseURL = this.appConfig.config.rootURL;
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    this.repairShoprForm = this.fb.group({
      repairShoprEnable: ['', Validators.required],
      repairShoprServer: ['', Validators.required],
      repairShoprAPIKey: ['', Validators.required],
      repairShoprDefaultContactType: ['']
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

      this.repairShoprModel = response;

      this.defaultContactTypeOptions = [];
      this.defaultContactTypeOptions.push({
        label: "Select Default Contact Type",
        value: "0"
      });

      this.repairShoprModel.RepairShoprDefaultContactType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultContactTypeOptions.push({
          label: item.ContactType,
          value: item.ContactTypeID
        });
      });

      if (this.repairShoprModel.RepairShoprAPIKey.Text != "")
        this.repairShoprModel.RepairShoprAPIKey.Text = "********";

      this.repairShoprForm.patchValue({
        repairShoprEnable: this.repairShoprModel.RepairShoprEnable.Value,
        repairShoprServer: this.repairShoprModel.RepairShoprServer.Text,
        repairShoprAPIKey: this.repairShoprModel.RepairShoprAPIKey.Text,
        repairShoprDefaultContactType: this.repairShoprModel.RepairShoprDefaultContactType.Value,
      });

      this.defaultContactType = this.repairShoprModel.RepairShoprDefaultContactType.Value.toString();      

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingRepairShoprError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getImportCustomerSetting() {
    try {
      this.loader.show();

      const response = await this.service.getImportCustomerSetting().toPromise();

      this.repairShoprImportCustomerModel = response;
      this.loadCustomerList();      

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingRepairShoprError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.repairShoprDeviceTypeMappingModel = response;

      this.deviceTypeOptions = [];
      this.deviceTypeOptions.push({
        label: "",
        value: "",
        selected: false
      });

      this.repairShoprDeviceTypeMappingModel.Dropdowns[0].DeviceTypes.forEach((item: DeviceType) => {
        this.deviceTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID,
          selected: item.Selected
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingDeviceTypeError'));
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
          RepairShoprServer: this.repairShoprForm.value.repairShoprServer,
          RepairShoprAPIKey: this.repairShoprForm.value.repairShoprAPIKey,
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message,"", {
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
          this.toastr.error(this.translate.instant('langTestRepairShoprError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestRepairShoprError'));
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
          RepairShoprEnable: this.repairShoprForm.value.repairShoprEnable,
          RepairShoprServer: this.repairShoprForm.value.repairShoprServer,
          RepairShoprAPIKey: this.repairShoprForm.value.repairShoprAPIKey,
          RepairShoprDefaultContactType: this.defaultContactType
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSaveRepairShoprError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSaveRepairShoprError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }



  public async importDevices() {
    try {
      this.loader.show();
      this.importDeviceResponse = ""
      const response = await this.service.importDevices().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importDeviceResponse = response.Message;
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
          this.toastr.error(this.translate.instant('langImportContactError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportContactError'));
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
          this.loadCustomerListResponse = response.Message + " " + moment(response.UpdatedOn).format('MM/DD/YY hh:mm:ss A');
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

    if (this.repairShoprImportCustomerModel.CustomerDisplayType.Value == "") {
      this.customerList = [];
      return;
    }

    if (isFilter) {
      if (this.repairShoprImportCustomerModel.CustomerFilterValue.Text == null ||
        this.repairShoprImportCustomerModel.CustomerFilterValue.Text == "")
        return;
    }

    

    const data = {
      Data: {
        CustomerDisplayType: this.repairShoprImportCustomerModel.CustomerDisplayType.Value,
        CustomerFilterValue: this.repairShoprImportCustomerModel.CustomerFilterValue.Text,
        CustomerFilterType: this.repairShoprImportCustomerModel.CustomerFilterType.Value
      }
    };

    if ($event) {
      if (isFilter) {
        data.Data.CustomerFilterType = $event.target.options[$event.target.options.selectedIndex].value;
      }
      else
        data.Data.CustomerDisplayType = $event.target.options[$event.target.options.selectedIndex].value;
    }

    try {
      this.customerList = [];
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
        })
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

  public filerCustomers() {
    this.debounce();
  }
  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=RepairShopr');
  }
}

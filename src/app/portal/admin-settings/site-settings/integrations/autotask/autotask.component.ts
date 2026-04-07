import { Component, Input, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AutoTaskService } from './service/autotask.service';
import {
  AutoTaskModel, RadioOption,
  ContactTypeRadioOption,
  AutoTaskConfigurationMappingModel,
  DefaultProductCategory,
  DefaultMaterialCode,
  Dropdown,
  ObjectType,
  ConfigurationMappingOptions,
  ConfigurationType,
  DeviceType,
  MaterialCode,
  ProductCategory,
  AutotaskOneWaySyncOptionsModel,
  AutotaskTwoWaySyncOptionsModel,
  AutoTaskLiveLinkModel,
  AutotaskImportCustomerSettingsModel

} from './models/response/autotask-model';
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
import { IframeModalomponent } from '../../../../../shared/iframe-modal/iframe-modal.component';
import { AppConfig } from '../../../../../app.config';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { SharedService } from '../../../../../shared/shared.service';
import { ResyncCompanyItemModel, ResyncCompanyListModel } from '../connectwise/models/response/connectwise-model';

declare let moment: any;

@Component({
  selector: 'app-integration-autotask',
  templateUrl: './autotask.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AutoTaskComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  autoTaskModel: AutoTaskModel;

  public configurationMappingOptions: ConfigurationMappingOptions[] = [];
  configurationMappingsModel: AutoTaskConfigurationMappingModel;
  oneWaySyncOptionsModel: AutotaskOneWaySyncOptionsModel;
  twoWaySyncOptionsModel: AutotaskTwoWaySyncOptionsModel;
  autoTaskLiveLinkModel: AutoTaskLiveLinkModel;
  autotaskImportCustomerSettingsModel: AutotaskImportCustomerSettingsModel;

  autoTaskForm: UntypedFormGroup;

  selectedCustomerImportList: any[] = [];
  selectedCustomerImporCount: number = 0;

  siteOptionsModel: any = null;
  public atSiteSyncOptions: any[] = [];
  public atSiteInactiveSyncOptions: any[] = [];


  public configurationMappingGroup: UntypedFormGroup;

  public defaultContactTypeOptions: any[] = [];
  public atDoNotSyncDisabledContactOptions: any[] = [];
  public apiVersionOptions: any[] = [];
  public deviceTypeOptions: any[] = [];
  public oneWaySyncOptions: any[] = [];
  public OverWriteModeOptions: any[] = [];
  public twoWaySyncAutoTaskCompaniesOptions: any[] = [];
  public customerDisplayTypeOptions: any[] = [];
  importDeviceResponse: string = "";
  importContactResponse: string = "";



  objectTypeList: any[] = [];
  defaultMaterialCodeList: any[];
  defautlProductCategoryList: any[];
  atUpdateTagField: boolean = false;
  aTUpdateATUseRmmFieldsForEmpty: boolean = false;
  aTUpdateFriendlyDeviceName: boolean = false;
  aTUseRawDescriptionUpdate: boolean = false;
  aTUpdateATSyncInactiveAssets: boolean = false;

  defaultContactType: string = "";

  public configurationFilled: boolean = false;
  atDoNotSyncDisabledContacts: any = "";
  autoTaskDefaultContactType: any = "";

  get autoTaskEnable(): AbstractControl { return this.autoTaskForm.get('autoTaskEnable'); }
  get autoTaskAPIVersion(): AbstractControl { return this.autoTaskForm.get('autoTaskAPIVersion'); }
  get autoTaskURL(): AbstractControl { return this.autoTaskForm.get('autoTaskURL'); }
  get autoTaskUser(): AbstractControl { return this.autoTaskForm.get('autoTaskUser'); }
  get autoTaskPassword(): AbstractControl { return this.autoTaskForm.get('autoTaskPassword'); }
  get AutotaskUpdateCompanyType(): AbstractControl { return this.autoTaskForm.get('AutotaskUpdateCompanyType'); }
  //get autoTaskDefaultContactType(): AbstractControl { return this.autoTaskForm.get('autoTaskDefaultContactType'); }
  get autoTaskTestText(): AbstractControl { return this.autoTaskForm.get('autoTaskTestText'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  configurationMappingPostData: any
  syncOptionsPostData: any

  loadCustomerListResponse: string = "";
  importCustomerResponse: string = "";
  customerList: any[] = [];
  displayCustomerResponse: any;
  importCustomerDisabled: boolean = false;

  contactOptionsModel: any;
  kbOptionsModel: any;
  @Input() showOnlyImportTab: boolean = false;
  showLogs: boolean = false;
  baseURL: any;
  current_user: any;
  resyncCompanyListModel: ResyncCompanyListModel;
  resyncCompanyItemModel: ResyncCompanyItemModel
  resyncCompanyCount: number = 0;
  resyncProcessItems: any[] = [];
  resyncProcessItemCount: number = 0;
  ATDoNotSyncDisabledKBsOptions: any[] = [];
  ATKBDefaultCategoryOptions: any[] = [];
  ATKBDefaultPublishOptions: any[] = [];
  ATKBDefaultPortalCategoryOptions: any[] = [];
  constructor(
    private service: AutoTaskService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    protected utilities: Utilities,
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
    this.autoTaskForm = this.fb.group({
      autoTaskEnable: ['', Validators.required],
      AutotaskUpdateCompanyType: ['', Validators.required],
      autoTaskAPIVersion: ['', Validators.required],
      autoTaskURL: ['', Validators.required],
      autoTaskUser: ['', Validators.required],
      autoTaskPassword: ['', Validators.required],
      //autoTaskDefaultContactType: ['', Validators.required],
      autoTaskTestText: [''],
    });

    this.configurationMappingGroup = this.fb.group({});

    this.getSetting();
  }

  public async getSetting() {
    try {
      this.loader.show();

      const response = await this.service.getSetting().toPromise();

      this.sharedService.setAdminSettingsTitle(response, "");

      this.autoTaskModel = response;

      this.apiVersionOptions = [];
      this.autoTaskModel.AutotaskAPIVersion.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.apiVersionOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      if (this.autoTaskModel.AutotaskPassword.Text != "")
        this.autoTaskModel.AutotaskPassword.Text = "********";

      if (this.autoTaskModel.AutotaskAPIVersion.Value &&
        this.autoTaskModel.AutotaskPassword.Text &&
        this.autoTaskModel.AutotaskUser.Text &&
        this.autoTaskModel.AutotaskURL.Text
      ) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

      //var autoTaskDefaultContactTypeValue = this.autoTaskModel.AutotaskDefaultContactType.Value.toString();
      //if (autoTaskDefaultContactTypeValue == "0")
      //  autoTaskDefaultContactTypeValue = "";

      var autoTaskAPIVersion = this.autoTaskModel.AutotaskAPIVersion.Value.toString();
      if (autoTaskAPIVersion == "")
        autoTaskAPIVersion = this.apiVersionOptions[0].value;

      this.autoTaskForm.patchValue({
        autoTaskEnable: this.autoTaskModel.AutotaskEnable.Value,
        AutotaskUpdateCompanyType: this.autoTaskModel.AutotaskUpdateCompanyType.Value,
        autoTaskAPIVersion: this.apiVersionOptions.find(i => i.value === autoTaskAPIVersion).value,
        autoTaskURL: this.autoTaskModel.AutotaskURL.Text,
        autoTaskUser: this.autoTaskModel.AutotaskUser.Text,
        autoTaskPassword: this.autoTaskModel.AutotaskPassword.Text,
        //autoTaskDefaultContactType: this.defaultContactTypeOptions.find(i => i.value === autoTaskDefaultContactTypeValue).value,
        autoTaskTestText: this.autoTaskModel.AutotaskTestText.Text
      });

      if (this.showOnlyImportTab)
        this.getAutotaskImportCustomerSetting();

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingAutoTaskError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async testSetting() {
    try {
      if (this.autoTaskForm.value.autoTaskTestText == "") {
        this.toastr.error(this.translate.instant('langEnterAutoTaskCompanyToFind'));
        return;
      }

      this.loader.show();
      const data = {
        Data: {
          AutotaskAPIVersion: this.autoTaskForm.value.autoTaskAPIVersion,
          AutotaskURL: this.autoTaskForm.value.autoTaskURL,
          AutotaskUser: this.autoTaskForm.value.autoTaskUser,
          AutotaskPassword: this.autoTaskForm.value.autoTaskPassword,
          AutotaskAccount: this.autoTaskForm.value.autoTaskTestText
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message, "", {
            timeOut: 4000,
          });
        } else if (response.Success === false) {
          const html = Helpers.getMessageFromIntegrationTestingResponse(response);
          this.modals.enqueue({
            icon: 'error',
            title: "Error",
            html
          }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
        } else {
          this.toastr.error(this.translate.instant('langTestingAutoTaskError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestingAutoTaskError'));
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
          AutotaskEnable: this.autoTaskForm.value.autoTaskEnable,
          AutotaskAPIVersion: this.autoTaskForm.value.autoTaskAPIVersion,
          AutotaskURL: this.autoTaskForm.value.autoTaskURL,
          AutotaskUser: this.autoTaskForm.value.autoTaskUser,
          AutotaskPassword: this.autoTaskForm.value.autoTaskPassword,
          AutotaskUpdateCompanyType: this.autoTaskForm.value.AutotaskUpdateCompanyType
          //AutotaskDefaultContactType: this.autoTaskForm.value.autoTaskDefaultContactType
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
          this.toastr.error(this.translate.instant('langSavingAutoTaskError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingAutoTaskError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public getConfigurationMappings() {
    this.configurationMappingsModel = null;
    this.loader.show();
    this.service.getConfigurationMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingConfigMappingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.configurationMappingGroup = this.fb.group({});
        this.configurationMappingsModel = response;

        this.objectTypeList = [];

        this.configurationMappingsModel.Dropdowns[0].ObjectTypes.forEach((item: ObjectType) => {
          this.objectTypeList.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.defaultMaterialCodeList = [];

        this.configurationMappingsModel.DefaultMaterialCode.MaterialCodes.forEach((item: MaterialCode) => {
          this.defaultMaterialCodeList.push({
            label: item.ProductName,
            value: item.ProductCode
          });
        });

        this.defautlProductCategoryList = [];

        if (this.configurationMappingsModel.ATUpdateTagField.Value != 0)
          this.atUpdateTagField = true;

        if (this.configurationMappingsModel.ATUpdateFriendlyDeviceName.Value != 0)
          this.aTUpdateFriendlyDeviceName = true;

        if (this.configurationMappingsModel.ATUpdateATUseRmmFieldsForEmpty.Value != 0)
          this.aTUpdateATUseRmmFieldsForEmpty = true;

        if (this.configurationMappingsModel.ATUseRawDescriptionUpdate.Value != 0)
          this.aTUseRawDescriptionUpdate = true;


        if (this.configurationMappingsModel['ATUpdateATSyncInactiveAssets'].Value != 0)
          this.aTUpdateATSyncInactiveAssets = true;

        this.configurationMappingsModel.DefaultProductCategory.ProductCategories.forEach((item: ProductCategory) => {
          this.defautlProductCategoryList.push({
            label: item.CategoryName,
            value: item.CategoryId
          });
        });

        this.configurationMappingsModel.ForeignTypes.forEach(item => {
          item.ForeignTypeID = item.ForeignTypeID.toString();
          item.ObjectTypeID = item.ObjectTypeID.toString();
          item.ObjectType = item.ObjectType.toString();

          this.configurationMappingGroup.addControl(item.ForeignTypeID.toString(), this.fb.group({
            objectType: item.ObjectType,
            objectTypeID: item.ObjectTypeID === '0' ? '' : item.ObjectTypeID,
          }));

          this.configurationMappingOptions.push({
            ForeignTypeID: item.ForeignTypeID.toString(),
            options: this.getObjectOptionsByObjectType(item.ObjectType)
          });
        });
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingSiteMappingError'));
      throw error;
    });
  }

  private getObjectOptionsByObjectType(objectType: string): PrimeOption[] {
    const result: PrimeOption[] = [];

    result.push({
      label: "",
      value: ""
    });

    if (objectType == "Device") {
      this.configurationMappingsModel.Dropdowns[1].DeviceTypes.forEach((item: DeviceType) => {
        result.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID
        });
      });
    }
    else if (objectType == "ConfigItem") {
      this.configurationMappingsModel.Dropdowns[2].ConfigurationTypes.forEach((item: ConfigurationType) => {
        result.push({
          label: item.citName,
          value: item.ConfigObjectTypeID
        });
      });
    }

    return result;
  }

  public getObjectOptionsByForeignTypeID(foreignTypeID: number): PrimeOption[] {
    return this.configurationMappingOptions.find(so => so.ForeignTypeID === foreignTypeID.toString()).options;
  }

  public onConfigurationObjectTypeChange(event, foreignTypeID: number) {
    const index = this.configurationMappingOptions.findIndex(so => so.ForeignTypeID === foreignTypeID.toString());
    this.configurationMappingOptions[index].options = this.getObjectOptionsByObjectType(event.value);

    this.configurationMappingGroup.patchValue({
      [foreignTypeID]: {
        objectType: event.value,
        objectTypeID: this.configurationMappingOptions[index].options[0].value
      }
    });
  }

  public async updateConfigurationMapping(itemType: string, itemValue) {
    try {
      if (itemType == "")
        if (this.configurationMappingPostData.value[itemValue].objectType === '' || this.configurationMappingPostData.value[itemValue].objectTypeID === '') {
          return;
        }

      this.loader.show();

      this.configurationMappingPostData = {};
      switch (itemType) {
        case "ATConfigObject":
          this.configurationMappingPostData = {
            ItemType: itemType,
            Data: {
              ForeignTypeID: itemValue,
              ObjectType: this.configurationMappingGroup.value[itemValue].objectType,
              ObjectTypeID: this.configurationMappingGroup.value[itemValue].objectTypeID,
            }
          };
          break;
        case "ATTagField":
        case "ATFriendlyDeviceName":
        case "ATUseRmmFieldsForEmpty":
        case "ATUseRawDescription":
        case "ATSyncInactiveAssets":
          this.configurationMappingPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.target.checked
            }
          };
          break;
        case "ATUseRawDescription":
          this.configurationMappingPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.target.checked
            }
          };
          break;
        case "ATConfigDefaultMaterial":
          this.configurationMappingPostData = {
            ItemType: itemType,
            Data: {
              DefaultMaterialCode: itemValue.value
            }
          };
          break;
        case "ATConfigDefaultCategory":
          this.configurationMappingPostData = {
            ItemType: itemType,
            Data: {
              ATConfigDefaultCategoryID: itemValue.value
            }
          };
          break;
      }

      const response = await this.service.updateConfigurationMapping(this.configurationMappingPostData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingConfigError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingConfigError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public getOneWaySyncOptions() {
    this.oneWaySyncOptionsModel = null;
    this.loader.show();
    this.service.getOneWaySyncOptions().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingOneWaySyncError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {

        response.TwowaySelect = response["2waySelect"];

        this.oneWaySyncOptionsModel = response;

        this.oneWaySyncOptions = [];
        this.OverWriteModeOptions = [];

        this.twoWaySyncAutoTaskCompaniesOptions = [];

        this.oneWaySyncOptionsModel.TwowaySelect.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.twoWaySyncAutoTaskCompaniesOptions.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.oneWaySyncOptionsModel.ATConfigOverwrite.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.oneWaySyncOptions.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.oneWaySyncOptionsModel.ATOverwriteMode.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.OverWriteModeOptions.push({
            label: item.Text,
            value: item.Value
          });
        });
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingOneWaySyncError'));
      throw error;
    });
  }

  public async updateAutoTaskOneSyncOption(itemType: string, itemValue) {
    try {

      this.loader.show();
      this.syncOptionsPostData = {};
      switch (itemType) {
        case "ATConfigOverwrite":
          this.syncOptionsPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.value
            }
          };
          break;
        case "ATOverwriteMode":
          this.syncOptionsPostData = {
            ItemType: 'ATConfigOverwriteMode',
            Data: {
              Value: itemValue.value
            }
          };
          break;
        case "ATDeleteUnexistingObjects":
          this.syncOptionsPostData = {
            ItemType: 'ATDeleteUnexistingObjects',
            Data: {
              Value: itemValue.target.checked
            }
          };
          break;
        //case "ATSyncNewCompanies":
        //  this.syncOptionsPostData = {
        //    ItemType: itemType,
        //    Data: {
        //      Value: itemValue.checked
        //    }
        //  };
        //  break;
      }

      const response = await this.service.updateSyncOptions(this.syncOptionsPostData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingOneWaySyncError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingOneWaySyncError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public getTwoWaySyncOptions() {
    this.twoWaySyncOptionsModel = null;
    this.loader.show();
    this.service.getTwoWaySyncOptions().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingTwoWaySyncError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.twoWaySyncOptionsModel = response;
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingTwoWaySyncError'));
      throw error;
    });
  }

  public async updateTwoWaySyncOptions(itemType: string, itemValue) {
    try {

      this.loader.show();

      this.syncOptionsPostData = {};
      switch (itemType) {
        case "ATImportCompaniesTW":
          this.syncOptionsPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.value
            }
          };
          break;
        default:
          this.syncOptionsPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.target.checked
            }
          };
          break;
      }

      const response = await this.service.updateSyncOptions(this.syncOptionsPostData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingTwoWaySyncError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingTwoWaySyncError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public getAutoTaskLiveLinks() {
    this.autoTaskLiveLinkModel = null;
    this.loader.show();
    this.service.getAutoTaskLiveLinks().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingLiveLinkError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.autoTaskLiveLinkModel = response;
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingLiveLinkError'));
      throw error;
    });
  }

  copyToClipBoard(value) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langLiveLinkCopied'));
    else
      this.toastr.error('Error while copying live link');
  }

  public getAutotaskImportCustomerSetting() {
    this.autotaskImportCustomerSettingsModel = null;
    this.loader.show();
    this.service.getAutotaskImportCustomerSetting().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingImportCustomerSettingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {

        this.autotaskImportCustomerSettingsModel = response;

        if (response.hasOwnProperty("UpdatedOn"))
          this.loadCustomerListResponse = "Account list last updated:" + " " + moment(response.UpdatedOn).format('MM/DD/YY hh:mm:ss A');
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingImportCustomerSettingError'));
      throw error;
    });
  }

  public async loadCustomerList() {
    try {
      this.loader.show();
      this.importContactResponse = "";
      const response = await this.service.loadCustomerList().toPromise();

      if (response) {
        if (response.Success === true) {
          if (response.hasOwnProperty("UpdatedOn"))
            this.loadCustomerListResponse = "Account list last updated:" + " " + moment(response.UpdatedOn).format('MM/DD/YY hh:mm:ss A');

          //this.loadCustomerListResponse = response.Message.replace("--upd_date--", moment(response.UpdatedOn).format('MM/DD/YY hh:mm:ss A'));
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
    this.displayCustomerResponse = null;
    this.customerList = [];
    this.importCustomerDisabled = false;
    if (this.autotaskImportCustomerSettingsModel.CustomerDisplayType.Value != "") {
      try {
        this.loader.show();
        const response = await this.service.getCustomers(this.autotaskImportCustomerSettingsModel.CustomerDisplayType.Value).toPromise();

        if (response) {
          if (response.Customers) {
            this.displayCustomerResponse = response;
            if (this.displayCustomerResponse.ImportDisabled)
              this.importCustomerDisabled = this.displayCustomerResponse.ImportDisabled;
            else
              this.importCustomerDisabled = false;
            if (response.Customers.length > 0) {
              var items = [];
              response.Customers.forEach((item: any, index) => {

                if (index != 0 && index % 4 == 0) {
                  this.customerList.push(items);
                  items = [];
                }

                items.push({
                  ClientName: item.ClientName,
                  ClientID: item.ClientID,
                  Selected: false,
                  ProcessStatus: "",
                  Error: "",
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
        }
      } catch (error) {
        this.toastr.error(this.translate.instant('langCutomerListDisplayError'));
        throw error;
      } finally {
        this.loader.hide();
      }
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
      var item = this.selectedCustomerImportList[this.selectedCustomerImporCount]
      item.ProcessStatus = "STARTED";

      const data = {
        Data: {
          Company: item.ClientImportValue
        }
      };

      const response = await this.service.importCustomers(data).toPromise();

      if (response) {
        item.ProcessStatus = "COMPLETED";
        if (response.Status === true) {
          item.Selected = false;
          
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
          if (item.Selected && !item.ClientMapped && item.ProcessStatus != "COMPLETED") {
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

  onDeleteUnexistingObjectsChange(event: any) {

  }

  public getContactOptions() {
    this.contactOptionsModel = null;
    this.loader.show();
    this.service.getContactOptions().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingContactOptionError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.contactOptionsModel = response;

        this.defaultContactTypeOptions = [];
        this.defaultContactTypeOptions.push({
          label: "Select Default Contact Type",
          value: ""
        });

        this.contactOptionsModel.AutotaskDefaultContactType.Options[0].RadioOptions.forEach((item: ContactTypeRadioOption) => {
          this.defaultContactTypeOptions.push({
            label: item.ContactType,
            value: item.ContactTypeID
          });

          if (item.Selected)
            this.autoTaskDefaultContactType = item.ContactTypeID;

        });

        this.atDoNotSyncDisabledContactOptions = [];

        this.contactOptionsModel.ATDoNotSyncDisabledContacts.Options[0].RadioOptions.forEach((item: any) => {
          this.atDoNotSyncDisabledContactOptions.push({
            label: item.Text,
            value: item.Value
          });

          if (item.Selected)
            this.atDoNotSyncDisabledContacts = item.Value;
        });
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingContactOptionError'));
      throw error;
    });
  }

  async updateContactOptions(type, itemValue) {
    if (itemValue) {
      var model = {
        ItemType: type,
        Data: {
          Value: itemValue.value
        }
      };

      try {
        this.loader.show();
        this.importContactResponse = "";
        const response = await this.service.updateContactOptions(model).toPromise();

        if (response) {
          if (response.Success === true) {
            this.toastr.success(response.Message);
          } else if (response.Success === false) {
            this.toastr.error(response.Message);
          } else {
            this.toastr.error(this.translate.instant('langUpdateContactOptionError'));
            console.log('response: ', response);
          }
        }
      } catch (error) {
        this.toastr.error(this.translate.instant('langUpdateContactOptionError'));
        throw error;
      } finally {
        this.loader.hide();
      }
    }
  }

  getAutoTaskSiteOptions() {
    this.siteOptionsModel = null;
    this.loader.show();
    this.service.getAutoTaskSiteOptions().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingSiteOptionError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.siteOptionsModel = response;

        this.atSiteSyncOptions = [];
        this.atSiteInactiveSyncOptions = [];

        this.siteOptionsModel.ATSingleSitesMerging.Value = (this.siteOptionsModel.ATSingleSitesMerging.Value.toLowerCase() === 'true');

        this.siteOptionsModel.ATSitesInactiveSync.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.atSiteInactiveSyncOptions.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.siteOptionsModel.ATSitesSync.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.atSiteSyncOptions.push({
            label: item.Text,
            value: item.Value
          });
        });

      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingSiteOptionError'));
      throw error;
    });
  }

  public async updateSiteSyncOptions(itemType: string, itemValue) {
    try {

      console.log(itemValue);
      this.loader.show();

      this.syncOptionsPostData = {};

      switch (itemType) {
        case "ATSingleSitesMerging":
          this.syncOptionsPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.target.checked
            }
          };
          break;
        default:
          this.syncOptionsPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.value
            }
          };
          break;
      }

      const response = await this.service.updateSiteSyncOptions(this.syncOptionsPostData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingSiteSyncOptionError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingSiteSyncOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  showLog() {
    this.iframeModal.show(this.baseURL +'/support/?rID=Sync&Item=AutoTask');
  }


  public async getResyncCompanyList() {

    try {
      this.loader.show();

      this.resyncCompanyListModel = null;
      this.resyncCompanyCount = 0;
      const response = await this.service.getResyncCompanyList().toPromise();

      this.resyncCompanyListModel = response;
      this.resyncCompanyListModel.Companies.forEach((item: any, index) => {
        item.Error = "";
        item.Available = 0;
        item.Count = 0;
        item.ProgressTitle = "";
        item.ProcessStatus = "";
      });

      this.doResyncCompany();

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingResyncCompanyListError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
  public async doResyncCompany() {
    var self = this;
    this.resyncProcessItems = [];
    this.resyncProcessItemCount = 0;
    if (this.resyncCompanyCount < this.resyncCompanyListModel.Companies.length) {
      var resyncCompany = this.resyncCompanyListModel.Companies[this.resyncCompanyCount]
      resyncCompany.ProcessStatus = "STARTED";
      const response = await this.service.getResyncCompany(resyncCompany.ForeignClientID).toPromise();

      if (response) {
        if (response.Success === true) {

          this.resyncCompanyItemModel = response;

          resyncCompany.Count = resyncCompany.Count;

          if (this.resyncCompanyItemModel.Company)
            resyncCompany.Count = resyncCompany.Count + this.resyncCompanyItemModel.Company.length;

          if (this.resyncCompanyItemModel.Contacts)
            resyncCompany.Count = resyncCompany.Count + this.resyncCompanyItemModel.Contacts.length;

          if (this.resyncCompanyItemModel.Configurations)
            resyncCompany.Count = resyncCompany.Count + this.resyncCompanyItemModel.Configurations.length;

          if (this.resyncCompanyItemModel.Agreements)
            resyncCompany.Count = resyncCompany.Count + this.resyncCompanyItemModel.Agreements.length;

          if (this.resyncCompanyItemModel.Sites)
            resyncCompany.Count = resyncCompany.Count + this.resyncCompanyItemModel.Sites.length;

          var pushResyncProcessItem = function (item) {
            self.resyncProcessItems.push({
              resyncCompany: resyncCompany,
              caption: item.caption,
              name: item.name,
              data: {
                ItemType: item.type,
                ItemID: item.id,
                Data: {
                  ClientID: item.clientId
                }
              }
            })
          }

          if (this.resyncCompanyItemModel.Company) {
            this.resyncCompanyItemModel.Company.forEach((item: any, index) => {
              pushResyncProcessItem(item);
            });
          }

          if (this.resyncCompanyItemModel.Contacts) {
            this.resyncCompanyItemModel.Contacts.forEach((item: any, index) => {
              pushResyncProcessItem(item);
            });
          }

          if (this.resyncCompanyItemModel.Configurations) {
            this.resyncCompanyItemModel.Configurations.forEach((item: any, index) => {
              pushResyncProcessItem(item);
            });
          }

          if (this.resyncCompanyItemModel.Agreements) {
            this.resyncCompanyItemModel.Agreements.forEach((item: any, index) => {
              pushResyncProcessItem(item);
            });
          }

          if (this.resyncCompanyItemModel.Sites) {
            this.resyncCompanyItemModel.Sites.forEach((item: any, index) => {
              pushResyncProcessItem(item);
            });
          }
        } else if (response.Success === false) {
          this.toastr.error(response.Message);

        } else {
          this.toastr.error(response.Message);
        }

        if (this.resyncProcessItems.length == 0)
          resyncCompany.Available = 100;

        this.doResyncCompanyItem();

      }
    }
  }

  public async doResyncCompanyItem() {
    var item = null;
    var self = this;
    try {

      var doProcessNext = function () {
        if (item != null) {
          item.resyncCompany.Available = Math.ceil(item.resyncCompany.Available + (100 / item.resyncCompany.Count));
          if (item.resyncCompany.Available > 100)
            item.resyncCompany.Available = 100;
        }

        self.resyncProcessItemCount++;
        self.doResyncCompanyItem();
      }

      if (this.resyncProcessItemCount < this.resyncProcessItems.length) {
        item = this.resyncProcessItems[this.resyncProcessItemCount]
        item.resyncCompany.ProgressTitle = item.caption + " : " + item.name;
        const response = await this.service.resyncCompanyItem(item.data).toPromise();

        if (response) {
          if (response.Status === true) {
            item.resyncCompany.ProcessStatus = "COMPLETED";
          } else if (response.Status === false) {
            item.resyncCompany.Error += response.Message + "<br>";
          } else {
            item.resyncCompany.Error += response.Message + "<br>";
          }
        }

        doProcessNext();
      }
      else {
        this.resyncCompanyCount++;
        this.doResyncCompany();
      }
    }
    catch (error) {
      item.resyncCompany.Error += "Error while process " + item.caption + " : " + item.name + "<br>";
      doProcessNext();
    }
  }

  public getKBOptions() {
    this.kbOptionsModel = null;
    this.loader.show();
    this.service.getKBOptions().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingKBOptionError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.kbOptionsModel = response;

        this.ATDoNotSyncDisabledKBsOptions = [];
        this.kbOptionsModel.ATDoNotSyncDisabledKBs.Options[0].RadioOptions.forEach((item) => {
          this.ATDoNotSyncDisabledKBsOptions.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.ATKBDefaultCategoryOptions = [];
        this.kbOptionsModel.ATKBDefaultCategory.Options[0].RadioOptions.forEach((item) => {
          this.ATKBDefaultCategoryOptions.push({
            label: item.Text,
            value: item.Value
          });

        });


        this.ATKBDefaultPublishOptions = [];
        this.kbOptionsModel.ATKBDefaultPublish.Options[0].RadioOptions.forEach((item) => {
          this.ATKBDefaultPublishOptions.push({
            label: item.Text,
            value: item.Value
          });
        });


        if (this.kbOptionsModel && this.kbOptionsModel.ATKBDefaultPortalCategory) {
          this.ATKBDefaultPortalCategoryOptions = [];
          this.kbOptionsModel.ATKBDefaultPortalCategory.Options[0].RadioOptions.forEach((item) => {
            this.ATKBDefaultPortalCategoryOptions.push({
              label: item.KBCategoryName,
              value: item.KBCategoryID
            });
          });
        }
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingKBOptionError'));
      throw error;
    });
  }

  public async updateKBSyncOptions(itemType: string, itemValue) {
    try {
      this.loader.show();
      switch (itemType) {
        case "ATKBDefaultCategory":
        case "ATKBDefaultPublish":
        case "ATDoNotSyncDisabledKBs":
        case "ATKBDefaultPortalCategory":
          this.syncOptionsPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.value
            }
          };
          break;
        default:
          this.syncOptionsPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.target.checked
            }
          };
          break;
      }

      const response = await this.service.updateKbSyncOptions(this.syncOptionsPostData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingKBSyncOptionError'));
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingKBSyncOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

}

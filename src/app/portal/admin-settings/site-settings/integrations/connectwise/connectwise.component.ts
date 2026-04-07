import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild, Input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ConnectWiseService } from './service/connectwise.service';
import { Observable } from 'rxjs';
import {
  ConnectWiseModel,
  ConnectwiseCallbackAPIURLsModel,
  ConnectWiseOneWaySyncModel,
  ConnectWiseTwoWaySyncModel,
  CWContactTypeRadioOption,
  ContactOptionsModel,
  Dropdown,
  ConfigurationMappingsModel,
  MappingAgreementType,
  MappingConfigurationType,
  AgreementOptionsModel,
  RadioOption,
  SiteOptionsModel,
  DisplayCompaniesModel,
  RadioOptionCustomerDisplayType,
  ConfigurationMappingOptions,
  MappingDeviceType,
  ResyncCompanyListModel,
  ResyncCompanyItemModel,
  CWKBTypeRadioOption,
  CWKBSubTypeRadioOption,
  KBOptionsModel

} from './models/response/connectwise-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';

import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';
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
  selector: 'app-integration-connectwise',
  templateUrl: './connectwise.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ConnectWiseComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  connectWiseModel: ConnectWiseModel;
  connectwiseCallbackAPIURLsModel: ConnectwiseCallbackAPIURLsModel;
  connectWiseOneWaySyncModel: ConnectWiseOneWaySyncModel;
  connectWiseTwoWaySyncModel: ConnectWiseTwoWaySyncModel;
  contactOptionsModel: ContactOptionsModel;
  configurationMappingsModel: ConfigurationMappingsModel;
  agreementOptionsModel: AgreementOptionsModel;
  siteOptionsModel: SiteOptionsModel;
  displayCompaniesModel: DisplayCompaniesModel;
  resyncCompanyListModel: ResyncCompanyListModel;
  resyncCompanyItemModel: ResyncCompanyItemModel
  kbOptionsModel: KBOptionsModel;
  connectWiseForm: UntypedFormGroup;

  callBackAPIURLS: any[] = [];

  public defaultActiveStatusOptions: any[] = [];
  public defaultInActiveStatusOptions: any[] = [];

  public oneWaySyncOptions: any[] = [];
  public emptyValuesBehaviorOptions: any[] = [];
  public CWCheckBeforeEditOptions: any[] = [];

  public syncInActiveSiteOptions: any[] = [];
  public syncDeletedFilesOptions: any[] = [];

  public companiesFilterByOptions: any[] = [];
  public companyTypeOptions: any[] = [];
  public companyStatusOptions: any[] = [];
  public companyNameOptions: any[] = [];
  public territoryOptions: any[] = [];

  get CWEnable(): AbstractControl { return this.connectWiseForm.get('CWWeb'); }
  get CWWeb(): AbstractControl { return this.connectWiseForm.get('CWWeb'); }
  get CWCompany(): AbstractControl { return this.connectWiseForm.get('CWCompany'); }
  //get CWUser(): AbstractControl { return this.connectWiseForm.get('CWUser'); }
  //get CWPassword(): AbstractControl { return this.connectWiseForm.get('CWPassword'); }
  get CWAuthPublicKey(): AbstractControl { return this.connectWiseForm.get('CWAuthPublicKey'); }
  get CWAuthPrivateKey(): AbstractControl { return this.connectWiseForm.get('CWAuthPrivateKey'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;
  postData: any
  public defaultContactTypeOptions: any[] = [];
  public inactiveContactOptions: any[] = [];

  customerList: any[] = [];

  selectedCustomerImportList: any[] = [];
  selectedCustomerImportCount: number = 0;

  inActiveConfigurationOptions: any[] = [];

  public configurationMappingOptions: ConfigurationMappingOptions[] = [];
  configurationMappingPostData: any;
  public configurationMappingGroup: UntypedFormGroup;
  objectTypeList: any[] = [];
  dhcpList: any[] = [];

  resyncCompanyCount: number = 0;
  resyncProcessItems: any[] = [];
  resyncProcessItemCount: number = 0;

  @Input() showOnlyImportTab: boolean = false;
  baseURL: any;
  current_user: any;

  public CWKBCategorys: any[] = [];
  public CWKBSubCategorys: any[] = [];
  CWKBSubCategoryID: any;

  isProcess: any = false;
  constructor(
    private service: ConnectWiseService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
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
    this.connectWiseForm = this.fb.group({
      CWEnable: ['', Validators.required],
      CWWeb: ['', Validators.required],
      CWCompany: ['', Validators.required],
      //CWUser: ['', Validators.required],
      //CWPassword: ['', Validators.required],
      CWAuthPublicKey: ['', Validators.required],
      CWAuthPrivateKey: ['', Validators.required]
    });

    this.configurationMappingGroup = this.fb.group({});

    this.getSetting();
  }

  ngAfterViewChecked() {
    //your code to update the model
    this.cdr.detectChanges();
  }

  public async getSetting() {
    try {
      this.loader.show();

      const response = await this.service.getSetting().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      this.connectWiseModel = response;

      if (this.connectWiseModel.CWPassword.Text != "")
        this.connectWiseModel.CWPassword.Text = "********";

      if (this.connectWiseModel.CWAuthPrivateKey.Text != "")
        this.connectWiseModel.CWAuthPrivateKey.Text = "********";

      this.connectWiseForm.patchValue({
        CWEnable: this.connectWiseModel.CWEnable.Value,
        CWWeb: this.connectWiseModel.CWWeb.Text,
        CWCompany: this.connectWiseModel.CWCompany.Text,
        //CWUser: this.connectWiseModel.CWUser.Text,
        //CWPassword: this.connectWiseModel.CWPassword.Text,
        CWAuthPublicKey: this.connectWiseModel.CWAuthPublicKey.Text,
        CWAuthPrivateKey: this.connectWiseModel.CWAuthPrivateKey.Text
      });

      if (this.connectWiseModel.CWWeb.Text &&
        //this.connectWiseModel.CWUser.Text &&
        //this.connectWiseModel.CWPassword.Text &&
        this.connectWiseModel.CWAuthPublicKey.Text &&
        this.connectWiseModel.CWAuthPrivateKey.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

      if (this.showOnlyImportTab)
        this.getDisplayCompaniesSettings();

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingConnectWiseError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }


  //public async testIntegrationURL() {
  //  try {
  //    this.loader.show();
  //    const data = {
  //      Data: {
  //        CWWeb: this.connectWiseForm.value.CWWeb,
  //        CWCompany: this.connectWiseForm.value.CWCompany,
  //        CWUser: this.connectWiseForm.value.CWUser,
  //        CWPassword: this.connectWiseForm.value.CWPassword
  //      }
  //    };

  //    const response = await this.service.testIntegrationURL(data).toPromise();

  //    if (response) {
  //      if (response.Success === true) {
  //        this.toastr.success(response.Message, "", {
  //          timeOut: 4000,
  //          enableHtml: true
  //        });
  //      } else if (response.Success === false) {
  //        this.toastr.error(response.Message, '', { enableHtml: true, timeOut: 5000 });
  //      } else {
  //        this.toastr.error(`Error while test ConnectWise Integration URL`);
  //        console.log('response: ', response);
  //      }
  //    }
  //  } catch (error) {
  //    this.toastr.error(`Error while test ConnectWise Integration URL`);
  //    throw error;
  //  } finally {
  //    this.loader.hide();
  //  }
  //}

  public async testKeyURL() {
    try {
      this.loader.show();
      const data = {
        Data: {
          CWWeb: this.connectWiseForm.value.CWWeb,
          CWCompany: this.connectWiseForm.value.CWCompany,
          CWAuthPublicKey: this.connectWiseForm.value.CWAuthPublicKey,
          CWAuthPrivateKey: this.connectWiseForm.value.CWAuthPrivateKey,
        }
      };

      const response = await this.service.testKeyURL(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message, "", {
            timeOut: 4000,
            enableHtml: true
          });
        } else if (response.Success === false) {
          const html = Helpers.getMessageFromIntegrationTestingResponse(response);
          this.modals.enqueue({
            icon: 'error',
            title: "Error",
            html
          }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
        } else {
          this.toastr.error(this.translate.instant('langTestConnectWiseKeyUrlError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestConnectWiseKeyUrlError'));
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
          CWEnable: this.connectWiseForm.value.CWEnable,
          CWWeb: this.connectWiseForm.value.CWWeb,
          CWCompany: this.connectWiseForm.value.CWCompany,
          //CWUser: this.connectWiseForm.value.CWUser,
          //CWPassword: this.connectWiseForm.value.CWPassword,
          CWAuthPublicKey: this.connectWiseForm.value.CWAuthPublicKey,
          CWAuthPrivateKey: this.connectWiseForm.value.CWAuthPrivateKey
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.connectWiseModel.CWEnable.Value = this.connectWiseForm.value.CWEnable;
          this.toastr.success(response.Message);
          this.configurationFilled = true;
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingConnectWiseError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingConnectWiseError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getConnectwiseCallbackAPIURLs(val) {
    try {
      if (val) {
        this.toastr.error(this.translate.instant('langPleaseEnableConnectWiseIntegration'));
        return
      }

      this.loader.show();

      this.connectwiseCallbackAPIURLsModel = null;

      const response = await this.service.getConnectwiseCallbackAPIURLs().toPromise();
      this.connectwiseCallbackAPIURLsModel = response;

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingConnectionWiseError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getOneWaySyncOptions() {
    this.connectWiseOneWaySyncModel = null;
    this.loader.show();
    this.service.getOneWaySyncOptions().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingOneWaySyncError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {

        this.connectWiseOneWaySyncModel = response;

        this.oneWaySyncOptions = [];
        this.emptyValuesBehaviorOptions = [];
        this.CWCheckBeforeEditOptions = [];
        this.connectWiseOneWaySyncModel.CWOverwrite.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.oneWaySyncOptions.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.connectWiseOneWaySyncModel.CWOverwriteMode.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.emptyValuesBehaviorOptions.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.connectWiseOneWaySyncModel.CWCheckBeforeEdit.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.CWCheckBeforeEditOptions.push({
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

  public async getTwoWaySyncOptions() {
    try {
      this.loader.show();

      this.connectWiseTwoWaySyncModel = null;

      const response = await this.service.getTwoWaySyncOptions().toPromise();

      this.connectWiseTwoWaySyncModel = response;

      this.defaultActiveStatusOptions = [];
      this.defaultInActiveStatusOptions = [];

      this.connectWiseTwoWaySyncModel.CWDefaultActiveStatus.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultActiveStatusOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.connectWiseTwoWaySyncModel.CWDefaultInActiveStatus.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultInActiveStatusOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingTwoWaySyncError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async updateOneWaySyncOptions(itemType: string, itemValue) {
    try {

      this.loader.show();

      this.postData = {
        ItemType: itemType,
        Data: {
          Value: ""
        }
      };

      if (itemType == "CWClientCreate")
        this.postData.Data.Value = itemValue.checked;
      else
        this.postData.Data.Value = itemValue.value;

      const response = await this.service.updateOneWaySyncOptions(this.postData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingSyncOptionError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingSyncOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async updateTwoWaySyncOptions(itemType: string, itemValue) {
    try {

      this.loader.show();

      this.postData = {};
      switch (itemType) {
        case "CWActiveStatus":
        case "CWInActiveStatus":
          this.postData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.value
            }
          };
          break;
        case "CWPushExistingAgreements":
        case "CWPushExistingConfigurations":
        case "CWPushExistingContacts":
        case "CWPushExistingDevices":
        case "CWPushExistingKBs":
          this.postData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.target.checked
            }
          };
          break;

        default:
          this.postData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.checked
            }
          };
          break;

      }

      const response = await this.service.updateTwoWaySyncOptions(this.postData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingSyncOptionError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingSyncOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getContactOptions() {
    try {
      this.loader.show();

      this.contactOptionsModel = null;

      const response = await this.service.getContactOptions().toPromise();

      this.contactOptionsModel = response;

      this.defaultContactTypeOptions = [];
      this.inactiveContactOptions = [];

      this.contactOptionsModel.CWContactTypeID.Options[0].RadioOptions.forEach((item: CWContactTypeRadioOption) => {
        this.defaultContactTypeOptions.push({
          label: item.ContactType,
          value: item.ContactTypeID
        });
      });

      this.contactOptionsModel.CWDoNotSyncDisabledContacts.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.inactiveContactOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingContactOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async updateContactOptions(itemType: string, itemValue, item: any = null) {
    try {

      this.loader.show();

      this.postData = {};
      switch (itemType) {
        case "CWDoNotSyncDisabledContacts":
        case "CWContactTypeID":
          this.postData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.value
            }
          };
          break;
        case "CWComType":
          this.postData = {
            ItemType: itemType,
            Data: {
              TypeValue: item.TypeValue,
              CWTypeValue: itemValue.target.value
            }
          };
          break;
      }

      const response = await this.service.updateContactOptions(this.postData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingContactOptionError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingContactOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getAgreementOptions() {
    try {
      this.loader.show();

      this.agreementOptionsModel = null;

      const response = await this.service.getAgreementOptions().toPromise();
      this.agreementOptionsModel = response;

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingAgreementOptioonError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  /**
   * Updates the options for the agreements section.
   * 
   * @param $event is the event associated with the checkbox change
   * @param type is the type to be saved
   */
  public async updateAgreementOptions($event, type: 'CWAgreementsSync' | 'CWAgreementsSyncExpired') {
    try {

      this.loader.show();

      this.postData = {
        ItemType: type,
        Data: {
          Value: $event.checked
        }
      };

      const response = await this.service.updateAgreementOptions(this.postData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingAgreementOptionError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingAgreementOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async importAgreement($event) {
    try {

      this.loader.show();

      const response = await this.service.importAgreement().toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langErrorImportAgreement'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorImportAgreement'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getSiteOptions() {

    try {
      this.loader.show();

      this.siteOptionsModel = null;

      const response = await this.service.getSiteOptions().toPromise();

      this.siteOptionsModel = response;

      this.syncDeletedFilesOptions = [];
      this.syncInActiveSiteOptions = [];

      this.siteOptionsModel.CWSitesDeletedSync.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.syncDeletedFilesOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.siteOptionsModel.CWSitesInactiveSync.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.syncInActiveSiteOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingSiteOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async updateSiteOptions(itemType, $event) {
    try {

      this.loader.show();

      this.postData = {
        ItemType: itemType,
        Data: {
          Value: $event.value
        }
      };

      const response = await this.service.updateSiteOptions(this.postData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingAgreementOptionError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingAgreementOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDisplayCompaniesSettings() {

    try {
      this.loader.show();

      this.displayCompaniesModel = null;

      const response = await this.service.getDisplayCompaniesSettings().toPromise();

      this.displayCompaniesModel = response;

      this.companiesFilterByOptions = [];
      this.companyTypeOptions = [];
      this.companyStatusOptions = [];
      this.companyNameOptions = [];
      this.territoryOptions = [];

      this.displayCompaniesModel.CustomerDisplayType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.companiesFilterByOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.displayCompaniesModel.CompanyTypeFilter.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.companyTypeOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.displayCompaniesModel.CompanyStatusFilter.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.companyStatusOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.displayCompaniesModel.CompanyNameFilter.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.companyNameOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.displayCompaniesModel.TeriitoryFilter.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.territoryOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingImportConnectwiseCompaniesError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async searchCompanies($event) {
    try {
      this.loader.show();
      this.isProcess = true;
      this.customerList = [];
      var customerDisplayType = this.displayCompaniesModel.CustomerDisplayType.Value;

      if ($event != null)
        customerDisplayType = $event.value;

      const response = await this.service.searchCompanies(
        customerDisplayType,
        this.displayCompaniesModel.CompanyTypeFilter.Value,
        this.displayCompaniesModel.CompanyType.Text,
        this.displayCompaniesModel.CompanyStatusFilter.Value,
        this.displayCompaniesModel.CompanyStatus.Text,
        this.displayCompaniesModel.CompanyNameFilter.Value,
        this.displayCompaniesModel.CompanyName.Text,
        this.displayCompaniesModel.TeriitoryFilter.Value,
        this.displayCompaniesModel.Teriitory.Text
      ).toPromise();

      this.displayCompaniesModel.Companies = response.Companies;

      var items = [];
      response.Companies.forEach((item: any, index) => {

        if (index != 0 && index % 4 == 0) {
          this.customerList.push(items);
          items = [];
        }

        items.push({
          ClientName: item.ForeignClientName,
          ClientID: item.ClientID,
          Selected: false,
          ProcessStatus: "",
          Error: "",
          Exists: item.Exists,
          ForeignClientID: item.ForeignClientID,
          CustomerImportConfigurationSettingsURL: item.CustomerImportConfigurationSettingsURL,
          ID: index
        });


      });

      if (items.length > 0)
        this.customerList.push(items);

      this.isProcess = false;

    } catch (error) {
      this.isProcess = false;
      this.toastr.error(this.translate.instant('langSearchCompaniesError'));
      throw error;
    } finally {
      this.isProcess = false;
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

    if (this.selectedCustomerImportCount < this.selectedCustomerImportList.length) {
      var item = this.selectedCustomerImportList[this.selectedCustomerImportCount]
      item.ProcessStatus = "STARTED";

      const data = {
        Data: {
          ForeignClientID: item.ForeignClientID
        }
      };

      const response = await this.service.importCustomers(data).toPromise();

      if (response) {
        if (response.Success === true) {
          item.Selected = false;
          item.ProcessStatus = "COMPLETED";
        } else if (response.Success === false) {
          item.Error = response.Message;
        } else {
          item.Error = response.Message;
        }

        this.selectedCustomerImportCount++;
        this.doImportCustomer();
      }
    }
  }

  public importCustomers() {
    try {
      var companies = "";
      var self = this;
      this.selectedCustomerImportList = [];
      this.selectedCustomerImportCount = 0;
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

        this.inactiveContactOptions = [];

        this.configurationMappingsModel.CWDoNotSyncDisabledConfigurations.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.inactiveContactOptions.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.objectTypeList = [];
        this.dhcpList = [];

        this.configurationMappingsModel.MappingDropdowns[0].ObjectTypes.forEach((item: RadioOption) => {
          this.objectTypeList.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.configurationMappingsModel.MappingDropdowns[1].OnOff.forEach((item: RadioOption) => {
          this.dhcpList.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.configurationMappingsModel.ConfigurationTypes.forEach(item => {
          item.ForeignTypeID = item.ForeignTypeID.toString();
          item.ObjectTypeID = item.ObjectTypeID.toString();
          item.ObjectType = item.ObjectType.toString();

          if (item.ObjectTypeID == "")
            item.DHCPDisplay = false;

          this.configurationMappingGroup.addControl(item.ForeignTypeID.toString(), this.fb.group({
            objectType: item.ObjectTypeID === '' ? '' : item.ObjectType,
            objectTypeID: item.ObjectTypeID === '0' ? '' : item.ObjectTypeID,
            dhcp: item.DHCP
          }));

          this.configurationMappingOptions.push({
            ForeignTypeID: item.ForeignTypeID.toString(),
            options: this.getObjectOptionsByObjectType(item.ObjectType)
          });
        });
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingConfigMappingError'));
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
      this.configurationMappingsModel.MappingDeviceTypes.forEach((item: MappingDeviceType) => {
        result.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID
        });
      });
    }
    else if (objectType == "ConfigItem") {
      this.configurationMappingsModel.MappingConfigurationTypes.forEach((item: MappingConfigurationType) => {
        result.push({
          label: item.citName,
          value: item.ConfigObjectTypeID
        });
      });
    }
    else if (objectType == "Agreement") {
      this.configurationMappingsModel.MappingAgreementTypes.forEach((item: MappingAgreementType) => {
        result.push({
          label: item.AgreementType,
          value: item.AgreementTypeID
        });
      });
    }

    return result;
  }

  public getObjectOptionsByForeignTypeID(foreignTypeID: number): PrimeOption[] {
    return this.configurationMappingOptions.find(so => so.ForeignTypeID === foreignTypeID.toString()).options;
  }

  public onConfigurationObjectTypeChange(item, event, foreignTypeID: number) {
    const index = this.configurationMappingOptions.findIndex(so => so.ForeignTypeID === foreignTypeID.toString());
    this.configurationMappingOptions[index].options = this.getObjectOptionsByObjectType(event.value);

    item.DHCPDisplay = false;

    if (event.value == "Device")
      item.DHCPDisplay = true;

    this.configurationMappingGroup.patchValue({
      [foreignTypeID]: {
        objectType: event.value,
        objectTypeID: this.configurationMappingOptions[index].options[0].value,
        dhcp: ""
      }
    });
  }

  public async updateConfigurationMapping(itemType: string, itemValue, item: any = null) {
    try {

      if (itemType == "")
        if (this.configurationMappingPostData.value[itemValue].objectType === '' || this.configurationMappingPostData.value[itemValue].objectTypeID === '') {
          return;
        }

      this.loader.show();

      this.configurationMappingPostData = {};
      switch (itemType) {
        case "CWDoNotSyncDisabledConfigurations":
          this.configurationMappingPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.value
            }
          };
          break;
        case "CWSyncConfigurations":
        case "CWDoNotSyncConfigurationSite":
        case "CWUpdateFriendlyDeviceName":
          this.configurationMappingPostData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.checked
            }
          };
          break;
        case "DeviceTypeDHCP":
          this.configurationMappingPostData = {
            ItemType: itemType,
            Data: {
              ForeignTypeID: item.ForeignTypeID,
              ForeignTypeName: item.ForeignTypeName,
              ObjectType: this.configurationMappingGroup.value[itemValue].objectType,
              ObjectTypeID: this.configurationMappingGroup.value[itemValue].objectTypeID,
              DHCP: this.configurationMappingGroup.value[itemValue].dhcp,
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
          
          resyncCompany.Count = resyncCompany.Count +
            this.resyncCompanyItemModel.Company.length +
            this.resyncCompanyItemModel.Contacts.length +
            this.resyncCompanyItemModel.Configurations.length +
            this.resyncCompanyItemModel.Agreements.length +
            this.resyncCompanyItemModel.Sites.length;

          var pushResyncProcessItem = function (item) {
            self.resyncProcessItems.push({
              resyncCompany: resyncCompany,
              caption: item.caption,
              name : item.name,
              data: {
                ItemType: item.type,
                ItemID: item.id,
                Data: {
                  ClientID: item.clientId
                }
              }
            })
          }

          this.resyncCompanyItemModel.Company.forEach((item: any, index) => {
            pushResyncProcessItem(item);
          });

          this.resyncCompanyItemModel.Contacts.forEach((item: any, index) => {
            pushResyncProcessItem(item);
          });

          this.resyncCompanyItemModel.Configurations.forEach((item: any, index) => {
            pushResyncProcessItem(item);
          });

          this.resyncCompanyItemModel.Agreements.forEach((item: any, index) => {
            pushResyncProcessItem(item);
          });

          this.resyncCompanyItemModel.Sites.forEach((item: any, index) => {
            pushResyncProcessItem(item);
          });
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
  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=ConnectWise');
  }

  public async getKBOptions() {
    try {
      this.loader.show();
      this.kbOptionsModel = null;

      const response = await this.service.getKBOptions().toPromise();

      this.kbOptionsModel = response;
      this.CWKBSubCategoryID = response.CWKBSubCategoryID ? Number(response.CWKBSubCategoryID) : '';
      this.CWKBCategorys = [{ label: 'Select Default Category', value: '' }];
      this.CWKBSubCategorys = [];

      this.kbOptionsModel.CWKBCategoryID.Options[0].RadioOptions.forEach((item: CWKBTypeRadioOption) => {
        this.CWKBCategorys.push({
          label: item.KBCategoryName,
          value: item.KBCategoryID
        });
      });

      if (this.kbOptionsModel && this.kbOptionsModel.CWKBCategoryID.Value) {
        this.getKBSubCategories(this.kbOptionsModel.CWKBCategoryID.Value);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingKBOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async updateKBOptions(itemType: string, itemValue, item: any = null) {
    try {

      this.loader.show();

      this.postData = {};
      switch (itemType) {
        case "CWKBSubCategoryID":
          this.postData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.value
            }
          };
          break;
        case "CWKBCategoryID":
          this.postData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.value
            }
          };
          break;
        case "CWKBsSync":
          this.postData = {
            ItemType: itemType,
            Data: {
              Value: itemValue.checked
            }
          };
          break;
      }

      const response = await this.service.updateKBOptions(this.postData).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          if (itemType && itemType == 'CWKBCategoryID') {
            if (itemValue.value)
              this.getKBSubCategories(itemValue.value);
            else
              this.CWKBSubCategorys = [];
          }
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingKBOptionError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingKBOptionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
  async getKBSubCategories(categoryID) {
    await this.service.getPortalSubType(categoryID).subscribe((response) => {
      this.CWKBSubCategorys = [{ label: 'Select Sub Category', value: '' }];
      if (response && response.KBSubCategories) {
        response.KBSubCategories.forEach((item: CWKBSubTypeRadioOption) => {
          this.CWKBSubCategorys.push({
            label: item.KBSubCategoryName,
            value: item.KBSubCategoryID
          });
        });
      }
    });
  }
}

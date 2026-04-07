import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Office365Service } from './service/office365.service';
import {
  Office365Model,
  DomainAgreementRadioOption,
  ContactRadioOption,
  AccountTypeRadioOption,
  AuthSettingDetailModel,
  Office365TenancyList,
  RadioOption,
  Office365EditorModel,
  Office365ServerRadioOptions,
  LicenseVendorRadioOption,
  DeviceTypeRadioOption,
  SmtpDetailModel
} from './models/response/office365-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { TranslateService } from '@ngx-translate/core';
import { DriveExplorerComponent } from '../../../../../shared/drive-explorer/drive-explorer.component';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { AppConfig } from '../../../../../app.config';
import { IframeModalomponent } from '../../../../../shared/iframe-modal/iframe-modal.component';
import { SharedService } from '../../../../../shared/shared.service';
import { ModalProgressComponent } from '../../../../../shared/components/modal-progress/modal-progress.component';
import { finalize } from 'rxjs/operators';

declare let jQuery: any;
import Swal from 'sweetalert2'
import { SelectListItem } from '../../../../../feature-modules/time-tracker/models/select-list-item';
import { CompanyItem } from '../../configuration-import/models/import-rules.model';
import { PortalImportService } from '../../../../../layout/portal-import-modal/services/portal-import.service';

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
  selector: 'app-integration-office365',
  templateUrl: './office365.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class Office365Component implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  @ViewChild('authSettingModal', { static: true }) public authSettingModal: ModalDirective;
  @ViewChild('selectSharePointPathModal', { static: true }) public selectSharePointPathModal: ModalDirective;
  @ViewChild('driveExplorer', { static: true }) explorer: DriveExplorerComponent;
  @ViewChild(ModalProgressComponent) modalProgress: ModalProgressComponent;
  @ViewChild('editPortalRotateControllerModal', { static: true }) public editPortalRotateControllerModal: ModalDirective;
  @ViewChild('smtpSettingModal', { static: true }) public smtpSettingModal: ModalDirective;
    
  tenancyName: any = "";
  initBrowse: any = true;
  loading: boolean;
  office365Model: Office365Model;
  office365EditorModel: Office365EditorModel;
  office365Tenancy: Office365TenancyList;
  authSettingDetailModel: AuthSettingDetailModel;
  smtpDetailModel: SmtpDetailModel;

  office365OpenAIModel: any;

  enablePortalRotate: any = false;

  office365Form: UntypedFormGroup;
  office365EditorForm: UntypedFormGroup;
  office365TenancyForm: UntypedFormGroup;
  office365SmtpSendForm: UntypedFormGroup;
  office365SmtpSettingForm: UntypedFormGroup;
  authSettingForm: UntypedFormGroup;
  office365OpenAIForm: UntypedFormGroup;

  public defaultContactTypeOptions: any[] = [];
  public defaultAccountTypeOptions: any[] = [];
  public editorServerOptions: any[] = [];
  public authSettingCompanyOptions: any[] = [];
  public defaultDomainAgreementTypeOptions: any[] = [];

  public defaultLicenseAgreementTypeOptions: any[] = [];
  public office365EmailAuthList: any[] = [];
  public defaultDeviceTypeOptions: any[] = [];
  public defaultLicenseVendorOptions: any[] = [];
  public filteredDefaultLicenseVendorOptions: any[] = [];
  public smtpCompanyOptions: any[] = [];

  get office365DefaultDomainAgreementType(): AbstractControl { return this.office365Form.get('office365DefaultDomainAgreementType'); }
  get office365DefaultContactType(): AbstractControl { return this.office365Form.get('office365DefaultContactType'); }
  get office365DefaultAccountType(): AbstractControl { return this.office365Form.get('office365AccountContactType'); }
  get office365DefaultLicenseAgreementType(): AbstractControl { return this.office365Form.get('office365DefaultLicenseAgreementType'); }
  get office365DefaultLicenseVendor(): AbstractControl { return this.office365Form.get('office365DefaultLicenseVendor'); }
  get office365TenancyName(): AbstractControl { return this.office365TenancyForm.get('Office365TenancyName'); }
  get office365DefaultDeviceType(): AbstractControl { return this.office365Form.get('office365DefaultDeviceType'); }

  get authSettingServer(): AbstractControl { return this.authSettingForm.get('authSettingServer'); }
  get authSettingDirectoryID(): AbstractControl { return this.authSettingForm.get('authSettingDirectoryID'); }
  get authSettingAppID(): AbstractControl { return this.authSettingForm.get('authSettingAppID'); }
  get authSettingKeyValue(): AbstractControl { return this.authSettingForm.get('authSettingKeyValue'); }
  get authSettingClientID(): AbstractControl { return this.authSettingForm.get('authSettingClientID'); }
  get authSettingImportDomains(): AbstractControl { return this.authSettingForm.get('authSettingImportDomains'); }
  get authSettingImportUsers(): AbstractControl { return this.authSettingForm.get('authSettingImportUsers'); }
  get authSettingImportAdminLinks(): AbstractControl { return this.authSettingForm.get('authSettingImportAdminLinks'); }
  get authSettingImporLicenses(): AbstractControl { return this.authSettingForm.get('authSettingImporLicenses'); }
  get authSettingImportDevices(): AbstractControl { return this.authSettingForm.get('authSettingImportDevices'); }
  get authSettingImportNonLicenseUsers(): AbstractControl { return this.authSettingForm.get('authSettingImportNonLicenseUsers'); }
  get settingID(): AbstractControl { return this.authSettingForm.get('settingID'); };

  get authSettingPortalRotateUser(): AbstractControl { return this.authSettingForm.get('authSettingPortalRotateUser'); }

  get azureStorageConnectionstring(): AbstractControl { return this.office365OpenAIForm.get('azureStorageConnectionstring'); }
  get azureStorageContainerName(): AbstractControl { return this.office365OpenAIForm.get('azureStorageContainerName'); }
  get azureStorageBlobName(): AbstractControl { return this.office365OpenAIForm.get('azureStorageBlobName'); }
  get azureOpenAPIBase(): AbstractControl { return this.office365OpenAIForm.get('azureOpenAPIBase'); }
  get azureOpenAPIKey(): AbstractControl { return this.office365OpenAIForm.get('azureOpenAPIKey'); }
  get azureOpenAPIDeploymentId(): AbstractControl { return this.office365OpenAIForm.get('azureOpenAPIDeploymentId'); }
  get azureOpenAPISearchEndPoint(): AbstractControl { return this.office365OpenAIForm.get('azureOpenAPISearchEndPoint'); }
  get azureOpenAPISearchKey(): AbstractControl { return this.office365OpenAIForm.get('azureOpenAPISearchKey'); }
  get azureOpenAPISearchIndexName(): AbstractControl { return this.office365OpenAIForm.get('azureOpenAPISearchIndexName'); }

  get office365Editor(): AbstractControl { return this.office365EditorForm.get('office365Editor'); }
  get office365EditorServer(): AbstractControl { return this.office365EditorForm.get('office365EditorServer'); }

  get office365SmtpSendName(): AbstractControl { return this.office365SmtpSendForm.get('office365SmtpSendName'); }

  get smtpSettingServer(): AbstractControl { return this.office365SmtpSettingForm.get('smtpSettingServer'); }
  get smtpSettingDirectoryID(): AbstractControl { return this.office365SmtpSettingForm.get('smtpSettingDirectoryID'); }
  get smtpSettingAppID(): AbstractControl { return this.office365SmtpSettingForm.get('smtpSettingAppID'); }
  get smtpSettingKeyValue(): AbstractControl { return this.office365SmtpSettingForm.get('smtpSettingKeyValue'); }
  get SMTPUsername(): AbstractControl { return this.office365SmtpSettingForm.get('smtpUsername'); }
  

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;

  importContactResponse: any;
  importContactResponseError: any = "";

  importAgreementResponse: any;
  importAgreementResponseError: any = "";

  importAdminLinkResponse: any;
  importAdminLinkResponseError: any = "";

  importLicensesResponse: any;
  importLicensesResponseError: any = "";

  importDevicesResponse: any;
  importDevicesResponseError: any = "";

  currentUser: any;
  baseURL: any;

  selectedTenancyImportList: any[] = [];
  selectedTenancyImportCount: number = 0;

  maxObjects: number;
  currentCount: number;
  fileRequestErrors = [];
  currentFile: string = '';

  fileIndexResponse: string = '';

  passwordPolicy: any;
  contactsAccounts: any = [];
  contactsAccountsID: any;
  passwordPolicies = [{ value: 'Standard', label: 'Standard (Random Mix of Characters)' },
    { value: 'PassPhrases', label: 'Passphrase (Multiple Words or Phrase)' }];
  sites: SelectListItem<{ SiteID: number; Name: string; }>[] = [];
  selectedSiteID;
  blockActions: boolean;
  company: SelectListItem<CompanyItem>;
  sitesrID = 'SiteList';
  agentName: string;
  excludeEmails: string = "";
  distinguishedName: string = "";
  excludeUserNames: string = "";
  serviceAccountDistinguishedName: string = "";
  constructor(
    private service: Office365Service,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private storageManager: LocalStoreManager,
    private translate: TranslateService,
    private loader: LoaderService,
    private appConfig: AppConfig,
    private sharedService: SharedService,
    private portalImportService: PortalImportService
  ) {
    this.baseURL = this.appConfig.config.rootURL;
  }

  ngOnInit() {

    this.passwordPolicy = this.passwordPolicies[0].value;

    this.currentUser = this.storageManager.getDataObject(KEYS.CURRENT_USER);

    this.office365Form = this.fb.group({
      office365DefaultDomainAgreementType: ['', Validators.required],
      office365DefaultContactType: ['', Validators.required],
      office365DefaultAccountType: ['', Validators.required],
      office365DefaultLicenseAgreementType: ['', Validators.required],
      office365DefaultDeviceType: ['', Validators.required],
      office365DefaultLicenseVendor: ['']
    });

    this.office365OpenAIForm = this.fb.group({
      azureStorageConnectionstring: ['', Validators.required],
      azureStorageContainerName: ['', Validators.required],
      azureStorageBlobName: [''],
      allowSyncKBs: [true, Validators.required],
      allowSyncDocuments: [true, Validators.required],
      azureOpenAPIBase: ['', Validators.required],
      azureOpenAPIKey: ['', Validators.required],
      azureOpenAPIDeploymentId: ['', Validators.required],
      azureOpenAPISearchEndPoint: ['', Validators.required],
      azureOpenAPISearchKey: ['', Validators.required],
      azureOpenAPISearchIndexName: ['', Validators.required]
    });

    this.office365TenancyForm = this.fb.group({
      office365TenancyName: ['', Validators.required]
    });

    this.office365EditorForm = this.fb.group({
      office365Editor: ['', Validators.required],
      office365EditorServer: ['', Validators.required]
    });

    this.authSettingForm = this.fb.group({
      authSettingServer: ['', Validators.required],
      authSettingDirectoryID: ['', Validators.required],
      authSettingAppID: ['', Validators.required],
      authSettingKeyValue: ['', Validators.required],
      authSettingClientID: ['', [Validators.required, validIdValidator()]],
      authSettingImportDomains: ['', Validators.required],
      authSettingImportUsers: ['', Validators.required],
      authSettingImportAdminLinks: ['', Validators.required],
      authSettingImportLicenses: ['', Validators.required],
      authSettingImportDevices: ['', Validators.required],
      authSettingImportNonLicenseUsers: ['', Validators.required],
      authSettingPortalRotateUser : ['', Validators.required],
      settingID: ['', Validators.required],
    });

    this.office365SmtpSendForm = this.fb.group({
      office365SmtpSendName: ['', Validators.required],
    });

    this.office365SmtpSettingForm = this.fb.group({
      smtpSettingServer: ['', Validators.required],
      smtpSettingDirectoryID: ['', Validators.required],
      smtpSettingAppID: ['', Validators.required],
      smtpSettingKeyValue: ['', Validators.required],
      smtpUsername: ['', Validators.required],
      settingID: ['', Validators.required],
    });

    this.getSetting()
    this.getContactsAccounts();
  }

  public async getSetting() {
    try {
      this.loader.show();

      const response = await this.service.getSetting().toPromise();

      this.office365Model = response;

      this.sharedService.setAdminSettingsTitle(response, "");

      this.defaultContactTypeOptions = [];
      this.defaultContactTypeOptions.push({
        label: this.translate.instant("langSelectDefaultContactType"),
        value: ""
      });

      this.defaultAccountTypeOptions = [];
      this.defaultAccountTypeOptions.push({
        label: this.translate.instant("langSelectAdminLinkType"),
        value: ""
      });

      this.defaultDomainAgreementTypeOptions = [];
      this.defaultDomainAgreementTypeOptions.push({
        label: this.translate.instant("langSelectDomainType"),
        value: "0"
      });

      this.defaultLicenseAgreementTypeOptions = [];
      this.defaultLicenseAgreementTypeOptions.push({
        label: this.translate.instant("langSelectLicenseType"),
        value: "0"
      });

      this.defaultLicenseVendorOptions = [];
      this.defaultLicenseVendorOptions.push({
        label: this.translate.instant("langSelectLicenseVendorType"),
        value: "0"
      });

      this.defaultDeviceTypeOptions = [];
      this.defaultDeviceTypeOptions.push({
        label: this.translate.instant("langSelectDeviceType"),
        value: "0"
      });

      this.office365Model.Office365DefaultContactType.Options[0].RadioOptions.forEach((item: ContactRadioOption) => {
        this.defaultContactTypeOptions.push({
          label: item.ContactType,
          value: item.ContactTypeID
        });
      });

      this.office365Model.Office365DefaultAccountType.Options[0].RadioOptions.forEach((item: AccountTypeRadioOption) => {
        this.defaultAccountTypeOptions.push({
          label: item.AccountType,
          value: item.AccountTypeID
        });
      });

      this.office365Model.Office365DefaultDomainAgreementType.Options[0].RadioOptions.forEach((item: DomainAgreementRadioOption) => {
        this.defaultDomainAgreementTypeOptions.push({
          label: item.AgreementType,
          value: item.AgreementTypeID
        });
      });

      this.office365Model.Office365DefaultLicenseAgreementType.Options[0].RadioOptions.forEach((item: DomainAgreementRadioOption) => {
        this.defaultLicenseAgreementTypeOptions.push({
          label: item.AgreementType,
          value: item.AgreementTypeID
        });
      });

      this.office365Model.Office365DefaultLicenseVendor.Options[0].RadioOptions.forEach((item: LicenseVendorRadioOption) => {
        this.defaultLicenseVendorOptions.push({
          label: item.Vendor,
          value: item.VendorID
        });
      });

      this.office365Model.Office365DefaultDeviceType.Options[0].RadioOptions.forEach((item: DeviceTypeRadioOption) => {
        this.defaultDeviceTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID
        });
      });

      var defaultContactTypeValue = this.office365Model.Office365DefaultContactType.Value.toString();
      if (defaultContactTypeValue == "0")
        defaultContactTypeValue = "";

      var defaultAccountTypeValue = this.office365Model.Office365DefaultAccountType.Value.toString();
      if (defaultAccountTypeValue == "0")
        defaultAccountTypeValue = "";

      var defaultDeviceTypeValue = this.office365Model.Office365DefaultDeviceType.Value.toString();
      //if (defaultDeviceTypeValue == "0")
      //  defaultDeviceTypeValue = "";

      var defaultAgrementType = this.office365Model.Office365DefaultDomainAgreementType.Value.toString();
      var defaultLicenseAgrementType = this.office365Model.Office365DefaultLicenseAgreementType.Value.toString();
      var defaultLicenseVendor = this.office365Model.Office365DefaultLicenseVendor.Value.toString();
      

      if (this.defaultLicenseVendorOptions.find(i => i.value === defaultLicenseVendor) == undefined
        || this.defaultLicenseVendorOptions.find(i => i.value === defaultLicenseVendor) == null
        || this.defaultLicenseVendorOptions.find(i => i.value === defaultLicenseVendor).length == 0) {

        this.defaultLicenseVendorOptions.push({
          label: defaultLicenseVendor,
          value: defaultLicenseVendor
        });

      }

      this.office365Form.patchValue({
        office365DefaultDomainAgreementType: this.defaultDomainAgreementTypeOptions.find(i => i.value === defaultAgrementType).value,
        office365DefaultContactType: this.defaultContactTypeOptions.find(i => i.value === defaultContactTypeValue).value,
        office365DefaultAccountType: this.defaultAccountTypeOptions.find(i => i.value === defaultAccountTypeValue).value,
        office365DefaultLicenseAgreementType: this.defaultLicenseAgreementTypeOptions.find(i => i.value === defaultLicenseAgrementType).value,
        office365DefaultLicenseVendor: this.defaultLicenseVendorOptions.find(i => i.value === defaultLicenseVendor),
        office365DefaultDeviceType: this.defaultDeviceTypeOptions.find(i => i.value === defaultDeviceTypeValue).value,
      });

    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365Setting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getOpenAISetting() {
    try {
      this.loader.show();

      const response = await this.service.getOpenAISetting().toPromise();

      this.office365OpenAIModel = response;

      var allowSyncKBs = true;
      if (this.office365OpenAIModel.AzureOpenAIIncludeKB.Value == "off")
        allowSyncKBs = false;

      var allowSyncDocuments = true;
      if (this.office365OpenAIModel.AzureOpenAIIncludeDocuments.Value == "off")
        allowSyncDocuments = false;

      this.office365OpenAIForm.patchValue({
        azureStorageConnectionstring: this.office365OpenAIModel.ConnectionString.Text,
        azureStorageContainerName: this.office365OpenAIModel.ContainerName.Text,
        //azureStorageBlobName: this.office365OpenAIModel.BlobName.Text,
        allowSyncKBs: allowSyncKBs,
        allowSyncDocuments: allowSyncDocuments,
        azureOpenAPIBase: this.office365OpenAIModel.AzureOpenAPIBase.Text,
        azureOpenAPIKey: this.office365OpenAIModel.AzureOpenAPIKey.Text,
        azureOpenAPIDeploymentId: this.office365OpenAIModel.AzureOpenAPIDeploymentId.Text,
        azureOpenAPISearchEndPoint: this.office365OpenAIModel.AzureOpenAPISearchEndPoint.Text,
        azureOpenAPISearchKey: this.office365OpenAIModel.AzureOpenAPISearchKey.Text,
        azureOpenAPISearchIndexName: this.office365OpenAIModel.AzureOpenAPISearchIndexName.Text
      });

    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365EditorSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getEditorSetting() {
    try {
      this.loader.show();

      const response = await this.service.getEditorSetting().toPromise();

      this.office365EditorModel = response;
      this.editorServerOptions = [];

      this.office365EditorModel.Office365EditorServer.Options[0].RadioOptions.forEach(item => {
        if (item.ServerID == "0")
          item.ServerID = "";
      })

      this.office365EditorModel.Office365EditorServer.Options[0].RadioOptions.forEach((item: Office365ServerRadioOptions) => {
        this.editorServerOptions.push({
          label: item.Server,
          value: item.ServerID
        });
      });


      var editorServer = this.office365EditorModel.Office365EditorServer.Value.toString();

      this.office365EditorForm.patchValue({
        office365Editor: this.office365EditorModel.Office365Editor.Value,
        office365EditorServer: this.editorServerOptions.find(i => i.value === editorServer).value
      });

    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365EditorSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit() {
    try {
      this.loader.show();

      var vendor = ""

      if (typeof this.office365Form.value.office365DefaultLicenseVendor === 'object') {
        vendor = this.office365Form.value.office365DefaultLicenseVendor.value;
      } else {
        vendor = this.office365Form.value.office365DefaultLicenseVendor;
      }

      const data = {
        Data: {
          Office365DefaultDomainAgreementType: this.office365Form.value.office365DefaultDomainAgreementType,
          Office365DefaultContactType: this.office365Form.value.office365DefaultContactType,
          Office365DefaultAccountType: this.office365Form.value.office365DefaultAccountType,
          Office365DefaultLicenseAgreementType: this.office365Form.value.office365DefaultLicenseAgreementType,
          Office365DefaultDeviceType: this.office365Form.value.office365DefaultDeviceType,
          Office365DefaultLicenseVendor: vendor
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365SavingSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SavingSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmitOpenAISetting() {
    try {
      this.loader.show();

      const data = {
        Data: {
          AzureStorageConnectionString: this.office365OpenAIForm.value.azureStorageConnectionstring,
          AzureOpenAIContainer: this.office365OpenAIForm.value.azureStorageContainerName,
          AzureOpenAIBlobName: this.office365OpenAIForm.value.azureStorageBlobName,
          AzureOpenAIIncludeKB: this.office365OpenAIForm.value.allowSyncKBs,
          AzureOpenAIIncludeDocuments: this.office365OpenAIForm.value.allowSyncDocuments,
          AzureOpenAPIBase: this.office365OpenAIForm.value.azureOpenAPIBase,
          AzureOpenAPIKey: this.office365OpenAIForm.value.azureOpenAPIKey,
          AzureOpenAPIDeploymentId: this.office365OpenAIForm.value.azureOpenAPIDeploymentId,
          AzureOpenAPISearchEndPoint: this.office365OpenAIForm.value.azureOpenAPISearchEndPoint,
          AzureOpenAPISearchKey: this.office365OpenAIForm.value.azureOpenAPISearchKey,
          AzureOpenAPISearchIndexName: this.office365OpenAIForm.value.azureOpenAPISearchIndexName
        }
      };

      const response = await this.service.saveOpenAISetting(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365SavingOpenAISetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SavingOpenAISetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async testOpenAISetting() {
    try {
      this.loader.show();

      const data = {
        Data: {
          AzureStorageConnectionString: this.office365OpenAIForm.value.azureStorageConnectionstring,
          AzureOpenAIContainer: this.office365OpenAIForm.value.azureStorageContainerName,
          AzureOpenAIBlobName: this.office365OpenAIForm.value.azureStorageBlobName,
          AzureOpenAIIncludeKB: this.office365OpenAIForm.value.allowSyncKBs,
          AzureOpenAIIncludeDocuments: this.office365OpenAIForm.value.allowSyncDocuments
        }
      };

      const response = await this.service.testOpenAISetting(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorTestingO365SavingOpenAISetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorTestingO365SavingOpenAISetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onEditorSettingSubmit() {
    try {
      this.loader.show();
      const data = {
        Data: {
          Office365Editor: this.office365EditorForm.value.office365Editor,
          Office365EditorServer: this.office365EditorForm.value.office365EditorServer
        }
      };

      const response = await this.service.updateEditorSettings(data).toPromise();

      if (response) {
        if (response.Success === true) {

          const currentUser = this.storageManager.getDataObject(KEYS.CURRENT_USER);
          if (currentUser) {
            currentUser['O365IsEnabled'] = data.Data.Office365Editor;
            this.storageManager.savePermanentData(currentUser, KEYS.CURRENT_USER);
          }

          this.toastr.success(response.Message);
        } else if (response.Success === false || response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365SavingEditorSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SavingEditorSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async testSetting(record) {
    try {
      this.loader.show();
      const data = {
        Data: {
          AuthSettingID: record.AuthSettingID
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message, "", {
            timeOut: 4000,
          });
        } else if (response.Status === false) {
          this.toastr.error(response.Message, "", {
            enableHtml: true,
            timeOut: 10000,
          });
        } else {
          this.toastr.error(this.translate.instant("langErrorO365TestAuthSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365TestAuthSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async testSharePointSetting(record) {
    try {
      this.loading = true;
      const data = {
        Data: {
          AuthSettingID: record.AuthSettingID
        }
      };

      const response = await this.service.testSharePointSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message, "", {
            timeOut: 4000,
          });
        } else if (response.Status === false) {
          this.toastr.error(response.Message, "", {
            enableHtml: true,
            timeOut: 10000,
          });
        } else {
          this.toastr.error(this.translate.instant("langErrorO365TestAuthSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365TestAuthSetting"));
      throw error;
    } finally {
      this.loading = false;
    }
  }

  public async addAuthSetting() {
    try {
      this.loader.show();
      const data = {
        Data: {
          TenancyName: this.office365TenancyForm.value.office365TenancyName
        }
      };

      const response = await this.service.addAuthSetting(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.office365TenancyForm.patchValue({
            office365TenancyName: ""
          });
          this.getSetting();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365SavingTenancy"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SavingTenancy"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public deleteAuthSetting(tableTitle: string, record: any) {
    this.isConfirmation = true;
    this.confirmationMessage = this.translate.instant("langConfirmDeleteO365Tenancy") + record.Tenancy + "?";
    this.confirmationMessageHeader = this.translate.instant("langDeleteTenancy");
    this.confirmationId = record.AuthSettingID.toString();
    this.confirmationType = 'DeleteTenancy';
    this.objectID = record.AuthSettingID;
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
      case 'DeleteTenancy': this.delAuthSetting(id);
        break;
      case 'DeleteEmailAuth': this.delEmailAuthSetting(id);
        break;
    }
  }

  private delAuthSetting(id: string) {
    const notifyId = Number(id);

    const data = {
      Data: {
        AuthSettingID: id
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
      this.toastr.error(this.translate.instant("langErrorO365DelAuthSetting"));
      throw error;
    });
  }

  public async getAuthSettingDetails(record) {
    try {
      this.loader.show();
      this.authSettingForm.reset({});

      const response = await this.service.getAuthSettingDetails(record.AuthSettingID).toPromise();

      this.authSettingDetailModel = response;

      this.authSettingCompanyOptions = [];

      this.authSettingDetailModel.ClientID.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.authSettingCompanyOptions.push({
          label: item.ClientName,
          value: item.ClientID
        });
      });

      var company = this.authSettingDetailModel.ClientID.Value.toString();

      var authSettingClientID = "";

      if (this.authSettingCompanyOptions.find(i => i.value === company))
        authSettingClientID = this.authSettingCompanyOptions.find(i => i.value === company).value;

      this.authSettingForm.patchValue({
        authSettingServer: this.authSettingDetailModel.Server.Text,
        authSettingDirectoryID: this.authSettingDetailModel.DirectoryID.Text,
        authSettingAppID: this.authSettingDetailModel.AppID.Text,
        authSettingKeyValue: "********",//this.authSettingDetailModel.KeyValue.Text,
        authSettingClientID: authSettingClientID,
        authSettingImportUsers: this.authSettingDetailModel.ImportUsers.Value,
        authSettingImportDomains: this.authSettingDetailModel.ImportDomains.Value,
        settingID: record.AuthSettingID,
        authSettingImportAdminLinks: this.authSettingDetailModel.ImportAdminLinks.Value,
        authSettingImportLicenses: this.authSettingDetailModel.ImportLicenses.Value,
        authSettingImportDevices: this.authSettingDetailModel.ImportDevices.Value ? this.authSettingDetailModel.ImportDevices.Value : false,
        authSettingImportNonLicenseUsers: this.authSettingDetailModel.ImportNonLicenseUsers.Value,
        authSettingPortalRotateUser : this.authSettingDetailModel.PortalRotate.Value
      });

      this.authSettingModal.show();

    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365AuthSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public close() {
    this.authSettingModal.hide();
    this.smtpSettingModal.hide();
  }

  public async updateAuthSettingDetails() {
    try {
      this.loader.show();
      const data = {
        Data: {
          SettingID: this.authSettingForm.value.settingID,
          Server: this.authSettingForm.value.authSettingServer,
          DirectoryID: this.authSettingForm.value.authSettingDirectoryID,
          AppID: this.authSettingForm.value.authSettingAppID,
          KeyValue: this.authSettingForm.value.authSettingKeyValue,
          ClientID: this.authSettingForm.value.authSettingClientID,
          ImportUsers: this.authSettingForm.value.authSettingImportUsers,
          ImportDomains: this.authSettingForm.value.authSettingImportDomains,
          ImportAdminLinks: this.authSettingForm.value.authSettingImportAdminLinks,
          ImportLicenses: this.authSettingForm.value.authSettingImportLicenses,
          ImportDevices: this.authSettingForm.value.authSettingImportDevices,
          ImportNonLicensedUsers: this.authSettingForm.value.authSettingImportNonLicenseUsers,
          PortalRotate: this.authSettingForm.value.authSettingPortalRotateUser,
          PasswordPolicy: this.passwordPolicy
        }
      };

      const response = await this.service.updateAuthSettingDetails(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.close();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365SavingAuthSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SavingAuthSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async importAgreements() {
    try {
      this.selectedTenancyImportCount = 0;
      this.selectedTenancyImportList = [];

      this.office365Model.Office365TenancyList.forEach((item: any) => {
        this.selectedTenancyImportList.push({
          AuthSettingID: item.AuthSettingID,
          Tenancy: item.Tenancy,
          TenancyImported : false,
          Message : "",
          ProcessStatus : ""
        });
      });

      if (this.selectedTenancyImportList.length > 0)
        this.doImportAgreements();
      else
        this.toastr.error(this.translate.instant("langNoO365TenancyFound"));

    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365ImportAgreements"));
      throw error;
    } finally {
    }
  }

  public async importContacts() {
    try {
      this.loader.show();
      this.importContactResponse = "";
      this.importContactResponseError = "";
      const response = await this.service.importContacts().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importContactResponse = response.Message;
        } else if (response.Status === false) {
          this.importContactResponseError = this.getError(response);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365ImportContacts"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365ImportContacts"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async syncUsers(record) {
    try {
      this.loader.show();
      
      const response = await this.service.syncUsers(record.AuthSettingID).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SyncUsers"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async importAdminLinks() {
    try {
      this.loader.show();
      this.importAdminLinkResponse = "";
      this.importAdminLinkResponseError = "";
      const response = await this.service.importAdminLinks().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importAdminLinkResponse = response.Message;
        } else if (response.Status === false) {
          this.importAdminLinkResponseError = this.getError(response);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365ImportAdminLinks"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365ImportAdminLinks"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async importLicenses() {
    try {
      this.loader.show();
      this.importLicensesResponse = "";
      this.importLicensesResponseError = "";
      const response = await this.service.importLicenses().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importLicensesResponse = response.Message;
        } else if (response.Status === false) {
          this.importLicensesResponseError = this.getError(response);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365ImportLicenses"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365ImportLicenses"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async doImportAgreements() {

    if (this.selectedTenancyImportCount < this.selectedTenancyImportList.length) {
      const item = this.selectedTenancyImportList[this.selectedTenancyImportCount]
      item.ProcessStatus = "STARTED";
      const response = await this.service.importAgreements(item.AuthSettingID).toPromise();

      if (response.Status === true) {
        item.TenancyImported = true;
        item.ProcessStatus = "COMPLETED";
        item.Message = response.Message;
      } else if (response.Status === false) {
        item.TenancyImported = false;
        item.Message = response.Message;
      } else {
        this.toastr.error(this.translate.instant('langErrorO365ImportAgreements'));
        console.log('response: ', response);
      }

      this.selectedTenancyImportCount++;
      this.doImportAgreements();
    }
    else {
      this.selectedTenancyImportCount = 0;
    }
  }

  getError(response) {
    if (response.Message)
      return response.Message;
    else {
      var varError = "<b>" + response.Tenancy + "</b>" + "<BR><b>Error Code:</b> " + response.Code;
      varError += "<BR><b>Error Description:</b> " + response.Description;
      varError += "<BR><b>Error Help:</b> " + response.ErrorHelp;
      return varError;
    }
  }

  filterVendor(event) {
    //in a real application, make a request to a remote url with the query and return filtered results, for demo we filter at client side
    let filtered: any[] = [];
    let query = event.query;
    for (let i = 0; i < this.defaultLicenseVendorOptions.length; i++) {
      let vendor = this.defaultLicenseVendorOptions[i];
      if (vendor.label.toLowerCase().indexOf(query.toLowerCase()) == 0) {
        filtered.push(vendor);
      }
    }

    this.filteredDefaultLicenseVendorOptions = filtered;
  }

  broweSharePoint(record) {
    this.tenancyName = record.Tenancy;
    this.selectSharePointPathModal.show();
    this.explorer.reset();
    this.explorer.loadExplorer({
      TenancyId: record.AuthSettingID
    });
  }

  closeBrowseModal() {
    this.explorer.reset();
    this.selectSharePointPathModal.hide();
  }

  testEditor() {
    var url = window.location.protocol + "//" + window.location.hostname + (window.location.port ? ':' + window.location.port : '')
    const endpoint = "https://www.siportal.net/portal3/tools/api/?apiID=TestOnPrem&URL=" + url;
    window.open(endpoint);
  }

  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=Office365-Sync');
  }

  public async importDevices() {
    try {
      this.loader.show();
      this.importDevicesResponse = null;
      this.importDevicesResponseError = "";
      const response = await this.service.importDevices().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importDevicesResponse = response.ImportedDevices;
        } else if (response.Status === false) {
          this.importDevicesResponseError = response.Message;
        } else {
          this.toastr.error(this.translate.instant("langErrorO365ImportDevices"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365ImportDevices"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  async startFileIndex() {
    this.modalProgress.show();
    this.service.executeFileIndexProcess()
      .pipe(
        finalize(() => {
          this.modalProgress.close(false);

          if (this.fileRequestErrors.length == 0) {
            this.fileIndexResponse = "<span class='text-success'>" + this.maxObjects + " file(s) indexed successfully.</span>";
          }
          else {
            var successCount = this.maxObjects - this.fileRequestErrors.length;
            var errorMessage = successCount == 0 ? this.fileRequestErrors.length + " file(s) occurs error while indexing" : successCount + " File(s) has been successfully indexed.<br>" + this.fileRequestErrors.length + "File(s) occurs error while indexing";
            this.fileIndexResponse = "<span class='text-warning'>" + errorMessage + "</span>";
          }

          Swal.fire({
            icon: 'info',
            html: this.fileIndexResponse
          });
        }),
      )
      .subscribe(response => {
        this.maxObjects = response.maxObjects;
        this.currentCount = response.count;
        this.currentFile = response.fileName;

        if (response.currentItem.Success == false || response.currentItem.hasOwnProperty('Error')) {
          this.fileRequestErrors.push(
            {
              'FileName': response.fileName,
              'Message': response.currentItem.Message || response.currentItem.Error
            });
        }
      });
  }

  cancelFileIndexing() {
    // Calling the subject to emit will stop the execution of password migration
    this.service.stopFileInxedProcess.next();
  }

  async openPortalRotate(record) {
    this.loader.show();
    this.authSettingForm.reset({});

    const response = await this.service.getAuthSettingDetails(record.AuthSettingID).toPromise();

    this.authSettingDetailModel = response;

    if (this.authSettingDetailModel.PortalRotateConfiguration != undefined &&
      this.authSettingDetailModel.PortalRotateConfiguration != null) {
      this.agentName = this.authSettingDetailModel.PortalRotateConfiguration.CollectorName;
      this.passwordPolicy = this.authSettingDetailModel.PortalRotateConfiguration.PasswordPolicy;
      this.excludeEmails = this.authSettingDetailModel.PortalRotateConfiguration.ExcludeEmailAddresses;
      this.contactsAccountsID = this.authSettingDetailModel.PortalRotateConfiguration.TypeID;
    }

    this.loader.hide();
    this.editPortalRotateControllerModal.show();
  }

  closePortalRotate() {
    this.editPortalRotateControllerModal.hide();
  }

  clearTabData() {
    this.agentName = '';
  }

  public getContactsAccounts() {
    this.portalImportService.getContactsAccounts()
      .subscribe(response => {
        response.sort(this.sortContactAccount);
        this.contactsAccounts = response.map(v => ({
          value: v.TypeID,
          label : v.TypeName
        }));
        this.contactsAccountsID = this.contactsAccounts[0].value;
      });

  }

  sortContactAccount(a, b) {
    if (a.OrderPriority !== b.OrderPriority) {
      return a.OrderPriority - b.OrderPriority;
    } else {
      return a.TypeName.localeCompare(b.TypeName);
    }
  }

  checkDownloadValidation() {
    if (this.agentName)
      return false;
    else
      return true;
  }

  async savePortalRotateSetting() {
    try {
      this.loader.show();
      const data = {
        Data: {
          AuthSettingID: this.authSettingDetailModel.AuthSettingID,
          TypeName: this.getTypeName(),
          TypeID: this.contactsAccountsID,
          PasswordPolicy: this.passwordPolicy,
          AgentName: this.agentName,
          ExcludeEmailAddresses: this.excludeEmails,
        }
      };

      const response = await this.service.savePortalRotateSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
          this.closePortalRotate();
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365SavingAuthSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SavingAuthSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  getTypeName() {
    if (this.contactsAccountsID)
      var findContactsAccounts = this.contactsAccounts.find((contactAccount) => contactAccount.value == this.contactsAccountsID);
    if (findContactsAccounts) {
      return findContactsAccounts.label;
    }
    else
      return "";
  }

  onChangePortalRotate(evt) {
    if (evt.checked == true) {

    }
  }

  public async emailAuthSettingAdd() {
    try {
      this.loader.show();
      const data = {
        Data: {
          TenancyName: this.office365SmtpSendForm.value.office365SmtpSendName,
          Type: 'Office365Email'
        }
      };

      const response = await this.service.emailAuthSettingAdd(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.office365SmtpSendForm.patchValue({
            office365SmtpSendName: ""
          });
          this.emailAuthSettingList();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365SavingSmtp"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SavingSmtp"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async emailAuthSettingList() {
    try {
      this.loader.show();
      this.office365EmailAuthList = [];
      const response = await this.service.emailAuthSettingList().toPromise();

      if (response && response.Office365TenancyList && response.Office365TenancyList.length > 0) {
        response.Office365TenancyList.forEach((item => {
          this.office365EmailAuthList.push({
            AuthSettingID: item.AuthSettingID,
            Tenancy: item.Tenancy
          })
        }))
      }


    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SmtpList"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public deleteEmailAuthSetting(tableTitle: string, record: any) {
    this.isConfirmation = true;
    this.confirmationMessage = this.translate.instant("langConfirmDeleteO365Smtp") + record.Tenancy + "?";
    this.confirmationMessageHeader = this.translate.instant("langDeleteSmtp");
    this.confirmationId = record.AuthSettingID.toString();
    this.confirmationType = 'DeleteEmailAuth';
    this.objectID = record.AuthSettingID;
  }

  private delEmailAuthSetting(id: string) {

    const data = {
      Data: {
        AuthSettingID: id
      }
    };

    this.service.deleteEmailAuthSetting(data).subscribe(response => {
      if (response.Status === true) {

        this.emailAuthSettingList();

        this.toastr.success(response.Message);
        this.closeConfirmation();
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      }
    }, error => {
      this.toastr.error(this.translate.instant("langErrorO365DelSmtp"));
      throw error;
    });
  }

  public async emailAuthSettingDetails(record) {
    try {
      var self = this;
      self.loader.show();
      self.office365SmtpSettingForm.reset({});

      const response = await this.service.emailAuthSettingDetails(record.AuthSettingID).toPromise();

      self.smtpDetailModel = response;

      self.office365SmtpSettingForm.patchValue({
        smtpSettingServer: self.smtpDetailModel.Server.Text,
        smtpSettingDirectoryID: self.smtpDetailModel.DirectoryID.Text,
        smtpSettingAppID: self.smtpDetailModel.AppID.Text,
        smtpSettingKeyValue: this.smtpDetailModel.KeyValue.Text,
        smtpUsername: this.smtpDetailModel.Username.Text,
        settingID: record.AuthSettingID
      });

      self.smtpSettingModal.show();

    } catch (error) {
      self.toastr.error(self.translate.instant("langErrorO365SmtpSetting"));
      throw error;
    } finally {
      self.loader.hide();
    }
  }

  public async emailAuthSettingDetailsupdate() {
    try {
      this.loader.show();
      const data = {
        Data: {
          SettingID: this.office365SmtpSettingForm.value.settingID,
          Server: this.office365SmtpSettingForm.value.smtpSettingServer,
          DirectoryID: this.office365SmtpSettingForm.value.smtpSettingDirectoryID,
          AppID: this.office365SmtpSettingForm.value.smtpSettingAppID,
          KeyValue: this.office365SmtpSettingForm.value.smtpSettingKeyValue,
          Username: this.office365SmtpSettingForm.value.smtpUsername,
        }
      };

      const response = await this.service.emailAuthSettingDetailsupdate(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.emailAuthSettingList();
          this.toastr.success(response.Message);
          this.close();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365SavingSmtpSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SavingSmtpSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

}

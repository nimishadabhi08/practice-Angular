import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AteraService } from './service/atera.service';
import { Router } from '@angular/router';
import {
  AteraModel, RadioOption,
  AteraDeviceTypeMappingModel,
  AteraSiteMappingsModel,
  DeviceType,
  ForeignSite,
  SiteOption,
  AteraDefaultContactType,
  AteraImportDeviceModel,
  AteraFolderMappingsModel

} from './models/response/atera-model';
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
  selector: 'app-integration-atera',
  templateUrl: './atera.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AteraComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  @ViewChild('deviceMappingRuleModal', { static: true }) public deviceMappingRuleModal: ModalDirective;


  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;
  public folderMappingGroup: UntypedFormGroup;

  ateraModel: AteraModel;
  ateraSiteMappingsModel: AteraSiteMappingsModel;
  ateraFolderMappingsModel: AteraFolderMappingsModel;
  ateraDeviceTypeMappingModel: AteraDeviceTypeMappingModel;
  ateraImportDeviceModel: AteraImportDeviceModel
  ateraForm: UntypedFormGroup;

  public defaultContactTypeOptions: any[] = [];
  public deviceTypeOptions: any[] = [];
  public dhcpOptions: any[] = [];

  public foreignSiteOptions: any[] = [];
  public foreignFolderOptions: any[] = [];

  public selectedDeviceMappingRule: any;

  importDeviceResponse: string = "";
  importContactResponse: string = "";
  importContractResponse: string = "";

  customerList: any[] = [];


  selectedDeviceTypeMappingFilter: string = "";
  selectedForeignField: string = "";
  selectedDeviceTypeMappingFilterValue: string = "";
  selectedDeviceType: string = "";

  public siteMappingsModel: AteraSiteMappingsModel;
  public folderMappingsModel: AteraFolderMappingsModel;

  public companyOptions: PrimeOption[] = [];

  public configurationFilled: boolean = false;

  get ateraEnable(): AbstractControl { return this.ateraForm.get('ateraEnable'); }
  get ateraContactSync(): AbstractControl { return this.ateraForm.get('ateraContactSync'); }
  get ateraContractSync(): AbstractControl { return this.ateraForm.get('ateraContractSync'); }
  get ateraDeviceSync(): AbstractControl { return this.ateraForm.get('ateraDeviceSync'); }
  get ateraClientCreate(): AbstractControl { return this.ateraForm.get('ateraClientCreate'); }
  get ateraKey(): AbstractControl { return this.ateraForm.get('ateraKey'); }
  get ateraDefaultContactType(): AbstractControl { return this.ateraForm.get('ateraDefaultContactType'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  baseURL: any;
  current_user: any;
  constructor(
    private service: AteraService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private appConfig: AppConfig,
    private storageManager: LocalStoreManager,
    private sharedService: SharedService
  ) {
    this.baseURL = this.appConfig.config.rootURL;
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    this.ateraForm = this.fb.group({
      ateraEnable: ['', Validators.required],
      ateraContactSync: ['', Validators.required],
      ateraContractSync: ['', Validators.required],
      ateraDeviceSync: ['', Validators.required],
      ateraClientCreate: ['', Validators.required],
      ateraKey: ['', Validators.required],
      ateraDefaultContactType: ['', Validators.required]
    });

    this.siteMappingGroup = this.fb.group({});
    this.folderMappingGroup = this.fb.group({});

    this.getSetting()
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

      this.ateraModel = response;

      this.defaultContactTypeOptions = [];
      this.defaultContactTypeOptions.push({
        label: "Select Default Contact Type",
        value: ""
      });

      this.ateraModel.AteraDefaultContactType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultContactTypeOptions.push({
          label: item.ContactType,
          value: item.ContactTypeID
        });
      });

      if (this.ateraModel.AteraKey.Text != "")
        this.ateraModel.AteraKey.Text = "********";

      var defaultContactType = this.ateraModel.AteraDefaultContactType.Value.toString();
      if (defaultContactType == "0")
        defaultContactType = "";

      this.ateraForm.patchValue({
        ateraEnable: this.ateraModel.AteraEnable.Value,
        ateraContactSync: this.ateraModel.AteraContactSync.Value,
        ateraContractSync: this.ateraModel.AteraContractSync.Value,
        ateraDeviceSync: this.ateraModel.AteraDeviceSync.Value,
        ateraClientCreate: this.ateraModel.AteraClientCreate.Value,
        ateraKey: this.ateraModel.AteraKey.Text,
        ateraDefaultContactType: this.defaultContactTypeOptions.find(i => i.value === defaultContactType).value,
      });



      if (this.ateraModel.AteraKey.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingAteraError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      this.ateraDeviceTypeMappingModel = null;

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.ateraDeviceTypeMappingModel = response;

      this.ateraDeviceTypeMappingModel.ForeignTypes.forEach(item => {
        item.DHCP = item.DHCP.toString();
      });

      this.deviceTypeOptions = [];
      this.deviceTypeOptions.push({
        label: "",
        value: "",
        selected: false
      });

      this.dhcpOptions = [];
      this.dhcpOptions.push({
        label: "ON",
        value: "ON",
        selected: false
      });

      this.dhcpOptions.push({
        label: "OFF",
        value: "OFF",
        selected: false
      });

      this.ateraDeviceTypeMappingModel.Dropdowns[0].DeviceTypes.forEach((item: DeviceType) => {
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

  public async deviceTypeMappingChange($event, foreignType, is_dhcp) {
    try {
      this.loader.show();
      const data = {
        ItemType: "Atera",
        Data: {
          DeviceTypeID: foreignType.DeviceTypeID,
          ForeignDeviceTypeName: foreignType.ForeignType,
          DHCP: foreignType.DHCP
        }
      };


      if (is_dhcp)
        data.Data.DHCP = $event.target.options[$event.target.options.selectedIndex].value;
      else
        data.Data.DeviceTypeID = $event.target.options[$event.target.options.selectedIndex].value;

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

  public async testSetting() {
    try {
      this.loader.show();
      const data = {
        Data: {
          AteraKey: this.ateraForm.value.ateraKey
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message, "", {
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
          this.toastr.error(this.translate.instant('langTestAteraError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestAteraError'));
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
          AteraEnable: this.ateraForm.value.ateraEnable,
          AteraContactSync: this.ateraForm.value.ateraContactSync,
          AteraContractSync: this.ateraForm.value.ateraContractSync,
          AteraDeviceSync: this.ateraForm.value.ateraDeviceSync,
          AteraClientCreate: this.ateraForm.value.ateraClientCreate,
          AteraKey: this.ateraForm.value.ateraKey,
          AteraDefaultContactType: this.ateraForm.value.ateraDefaultContactType,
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
          this.toastr.error(this.translate.instant('langSavingAteraError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingAteraError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async importDevices(page: number = 1, importedDevice: number = 0, message : any = "") {
    try {
      this.loader.show();
      this.importDeviceResponse = ""
      const response = await this.service.importDevices(page).toPromise();

      
      if (response) {
        if (response.Status === true) {
          if (page < parseInt(response.TotalPages)) {
            importedDevice = importedDevice + parseInt(response.ImportedDevices);
            message = message + "<br>" + response.Message;
            this.importDevices(page + 1, importedDevice, message);
          }
          else {
            if (importedDevice == 0)
              importedDevice = parseInt(response.ImportedDevices);
            else
              importedDevice = importedDevice + parseInt(response.ImportedDevices);
            message = message + "<br>" + response.Message;
            this.importDeviceResponse = "Imported: " + importedDevice + " devices<br>" + message;
            this.loader.hide();
          }
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
          this.loader.hide();
        } else {
          this.toastr.error(this.translate.instant('langImportDeviceError'));
          console.log('response: ', response);
          this.loader.hide();
        }
      }
      else
        this.loader.hide();
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportDeviceError'));
      throw error;
    } finally {
      //this.loader.hide();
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

  public async importContracts() {
    try {
      this.loader.show();
      this.importContactResponse = "";
      const response = await this.service.imprtContracts().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importContractResponse = response.Message;
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langImportContractError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportContractError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public getSiteMappings() {
    this.loader.show();
    this.ateraFolderMappingsModel = null;
    this.ateraSiteMappingsModel = null;
    this.siteMappingsModel = null;
    this.folderMappingsModel = null;
    this.service.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingSiteMappingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.foreignSiteOptions = [];
        this.ateraSiteMappingsModel = response;

        this.companyOptions = [];
        this.siteOptions = [];
        this.siteMappingsModel = response;

        this.siteMappingsModel.ForeignSites.forEach(item => {
          item.MappedClientID = item.MappedClientID.toString();
          item.MappedSiteID = item.MappedSiteID.toString();

          this.siteMappingGroup.addControl(item.ForeignClientID.toString(), this.fb.group({
            company: item.MappedClientID,
            site: item.MappedSiteID === '0' ? '' : item.MappedSiteID,
          }));

          this.siteOptions.push({
            ForeignClientID: item.ForeignClientID.toString(),
            options: this.getSiteOptionsByClientId(item.MappedClientID)
          });

        });

        this.siteMappingsModel.Dropdowns[0].Clients.forEach(c => {
          this.companyOptions.push({
            label: c.ClientName,
            value: c.ClientID
          });
        });

      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingSiteMappingError'));
      throw error;
    });
  }


  private getSiteOptionsByClientId(id: string): PrimeOption[] {
    const result: PrimeOption[] = [];

    this.siteMappingsModel.Sites.forEach(s => {
      if (s.ClientID.toString() === '' || s.ClientID.toString() === '0' || id === s.ClientID.toString()) {
        result.push({
          label: s.SiteName,
          value: s.SiteID.toString()
        });
      }
    });

    return result;
  }

  public getSiteOptionsByForeignSiteID(foreignClientID: number): PrimeOption[] {
    return this.siteOptions.find(so => so.ForeignClientID === foreignClientID.toString()).options;
  }

  public onCompanyChange(event, foreignClientID: number) {
    const index = this.siteOptions.findIndex(so => so.ForeignClientID === foreignClientID.toString());
    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.siteMappingsModel.ForeignSites[index].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[index].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [foreignClientID]: {
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(foreignClientID);
  }

  private updateSiteMapping(foreignClientID: number) {
    if (this.siteMappingGroup.value[foreignClientID].company === '0' && this.siteMappingGroup.value[foreignClientID].site === '') {
      return;
    }

    this.loader.show();

    var item = this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID);
    const data = {
      Data: {
        ForeignSiteID: foreignClientID,
        ForeignSiteName: item.ForeignSiteName,
        CompanyID: item.MappedClientID,
        CompanyName: item.MappedClientName,
        SiteID: this.siteMappingGroup.value[foreignClientID].site,
        SiteName: this.siteMappingGroup.value[foreignClientID].site === '0'
          ? item.ForeignSiteName
          : this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignClientID].site).SiteName
      }
    };


    if (data.Data.SiteID == "0" || data.Data.SiteID == "0")
      data.Data.SiteName = data.Data.ForeignSiteName;


    this.service.updateSiteMapping(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Success === false) this.toastr.error(response.Message);
      if (response && response.Success === true) {
        this.toastr.success(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langUpdatingSiteMappingError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langUpdatingSiteMappingError'));
      throw error;
    });
  }

  public async getImportDeviceSetting() {
    try {
      this.loader.show();
      this.ateraImportDeviceModel = await this.service.getImportDeviceSetting().toPromise();
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingAteradeviceImportSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onToggleIntegrationSyncDeviceDeletion(event) {
    try {
      this.loader.show();
      const data = {
        Data: {

        }
      };

      const response = await this.service.toggleIntegrationSyncDeviceDeletion().toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onToggleIntegrationSyncSite(event) {
    try {
      this.loader.show();
      const data = {
        ItemType: "Atera",
        Data: {}
      };

      const response = await this.service.toggleIntegrationSyncSite(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onToggleIntegrationSyncSNMPDevices(event) {
    try {
      this.loader.show();
      const data = {
        Data: {
          Value: event.checked
        }
      };

      const response = await this.service.toggleIntegrationSyncSNMPDevices(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }


  public getFolderMappings() {
    this.loader.show();
    this.ateraFolderMappingsModel = null;
    this.ateraSiteMappingsModel = null;
    this.siteMappingsModel = null;
    this.folderMappingsModel = null;
    this.service.getFolderMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingFolderMappingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.foreignFolderOptions = [];
        this.ateraFolderMappingsModel = response;

        this.companyOptions = [];
        this.siteOptions = [];
        this.folderMappingsModel = response;

        this.folderMappingsModel.ForeignFolders.forEach(item => {
          item.MappedClientID = item.MappedClientID.toString();
          item.MappedSiteID = item.MappedSiteID.toString();

          this.folderMappingGroup.addControl(item.ForeignClientID.toString(), this.fb.group({
            company: item.MappedClientID,
            site: item.MappedSiteID === '0' ? '' : item.MappedSiteID,
          }));

          this.siteOptions.push({
            ForeignClientID: item.ForeignClientID.toString(),
            options: this.getFolderSiteOptionsByClientId(item.MappedClientID)
          });

        });

        this.folderMappingsModel.Dropdowns[0].Clients.forEach(c => {
          this.companyOptions.push({
            label: c.ClientName,
            value: c.ClientID
          });
        });

      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingFolderMappingError'));
      throw error;
    });
  }


  private getFolderSiteOptionsByClientId(id: string): PrimeOption[] {
    const result: PrimeOption[] = [];

    this.folderMappingsModel.Sites.forEach(s => {
      if (s.ClientID.toString() === '' || s.ClientID.toString() === '0' || id === s.ClientID.toString()) {
        result.push({
          label: s.SiteName,
          value: s.SiteID.toString()
        });
      }
    });

    return result;
  }

  public onFolderCompanyChange(event, foreignClientID: number) {
    const index = this.siteOptions.findIndex(so => so.ForeignClientID === foreignClientID.toString());
    this.siteOptions[index].options = this.getFolderSiteOptionsByClientId(event.clientId);
    this.siteMappingsModel.ForeignSites[foreignClientID].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[foreignClientID].MappedClientName = event.clientName;

    this.folderMappingGroup.patchValue({
      [foreignClientID]: {
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateFolderMapping(foreignClientID);
  }

  private updateFolderMapping(foreignClientID: number) {
    if (this.folderMappingGroup.value[foreignClientID].company === '0' || this.folderMappingGroup.value[foreignClientID].site === '') {
      return;
    }

    this.loader.show();

    const data = {
      Data: {
        ForeignFolderID: foreignClientID,
        ForeignFolderName: this.folderMappingsModel.ForeignFolders.find(fs => fs.ForeignClientID === foreignClientID).ForeignFolderName,
        CompanyID: this.folderMappingGroup.value[foreignClientID].company,
        CompanyName: this.companyOptions.find(i => i.value === this.folderMappingGroup.value[foreignClientID].company).label,
        SiteID: this.folderMappingGroup.value[foreignClientID].site,
        SiteName: this.folderMappingsModel.Sites.find(s => s.SiteID.toString() === this.folderMappingGroup.value[foreignClientID].site).SiteName,
      }
    };


    if (data.Data.SiteID == "0" || data.Data.SiteID == "0")
      data.Data.SiteName = data.Data.ForeignFolderName;


    this.service.updateFolderMapping(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Success === false) this.toastr.error(response.Message);
      if (response && response.Success === true) {
        this.toastr.success(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langUpdatingFolderMappingError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langUpdatingFolderMappingError'));
      throw error;
    });
  }
  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=Atera');
  }
}

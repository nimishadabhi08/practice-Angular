import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { DomotzService } from './service/domotz.service';
import { Router } from '@angular/router';
import {
  DomotzModel, Client,
  DeviceTypeDropdown,
  DomotzSiteSettingModel,
  DomotzDeviceTypeMappingsModel,
  DeviceType,
  ForeignSite,
  SiteOption,
  Site
} from './models/response/domotz-model';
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
import { AppConfig } from '../../../../../app.config';
import { IframeModalomponent } from '../../../../../shared/iframe-modal/iframe-modal.component';
import { SharedService } from '../../../../../shared/shared.service';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';

declare let moment: any;

@Component({
  selector: 'app-integration-domotz',
  templateUrl: './domotz.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DomotzComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  @ViewChild('deviceMappingRuleModal', { static: true }) public deviceMappingRuleModal: ModalDirective;


  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;

  domotzModel: DomotzModel;
  public siteMappingsModel: DomotzSiteSettingModel;
  domotzDeviceTypeMappingModel: DomotzDeviceTypeMappingsModel;
  domotzForm: UntypedFormGroup;
  domotzImportForm: UntypedFormGroup;

  public deviceTypeOptions: any[] = [];
  public foreignSiteOptions: any[] = [];

  importDeviceResponse: string = "";

  siteListForImportDevices: any;

  get domotzEnable(): AbstractControl { return this.domotzForm.get('domotzEnable'); }
  get domotzDisableSiteSync(): AbstractControl { return this.domotzImportForm.get('domotzDisableSiteSync'); }
  get domotzServer(): AbstractControl { return this.domotzForm.get('domotzServer'); }
  get domotzApiKey(): AbstractControl { return this.domotzForm.get('domotzApiKey'); }
  public dataDomotzDisableSiteSync
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;
  baseURL: any;

  selectedSiteImportList: any[] = [];
  selectedSiteImportCount: number = 0;
  current_user: any;
  constructor(
    private service: DomotzService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private appConfig: AppConfig,
    private sharedService: SharedService,
    private storageManager: LocalStoreManager,
  ) {
    this.baseURL = this.appConfig.config.rootURL;
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    this.domotzForm = this.fb.group({
      domotzEnable: [''],
      domotzServer: ['', Validators.required],
      domotzApiKey: ['', Validators.required]
    });

    this.domotzImportForm = this.fb.group({
      domotzDisableSiteSync: ['']
    });

    this.siteMappingGroup = this.fb.group({});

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

      this.domotzModel = response;

      if (this.domotzModel.DomotzAPIKey.Text != "")
        this.domotzModel.DomotzAPIKey.Text = "********";

      this.domotzForm.patchValue({
        domotzEnable: this.domotzModel.DomotzEnable.Value,
        domotzServer: this.domotzModel.DomotzServer.Text,
        domotzApiKey: this.domotzModel.DomotzAPIKey.Text
      });

      var domotzDisableSiteSyncResponse = false;
      try {
        domotzDisableSiteSyncResponse = this.domotzModel.Tabs[3].DomotzDisableSiteSync.Value;
      }
      catch (e) {

      }
      this.domotzImportForm.patchValue({
        domotzDisableSiteSync: domotzDisableSiteSyncResponse
      });

      if (this.domotzModel.DomotzAPIKey.Text &&
        this.domotzModel.DomotzServer.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingDomotzSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.domotzDeviceTypeMappingModel = response;

      this.deviceTypeOptions = [];
      this.deviceTypeOptions.push({
        label: "",
        value: "",
        selected: false
      });

      this.domotzDeviceTypeMappingModel.Dropdowns[0].DeviceTypes.forEach((item: DeviceType) => {
        this.deviceTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID,
          selected: item.Selected
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingDeviceTypeInfoError'));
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
          DomotzServer: this.domotzForm.value.domotzServer,
          DomotzAPIKey: this.domotzForm.value.domotzApiKey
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
          this.toastr.error(this.translate.instant('langTestDomotzSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestDomotzSettingError'));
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
          DomotzEnable: this.domotzForm.value.domotzEnable,
          domotzDisableSiteSync: this.domotzImportForm.value.domotzDisableSiteSync,
          DomotzServer: this.domotzForm.value.domotzServer,
          DomotzAPIKey: this.domotzForm.value.domotzApiKey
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
          this.toastr.error(this.translate.instant('langSavingDomotzSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingDomotzSettingError'));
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
          ForeignDeviceTypeName: foreignType.ForeignType,
          ForeignDeviceTypeID: foreignType.ForeignTypeID,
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

  public getSiteMappings() {
    this.loader.show();
    this.service.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingSiteMappingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.foreignSiteOptions = [];

        this.siteOptions = [];
        this.siteMappingsModel = response;

        this.siteMappingsModel.ForeignSites.forEach(item => {
          item.MappedClientID = item.MappedClientID.toString();
          item.MappedSiteID = item.MappedSiteID.toString();

          this.siteMappingGroup.addControl(item.ForeignSiteID.toString(), this.fb.group({
            site: item.MappedSiteID === '0' ? '' : item.MappedSiteID,
          }));

          this.siteOptions.push({
            ForeignSiteID: item.ForeignSiteID.toString(),
            options: this.getSiteOptionsByClientId(item.MappedClientID)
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

  public getSiteOptionsByForeignSiteID(foreignSiteID: number): PrimeOption[] {
    return this.siteOptions.find(so => so.ForeignSiteID === foreignSiteID.toString()).options;
  }

  public onCompanyChange(event, foreignSiteID: number) {
    const index = this.siteOptions.findIndex(so => so.ForeignSiteID === foreignSiteID.toString());
    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.siteMappingsModel.ForeignSites[index].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[index].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [foreignSiteID]: {
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(foreignSiteID);
  }

  private updateSiteMapping(foreignSiteId: number) {
    if (this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientID === '0'
      || this.siteMappingGroup.value[foreignSiteId].site === '') {
      return;
    }
    this.loader.show();
    const data = {
      Data: {
        ForeignSiteCode: foreignSiteId,
        ForeignSiteName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName,
        CompanyID: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientName,
        SiteID: this.siteMappingGroup.value[foreignSiteId].site,
        SiteName: this.siteMappingGroup.value[foreignSiteId].site === '0'
          ? this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName
          : this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignSiteId].site).SiteName,
      }
    };

    this.service.updateSiteMapping(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.loader.hide();
      if (response && response.Success === false) this.toastr.error(response.Message);
      if (response && response.Success === true) {
        this.toastr.success(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langUpdatingSiteMappingError'));
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langUpdatingSiteMappingError'));
      throw error;
    });
  }

  public async getSiteListForImport() {
    try {
      this.loader.show();
      this.siteListForImportDevices = null;
      this.selectedSiteImportCount = 0;
      const response = await this.service.getSiteListForImport().toPromise();

      if (response) {
        this.siteListForImportDevices = response;
        if (this.siteListForImportDevices.length == 0) {
          this.toastr.error(this.translate.instant('langNoSitesFoundForImport'));
        }
        else {
          this.siteListForImportDevices.forEach((item: any) => {
            item.SiteImported = false;
            item.Message = "";
            item.ProcessStatus = "";
            this.selectedSiteImportList.push(item);
          });

          this.doImportSiteDevice();
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportSiteListDeviceError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async doImportSiteDevice() {

    if (this.selectedSiteImportCount < this.selectedSiteImportList.length) {
      const item = this.selectedSiteImportList[this.selectedSiteImportCount]
      item.ProcessStatus = "STARTED";
      this.importDeviceResponse = ""
      const response = await this.service.importDevicesBySite(item.clientid, item.siteid, item.foreignsitecode).toPromise();

      if (response.Status === true) {
        item.SiteImported = true;
        item.ProcessStatus = "COMPLETED";
      } else if (response.Status === false) {
        item.SiteImported = false;
        item.Message = response.Message;
      } else {
        this.toastr.error(this.translate.instant('langImportDeviceError'));
        console.log('response: ', response);
      }

      this.selectedSiteImportCount++;
      this.doImportSiteDevice();
    }
    else {
      this.selectedSiteImportCount = 0;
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

  updateDisableSiteSync() {
    const data = {
      ItemType: 'Domotz',
      Data: {
        DomotzDisableSiteSync: this.domotzDisableSiteSync.value,
      }
    };
    this.service.updateDisableSiteSync(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.loader.hide();
      if (response && response.Status === true) {
        this.toastr.success(response.Message);
      } else {
        this.toastr.error(response.Message);
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langUpdatingSiteDisableSyncError'));
      throw error;
    });
  }

  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=Domotz');
  }
}

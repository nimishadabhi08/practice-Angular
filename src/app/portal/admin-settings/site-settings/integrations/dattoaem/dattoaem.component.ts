import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { DattoAEMService } from './service/dattoaem.service';
import { Router } from '@angular/router';
import {
  AEMModel, Dropdown, DeviceTypeDropdown,
  AEMSiteSettingModel,
  ForeignSite,
  SiteOption,
  DeviceTypeMappingModel,
  RadioOption,
  DeviceType
} from './models/response/dattoaem-model';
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
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { SharedService } from '../../../../../shared/shared.service';

declare let moment: any;

@Component({
  selector: 'app-integration-datto-aem',
  templateUrl: './dattoaem.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DattoAEMComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;

  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;

  aemModel: AEMModel;
  aemSiteMappingModel: AEMSiteSettingModel;
  aemDeviceTypeMappingModel: DeviceTypeMappingModel;
  aemForm: UntypedFormGroup;
  aemImportForm: UntypedFormGroup;

  public aemServerOptions: any[] = [];
  public deviceTypeOptions: any[] = [];

  public foreignSiteOptions: any[] = [];

  importDeviceResponse: string = "";

  public dattoDeleteSyncOptions: any = [];
  importDevicePageMessage: string = "";

  get aemEnable(): AbstractControl { return this.aemForm.get('aemEnable'); }
  get aemDisableSiteSync(): AbstractControl { return this.aemImportForm.get('aemDisableSiteSync'); }
  get aemServer(): AbstractControl { return this.aemForm.get('aemServer'); }
  get aemKey(): AbstractControl { return this.aemForm.get('aemKey'); }
  get aemSecretKey(): AbstractControl { return this.aemForm.get('aemSecretKey'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;
  baseURL: any;
  current_user: any;
  isDattoemErrorDisplay: boolean = false;
  importDeviceUrls: any;
  importDeviceIndex: number;
  importDevicesCount: number;
  constructor(
    private service: DattoAEMService,
    private toastr: ToastrService,
    private router: Router,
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
    this.aemForm = this.fb.group({
      aemEnable: [''],
      aemServer: ['', Validators.required],
      aemKey: ['', Validators.required],
      aemSecretKey: ['', Validators.required]
    });
    this.aemImportForm = this.fb.group({
      aemDisableSiteSync: ['']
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

      this.aemModel = response;

      this.aemServerOptions = [];

      this.aemModel.AEMServer.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.aemServerOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      if (this.aemModel.AEMSecretKey.Text != "")
        this.aemModel.AEMSecretKey.Text = "********";

      if (this.aemModel.AEMKey.Text != "")
        this.aemModel.AEMKey.Text = "********";

      var aemSelectedServr = this.aemModel.AEMServer.Value.toString();

      this.aemForm.patchValue({
        aemEnable: this.aemModel.AEMEnable.Value,
        aemServer: this.aemServerOptions.find(i => i.value === aemSelectedServr).value,
        aemKey: this.aemModel.AEMKey.Text,
        aemSecretKey: this.aemModel.AEMSecretKey.Text
      });
      var aemDisableSiteSyncResponse = false;
      try {
        aemDisableSiteSyncResponse = this.aemModel.Tabs[3].AEMDisableSiteSync.Value;
      }
      catch (e) {

      }
      this.aemImportForm.patchValue({
        aemDisableSiteSync: aemDisableSiteSyncResponse
      });
      if (this.aemModel.AEMKey.Text && this.aemModel.AEMSecretKey.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingDattoAEMError'));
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
          AEMServer: this.aemForm.value.aemServer,
          AEMKey: this.aemForm.value.aemKey,
          AEMSecretKey: this.aemForm.value.aemSecretKey,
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
          this.toastr.error(this.translate.instant('langTestDattoAEMError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestDattoAEMError'));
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
          AEMEnable: this.aemForm.value.aemEnable,
          AEMDisableSiteSync: this.aemImportForm.value.aemDisableSiteSync,
          AEMServer: this.aemForm.value.aemServer,
          AEMKey: this.aemForm.value.aemKey,
          AEMSecretKey: this.aemForm.value.aemSecretKey,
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
          this.toastr.error(this.translate.instant('langSavingDattoAEMError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingDattoAEMError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }



  public importDevices(nextPageURL: any = "",pagCount : number = 1,importedDevice : number = 0) {

    this.loader.show();
    this.importDeviceResponse = ""

    if (nextPageURL == "") {
      this.importDeviceResponse = "Importing Page " + pagCount;
    }

    this.service.importDevices(this.aemImportForm.value.aemDisableSiteSync,nextPageURL).subscribe(response => {
      this.loader.hide();
      if (response) {
        if (response.Status === true) {
          if (response.NextPageUrl) {
            importedDevice = importedDevice + parseInt(response.ImportedDevice);
            this.importDevices(response.NextPageUrl, pagCount + 1, importedDevice);
          }
          else {
            if (importedDevice == 0)
              importedDevice = parseInt(response.ImportedDevice);
            else
              importedDevice = importedDevice + parseInt(response.ImportedDevice);
            this.importDeviceResponse = "Imported: " + importedDevice + " devices<br>";
          }
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langImportingDeviceError'));
          console.log('response: ', response);
        }
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langImportingDeviceError'));
      throw error;
    });
  }

  public getSiteMappings() {
    this.aemSiteMappingModel = null;
    this.loader.show();
    this.service.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingSiteMappingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.foreignSiteOptions = [];
        this.aemSiteMappingModel = response;

        this.siteOptions = [];

        this.aemSiteMappingModel.ForeignSites.forEach(item => {
          item.MappedClientID = item.MappedClientID.toString();
          item.MappedSiteID = item.MappedSiteID.toString();

          this.siteMappingGroup.addControl(item.ForeignClientID.toString(), this.fb.group({
            company: item.MappedClientID,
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

    this.aemSiteMappingModel.Sites.forEach(s => {
      if (s.ClientID.toString() === '' || s.ClientID.toString() === '0' || id === s.ClientID.toString()) {
        result.push({
          label: s.SiteName,
          value: s.SiteID.toString()
        });
      }
    });

    return result;
  }

  public getSiteOptionsByForeignSiteID(foreignSiteId: string): PrimeOption[] {
    return this.siteOptions.find(so => so.ForeignSiteID === foreignSiteId.toString()).options;
  }

  public onCompanyChange(event, foreignSiteId: string) {
    const index = this.siteOptions.findIndex(so => so.ForeignSiteID === foreignSiteId.toString());
    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.aemSiteMappingModel.ForeignSites[index].MappedClientID = event.clientId.toString();
    this.aemSiteMappingModel.ForeignSites[index].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [foreignSiteId]: {
        site: this.siteOptions[index].options[0].value,
        company: event.clientId.toString()
      }
    });

    this.updateSiteMapping(foreignSiteId);
  }

  private updateSiteMapping(foreignSiteId: string) {
    if (this.siteMappingGroup.value[foreignSiteId].company === '0'
      || this.siteMappingGroup.value[foreignSiteId].site === '') {
      return;
    }

    const indexForeignSite = this.aemSiteMappingModel.ForeignSites.findIndex(sm => sm.ForeignSiteID === foreignSiteId);

    const data = {
      Data: {
        ForeignSiteID: foreignSiteId,
        ForeignSiteName: this.aemSiteMappingModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName,
        CompanyID: this.aemSiteMappingModel.ForeignSites[indexForeignSite].MappedClientID,
        CompanyName: this.aemSiteMappingModel.ForeignSites[indexForeignSite].MappedClientName,
        SiteID: this.siteMappingGroup.value[foreignSiteId].site,
        SiteName: this.siteMappingGroup.value[foreignSiteId].site === '0'
          ? this.aemSiteMappingModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName
          : this.aemSiteMappingModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignSiteId].site).SiteName,
      }
    };

    this.service.updateSiteMapping(data).pipe(
      takeUntil(this._ngUnsubscribe)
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

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.aemDeviceTypeMappingModel = response;

      this.deviceTypeOptions = [];
      this.deviceTypeOptions.push({
        label: "",
        value: "",
        selected: false
      });

      this.aemDeviceTypeMappingModel.Dropdowns[0].DeviceTypes.forEach((item: DeviceType) => {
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
  updateDisableSiteSync() {
    const data = {
      ItemType: 'AEM',
      Data: {
        AEMDisableSiteSync: this.aemDisableSiteSync.value,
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
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=AEM');
  }

  public importDeviceAEMImportDevicesPageUrls() {
    this.loader.show();
    const data = {
      ItemType: "AEM",
      Data: {}
    }

    this.importDeviceResponse = ""
    this.isDattoemErrorDisplay = false;
    this.service.getAEMImportDevicesPageUrls(data).subscribe((response) => {
      if (response && response.Status === true) {
        if (response.Urls) {
          this.importDevicesCount = response.Urls.length;
          this.importDeviceIndex = 0;
          this.importDeviceUrls = response.Urls;
          this.importPostDataStruct();
          this.importDeviceIndex++;
        } else {
          this.toastr.error(response.Message);
        }
      }
    }, (error) => {
     
      this.loader.hide();
      this.toastr.error(this.translate.instant('langImportingDeviceError'));
      throw error;
    });
  }

  importPostDataStruct() {
    if (this.importDeviceIndex <= this.importDevicesCount) {
      var url = this.importDeviceUrls[this.importDeviceIndex];
      console.log(url);
      const data = {
        ItemType: "AEM",
        Data: {
          AEMImportDevicesUrl: url.AEMImportDevicesUrl,
        }
      }

      if (this.importDeviceIndex == this.importDevicesCount - 1) {
        data.Data['LastRequest'] = true
      }

      this.service.importDevicesForPages(data).subscribe((response) => {
        if (response && response.Status == true) {
          this.importDeviceResponse = response.Message;
          this.importDeviceIndex++;
          this.importPostDataStruct();
        }
      }, (error) => {
        this.loader.hide();
        this.importDeviceIndex++;
        this.importPostDataStruct();
        if (error && !this.isDattoemErrorDisplay) {
          this.isDattoemErrorDisplay = true;
          if (error == '522 Gateway Time-out') {
            this.toastr.error(this.translate.instant('langImoportDeviceError'), 'Time-out', {
              timeOut: 10000,
            });
          }
          else
            this.toastr.error(this.translate.instant('langImportingDeviceError'));
        }
        throw error;
      });
    }
    else
      this.loader.hide();
  }

  //importPage() {
  //  if (this.importDeviceIndex <= this.importDevicesCount) {
  //    if (this.importDeviceIndex != this.importDevicesCount - 1) {
  //      this.importPostDataStruct(this.importDeviceUrls[this.importDeviceIndex]);
  //    }
  //    else if (this.importDeviceIndex == this.importDevicesCount - 1) {
  //      this.importPostDataStruct(this.importDeviceUrls[this.importDeviceIndex], true);
  //    }
  //  }
  //  else {
  //    this.loader.hide();
  //  }
  //}
}

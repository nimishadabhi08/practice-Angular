import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { MerakiService } from './service/meraki.service';
import { Router } from '@angular/router';
import {
  MerakiModel, Client,
  DeviceTypeDropdown,
  MerakiSiteSettingModel,
  MerakiDeviceTypeMappingsModel,
  DeviceType,
  ForeignSite,
  SiteOption,
  Site
} from './models/response/meraki-model';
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
import Swal from 'sweetalert2';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
declare let moment: any;

@Component({
  selector: 'app-integration-meraki',
  templateUrl: './meraki.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class MerakiComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  @ViewChild('deviceMappingRuleModal', { static: true }) public deviceMappingRuleModal: ModalDirective;

  
  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;

  merakiModel: MerakiModel;
  public siteMappingsModel: MerakiSiteSettingModel;
  merakiDeviceTypeMappingModel: MerakiDeviceTypeMappingsModel;
  merakiForm: UntypedFormGroup;
  merakiImportForm: UntypedFormGroup;

  public deviceTypeOptions: any[] = [];
  public foreignSiteOptions: any[] = [];
  importDeviceResponse: string = "";

  get merakiEnable(): AbstractControl { return this.merakiForm.get('merakiEnable'); }
  get merakiDisableSiteSync(): AbstractControl { return this.merakiImportForm.get('merakiDisableSiteSync'); }
  get merakiApiKey(): AbstractControl { return this.merakiForm.get('merakiApiKey'); }
  public datamerakiDisableSiteSync
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;
  baseURL: any;
  current_user: any;
  constructor(
    private service: MerakiService,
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
    this.merakiForm = this.fb.group({
     merakiEnable: [''],
      merakiApiKey: ['', Validators.required]
    });

    this.merakiImportForm = this.fb.group({
     merakiDisableSiteSync: ['']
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
        
      this.merakiModel = response;

      if (this.merakiModel.MerakiAPIKey.Text != "")
        this.merakiModel.MerakiAPIKey.Text = "********";

      this.merakiForm.patchValue({
        merakiEnable: this.merakiModel.MerakiEnable.Value,
        merakiApiKey: this.merakiModel.MerakiAPIKey.Text
      });

      var merakiDisableSiteSyncResponse = false;
      try {
        merakiDisableSiteSyncResponse = this.merakiModel.Tabs[3].MerakiDisableSiteSync.Value;
        }
        catch(e){

        }
      this.merakiImportForm.patchValue({              
        merakiDisableSiteSync: merakiDisableSiteSyncResponse        
      });

      if (this.merakiModel.MerakiAPIKey.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingMerakiSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.merakiDeviceTypeMappingModel = response;
      this.deviceTypeOptions = [];
      this.deviceTypeOptions.push({
        label: "",
        value: "",
        selected: false
      });

      this.merakiDeviceTypeMappingModel.Dropdowns[0].DeviceTypes.forEach((item: DeviceType) => {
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
          MerakiAPIKey: this.merakiForm.value.merakiApiKey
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
          this.toastr.error(this.translate.instant('langTestMerakiSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestMerakiSettingError'));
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
          MerakiEnable: this.merakiForm.value.merakiEnable,
          merakiDisableSiteSync: this.merakiImportForm.value.merakiDisableSiteSync,
          MerakiAPIKey: this.merakiForm.value.merakiApiKey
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
          this.toastr.error(this.translate.instant('langSavingMerakiSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingMerakiSettingError'));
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
          ForeignDeviceTypeID: foreignType.ForeignTypeID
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
      if (response.Errors && response.Errors.length > 0) {
        var htmlError = '<table border="1" style="height:400px; overflow-y: scroll !important;  display: block;"><thead><tr><th>Organization</th><th>Error</th></tr> </thead><tbody>';
        response.Errors.forEach((res) => {
          htmlError = htmlError + '<tr><td>' + res.Organization + '</td><td style="color:red">' + res.ErrorMessage + '</td></tr> '
          });
          htmlError = htmlError + ' </tbody></table>';
          Swal.fire({
            title: this.translate.instant('langSiteMappingError'),
            html: htmlError,
            icon: 'error',
            width: 800
          });
      }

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

  public onCompanyChange(event, foreignSiteID:number) {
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
  updateDisableSiteSync()
  {
    const data = {
      ItemType: 'Meraki',     
      Data: {
        merakiDisableSiteSync: this.merakiDisableSiteSync.value,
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
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=Meraki');
  }
}

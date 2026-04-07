import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AuvikService } from './service/auvik.service';
import { Router } from '@angular/router';
import {
  AuvikModel,
  AuvikSiteMappingsModel,
  AuvikDeviceTypeMappingsModel,
  DeviceType,
  SiteOption,
  AuvikImportDevicesSettingsModel,
  AuvikMappedCompaniesModel,
  Company
} from './models/response/auvik-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Device } from '../../../../../shared/models/device.model';
import { SharedService } from '../../../../../shared/shared.service';

declare let moment: any;

@Component({
  selector: 'app-integration-auvik',
  templateUrl: './auvik.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AuvikComponent implements OnInit {

  
  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;

  auvikModel: AuvikModel;
  public siteMappingsModel: AuvikSiteMappingsModel;
  auvikDeviceTypeMappingModel: AuvikDeviceTypeMappingsModel;
  auvikForm: UntypedFormGroup;
  auvikImportForm: UntypedFormGroup;
  auvikImportDevicesSettingsModel: AuvikImportDevicesSettingsModel;
  auvikMappedCompaniesModel: AuvikMappedCompaniesModel;

  public deviceTypeOptions: any[] = [];
  public foreignSiteOptions: any[] = [];

  importDeviceResponse: string = "";

  selectedImportDevices: any[] = [];
  importDeviceCount = 0;

  public companyOptions: PrimeOption[] = [];

  get auvikEnable(): AbstractControl { return this.auvikForm.get('auvikEnable'); }
  get auvikDisableSiteSync(): AbstractControl { return this.auvikImportForm.get('auvikDisableSiteSync'); }
  get auvikServer(): AbstractControl { return this.auvikForm.get('auvikServer'); }
  get auvikUsername(): AbstractControl { return this.auvikForm.get('auvikUsername'); }
  get auvikApiKey(): AbstractControl { return this.auvikForm.get('auvikApiKey'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;

  constructor(
    private service: AuvikService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService : SharedService
  ) {

  }

  ngOnInit() {
    this.auvikForm = this.fb.group({
      auvikEnable: ['', Validators.required],
      auvikServer: ['', Validators.required],
      auvikUsername: ['', Validators.required],
      auvikApiKey: ['', Validators.required]
    });

    this.auvikImportForm = this.fb.group({
      auvikDisableSiteSync: ['']
    });

    this.siteMappingGroup = this.fb.group({});

    this.getSetting()
    //this.getImportDevicesSettings();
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

      this.auvikModel = response;

      if (this.auvikModel.AuvikAPIKey.Text != "")
        this.auvikModel.AuvikAPIKey.Text = "********";

      this.auvikForm.patchValue({
        auvikEnable: this.auvikModel.AuvikEnable.Value,
        auvikServer: this.auvikModel.AuvikServer.Text,
        auvikUsername: this.auvikModel.AuvikUsername.Text,
        auvikApiKey: this.auvikModel.AuvikAPIKey.Text
      });

      if (this.auvikModel.AuvikAPIKey.Text &&
        this.auvikModel.AuvikServer.Text &&
        this.auvikModel.AuvikUsername.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }
      this.getImportDevicesSettings();
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingAuvikSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.auvikDeviceTypeMappingModel = response;

      this.deviceTypeOptions = [];
      this.deviceTypeOptions.push({
        label: "",
        value: "",
        selected: false
      });

      this.auvikDeviceTypeMappingModel.Dropdowns[0].DeviceTypes.forEach((item: DeviceType) => {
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
          AuvikServer: this.auvikForm.value.auvikServer,
          AuvikUsername: this.auvikForm.value.auvikUsername,
          AuvikAPIKey: this.auvikForm.value.auvikApiKey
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
          this.toastr.error(this.translate.instant('langTestingAuvikSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestingAuvikSettingError'));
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
          AuvikEnable: this.auvikForm.value.auvikEnable,
          AuvikServer: this.auvikForm.value.auvikServer,
          AuvikUsername: this.auvikForm.value.auvikUsername,
          AuvikAPIKey: this.auvikForm.value.auvikApiKey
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
          this.toastr.error(this.translate.instant('langSavingAuvikSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingAuvikSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }


  public async deviceTypeMappingChange($event, foreignType) {
    try {
      this.loader.show();

      var deviceTypeId = 0;
      if ($event.target.options[$event.target.options.selectedIndex].value == "")
        deviceTypeId = 0;
      else
        deviceTypeId = $event.target.options[$event.target.options.selectedIndex].value;

      const data = {
        Data: {
          DeviceTypeID: deviceTypeId,
          ForeignDeviceTypeName: foreignType.ForeignTypeName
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

        this.companyOptions = [];
        this.siteOptions = [];
        this.siteMappingsModel = response;

        this.siteMappingsModel.ForeignSites.forEach(item => {
          item.MappedClientID = item.MappedClientID.toString();
          item.MappedSiteID = item.MappedSiteID.toString();

          this.siteMappingGroup.addControl(item.ForeignSiteID.toString(), this.fb.group({
            company: item.MappedClientID,
            site: item.MappedSiteID === '0' ? '' : item.MappedSiteID,
          }));

          this.siteOptions.push({
            ForeignSiteID: item.ForeignSiteID.toString(),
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

  public getSiteOptionsByForeignSiteID(foreignSiteID: number): PrimeOption[] {
    return this.siteOptions.find(so => so.ForeignSiteID === foreignSiteID.toString()).options;
  }

  public onCompanyChange(event, foreignSiteID: string) {
    const indexForeignSite = this.siteMappingsModel.ForeignSites.findIndex(sm => sm.ForeignSiteID === foreignSiteID.toString());

    const index = this.siteOptions.findIndex(so => so.ForeignSiteID === foreignSiteID.toString());

    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.siteMappingsModel.ForeignSites[indexForeignSite].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[indexForeignSite].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [foreignSiteID]: {
        company: event.clientId.toString(),
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(foreignSiteID.toString());
  }

  updateDisableSiteSync()
  {
    const data = {
      ItemType: 'Auvik',     
      Data: {
        AuvikDisableSiteSync: this.auvikDisableSiteSync.value,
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
  private updateSiteMapping(foreignSiteId: string) {
    if (this.siteMappingGroup.value[foreignSiteId].company === '0' || this.siteMappingGroup.value[foreignSiteId].site === '') {
      return;
    }

    const indexForeignSite = this.siteMappingsModel.ForeignSites.findIndex(sm => sm.ForeignSiteID === foreignSiteId);

    this.loader.show();
    const data = {
      Data: {
        ForeignSiteCode: foreignSiteId,
        ForeignSiteName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName,
        CompanyID: this.siteMappingsModel.ForeignSites[indexForeignSite].MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites[indexForeignSite].MappedClientName,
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

  public async getImportDevicesSettings() {
    try {
      this.auvikImportDevicesSettingsModel = null;
      this.loader.show();
      this.auvikImportDevicesSettingsModel = await this.service.getImportDevicesSettings().toPromise();    
      this.auvikImportForm.patchValue({
        auvikDisableSiteSync: this.auvikImportDevicesSettingsModel.AuvikDisableSiteSync.Value       
      });
    } 
    catch (error) {
      this.toastr.error(this.translate.instant('langGettingImportDeviceError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getMappedCompanies() {
    try {
      this.loader.show();

      const response = await this.service.getMappedCompanies().toPromise();

      this.auvikMappedCompaniesModel = response;

      this.selectedImportDevices = []
      this.importDeviceCount = 0;

      this.auvikMappedCompaniesModel.Companies.forEach((item: Company) => {
        this.selectedImportDevices.push(item);
      });

      if (this.auvikMappedCompaniesModel.Companies.length == 0) {
        this.toastr.error(this.translate.instant('langNoCompaniesFoundForImport'));
      }
      else
        this.importDevice();      

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingMapperdCompaniesInfoError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  
  public async importDevice() {
    try {

      if (this.importDeviceCount <= this.selectedImportDevices.length - 1) {
        var item = this.selectedImportDevices[this.importDeviceCount];
        const data = {
          Data: {
            ForeignClientID: item.ForeignClientID         
          }
        };
        const response = await this.service.importDevices(data).toPromise();

        if (response) {
          this.importDeviceCount++;
          this.importDevice();
          if (response.Status === true) {
            item.DevicesImported = true;
            item.Message = "";
          } else if (response.Status === false) {
            item.DevicesImported = false;
            item.Message = response.Message;
          } else {
            this.toastr.error(this.translate.instant('langImportDeviceError'));
            console.log('response: ', response);
          }
        }
      }
      
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportDeviceError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

}

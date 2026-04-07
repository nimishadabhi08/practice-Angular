import { Component, OnInit, OnDestroy } from '@angular/core';
import { UntypedFormGroup, UntypedFormBuilder, AbstractControl } from '@angular/forms';
import { SolarwindsService } from './service/solarwinds.service';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import {
  SolarwindsSettingsModel,
  SolarWindsServerOptionItem,
  SolarWindsDefaultServerTypeOptionItem
} from './models/solarwinds-settings.model';
import { SiteMappingsModel, SiteOption, FacilityOption } from './models/site-mappings.model';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-solarwinds',
  templateUrl: './solarwinds.component.html',
  styleUrls: ['./solarwinds.component.scss']
})
export class SolarwindsComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public configurationFilled: boolean = false;
  public configurationGroup: UntypedFormGroup;
  public importGroup: UntypedFormGroup;
  public siteMappingGroup: UntypedFormGroup;
  public solarwindsModel: SolarwindsSettingsModel;
  public siteMappingsModel: SiteMappingsModel;
  public siteOptions: SiteOption[] = [];
  public facilityOptions: FacilityOption[] = [];
  public serverOptions: PrimeOption[] = [];
  public defaultServerTypeOptions: PrimeOption[] = [];
  public defaultWorkstationTypeOptions: PrimeOption[] = [];
  public importDeviceResponse: string;

  get apiKey(): AbstractControl { return this.configurationGroup.get('apiKey'); }
  get defaultTypeForServers(): AbstractControl { return this.configurationGroup.get('defaultTypeForServers'); }
  get defaultTypeForWorkstations(): AbstractControl { return this.configurationGroup.get('defaultTypeForWorkstations'); }
  get solarwindsDisableSiteSync(): AbstractControl { return this.importGroup.get('solarwindsDisableSiteSync'); }

  constructor(
    private _fb: UntypedFormBuilder,
    private _integrationsService: SolarwindsService,
    private _toastr: ToastrService,
    private modals: ModalsService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.configurationGroup = this._fb.group({
      enableSolarwinds: [false],
      server: [''],
      apiKey: [''],
      defaultTypeForServers: [''],
      defaultTypeForWorkstations: ['']
    });

    this.importGroup = this._fb.group({
      solarwindsDisableSiteSync: ['']
    });

    this.siteMappingGroup = this._fb.group({});

    this.getSolarwindsSettings();
  }

  public getSolarwindsSettings() {
    this.loader.show();
    this._integrationsService.getSolarwindsSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.solarwindsModel = response;
        this.sharedService.setAdminSettingsTitle(response, "");
        this.serverOptions = [];
        this.defaultServerTypeOptions = [];
        this.defaultWorkstationTypeOptions = [];

        this.solarwindsModel.SolarWindsServer.Options[0].RadioOptions.forEach((item: SolarWindsServerOptionItem) => {
          this.serverOptions.push({
            label: item.Text,
            value: item.Value
          });

          if (item.Selected) {
            this.configurationGroup.patchValue({
              server: item.Value
            });
          }
        });

        var solarwindsDisableSiteSyncResponse = false;
        try{
            solarwindsDisableSiteSyncResponse= this.solarwindsModel.Tabs[2].SolarWindsDisableSiteSync.Value;
          }
          catch(e){

          }
        this.importGroup.patchValue({              
          solarwindsDisableSiteSync: solarwindsDisableSiteSyncResponse        
        });
        
        this.solarwindsModel.SolarWindsDefaultServerType.Options[0].RadioOptions.forEach((item: SolarWindsDefaultServerTypeOptionItem) => {
          this.defaultServerTypeOptions.push({
            label: item.DeviceTypeCingular,
            value: item.DeviceTypeID
          });
        });
        this.defaultServerTypeOptions.unshift({
          label: 'Choose',
          value: '0'
        });

        this.solarwindsModel.SolarWindsDefaultWorkstationType.Options[0].RadioOptions.forEach((item: SolarWindsDefaultServerTypeOptionItem) => {
          this.defaultWorkstationTypeOptions.push({
            label: item.DeviceTypeCingular,
            value: item.DeviceTypeID
          });
        });
        this.defaultWorkstationTypeOptions.unshift({
          label: 'Choose',
          value: '0'
        });

        if (this.solarwindsModel.SolarWindsAPIKey.Text && this.solarwindsModel.SolarWindsServer.Value) {
          this.configurationFilled = true;
        } else {
          this.configurationFilled = false;
        }

        const solarWindsDefaultServerTypeValue = this.solarwindsModel.SolarWindsDefaultServerType.Value.toString();
        const solarWindsDefaultWorkstationTypeValue = this.solarwindsModel.SolarWindsDefaultWorkstationType.Value.toString();
        this.configurationGroup.patchValue({
          enableSolarwinds: this.solarwindsModel.SolarWindsEnable.Value,
          apiKey: this.solarwindsModel.SolarWindsAPIKey.Text,
          defaultTypeForServers: this.defaultServerTypeOptions.find(i => i.value === solarWindsDefaultServerTypeValue).value,
          defaultTypeForWorkstations: this.defaultWorkstationTypeOptions.find(i => i.value === solarWindsDefaultWorkstationTypeValue).value
        });
      } else {
        this._toastr.error('Error while getting Solarwinds Settings');
      }
    }, error => {
      this._toastr.error('Error while getting Solarwinds Settings');
      throw error;
    });
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  public getSiteMappings() {
    this.loader.show();
    this._integrationsService.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Site Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        this.siteOptions = [];
        this.siteMappingsModel = response;

        this.siteMappingsModel.ForeignSites.forEach(item => {
          item.MappedClientID = item.MappedClientID.toString();
          item.MappedSiteID = item.MappedSiteID.toString();
          item.MappedFacilityID = item.MappedFacilityID.toString();

          this.siteMappingGroup.addControl(item.ForeignSiteID, this._fb.group({
            site: item.MappedSiteID === '0' ? '' : item.MappedSiteID,
            facility: item.MappedFacilityID
          }));

          this.siteOptions.push({
            ForeignSiteID: item.ForeignSiteID,
            options: this.getSiteOptionsByClientId(item.MappedClientID)
          });

          this.facilityOptions.push({
            ForeignSiteID: item.ForeignSiteID,
            options: this.getFacilityOptionsBySiteId(item.MappedSiteID)
          });
        });
      }
    }, error => {
      this._toastr.error('Error while getting Site Mappings');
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

  private getFacilityOptionsBySiteId(id: string): PrimeOption[] {
    const result: PrimeOption[] = [];

    this.siteMappingsModel.Facilites.forEach(s => {
      if (s.SiteID.toString() !== '0' && id === s.SiteID.toString()) {
        result.push({
          label: s.FacilityName,
          value: s.FacilityID.toString()
        });
      }
    });

    result.unshift({
      label: '',
      value: '0'
    });

    return result;
  }

  public getSiteOptionsByForeignSiteID(foreignSiteID: string): PrimeOption[] {
    return this.siteOptions.find(so => so.ForeignSiteID === foreignSiteID).options;
  }

  public getFacilityOptionsByForeignSiteID(foreignSiteID: string): PrimeOption[] {
    return this.facilityOptions.find(so => so.ForeignSiteID === foreignSiteID).options;
  }

  public testKey() {
    if (this.configurationGroup.invalid 
        || this.configurationGroup.value.defaultTypeForServers === '0' 
        || this.configurationGroup.value.defaultTypeForWorkstations === '0') {
      this.configurationGroup.markAllAsTouched();
      this.configurationGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        SolarWindsServer: this.configurationGroup.value.server,
        SolarWindsAPIKey: this.configurationGroup.value.apiKey
      }
    };

    this._integrationsService.testSolarwinds(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && !response.Success) {
        const html = Helpers.getMessageFromIntegrationTestingResponse(response);
        this.modals.enqueue({
          icon: 'error',
          title: "Error",
          html
        }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
      } else if (response && response.Success) {
        this._toastr.success(response.Message, null, { timeOut: 5000 });
      }
    }, error => {
      this._toastr.error('Error while testing SolarWinds');
      throw error;
    });
  }

  public importDevices() {
    const data = {
      ItemType: 'SolarWinds',      
      Data: {        
      }
    };

    this.loader.show();
    this._integrationsService.importSolarwindsDevices(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while importing Devices');
      if (response && response.Status === false) this._toastr.error(response.Message);
      if (response && response.Status === true) {
        this.importDeviceResponse = response.Response;
        this._toastr.success(response.Message, null, { enableHtml: true });
      }
    }, error => {
      this._toastr.error('Error while importing Devices');
      throw error;
    });
  }

  public updateSettings() {
    if (this.configurationGroup.invalid 
      || this.configurationGroup.value.defaultTypeForServers === '0' 
      || this.configurationGroup.value.defaultTypeForWorkstations === '0') {
      this.configurationGroup.markAllAsTouched();
      this.configurationGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        SolarWindsEnable: this.configurationGroup.value.enableSolarwinds,
        SolarWindsServer: this.configurationGroup.value.server,
        SolarWindsAPIKey: this.configurationGroup.value.apiKey,
        SolarWindsDefaultServerType: this.configurationGroup.value.defaultTypeForServers,
        SolarWindsDefaultWorkstationType: this.configurationGroup.value.defaultTypeForWorkstations
      }
    };

    this._integrationsService.updateSolarwindsSettings(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while updating Settings');
      if (response && !response.Success) this._toastr.error(response.Message);
      if (response && response.Success) {
        this.configurationFilled = true;
        this._toastr.success(response.Message);
      }
    }, error => {
      this._toastr.error('Error while updating Settings');
      throw error;
    });
  }

  public onCompanyChange(event, foreignSiteID: string) {
    const index = this.siteOptions.findIndex(so => so.ForeignSiteID === foreignSiteID);
    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.facilityOptions[index].options = this.getFacilityOptionsBySiteId(this.siteOptions[index].options[0].value);
    this.siteMappingsModel.ForeignSites[index].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[index].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [foreignSiteID]: {
        site: this.siteOptions[index].options[0].value,
        facility: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(foreignSiteID);
  }

  public onSiteChange(event, foreignSiteID: string) {
    const index = this.facilityOptions.findIndex(so => so.ForeignSiteID === foreignSiteID);
    this.facilityOptions[index].options = this.getFacilityOptionsBySiteId(event.value);

    if (this.facilityOptions[index].options[0]) {
      this.siteMappingGroup.patchValue({
        [foreignSiteID]: {
          facility: this.facilityOptions[index].options[0].value
        }
      });
    }

    this.updateSiteMapping(foreignSiteID);
  }

  public onFacilityChange(event, foreignSiteID: string) {
    this.updateSiteMapping(foreignSiteID);
  }

  private updateSiteMapping(foreignSiteId: string) {
    if (this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientID === '0'
      || this.siteMappingGroup.value[foreignSiteId].site === '') {
      return;
    }

    const data = {
      Data: {
        ForeignSiteID: foreignSiteId,
        ForeignSiteName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName,
        CompanyID: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientName,
        SiteID: this.siteMappingGroup.value[foreignSiteId].site,
        SiteName: this.siteMappingGroup.value[foreignSiteId].site === '0' 
          ? this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName 
          : this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignSiteId].site).SiteName,
        FacilityID: this.siteMappingGroup.value[foreignSiteId].facility
      }
    };

    this._integrationsService.updateSiteMapping(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error('Error while updating Site Mapping');
      }
    }, error => {
      this._toastr.error('Error while updating Site Mapping');
      throw error;
    });
  }
  updateDisableSiteSync()
  {
    const data = {
      ItemType: 'SolarWinds',     
      Data: {
        SolarWindsDisableSiteSync: this.solarwindsDisableSiteSync.value,
      }
    };
    this._integrationsService.updateDisableSiteSync(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.loader.hide();      
      if (response && response.Status === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error(response.Message);
      }
    }, error => {
        this.loader.hide();
      this._toastr.error('Error while updating Site Disable Sync');
      throw error;
    });    
  }
}

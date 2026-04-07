import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { NinjaModel, Tab } from './models/ninja.model';
import { NinjaService } from './service/ninja.service';
import { SiteOption, SiteMappingModel, FacilityOption } from './models/site-mappings.model';
import { DeviceTypeMappingsModel, DeviceType } from './models/device-type-mappings.model';
import { ImportDevicesModel } from './models/import-devices.model';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-ninja',
  templateUrl: './ninja.component.html',
  styleUrls: ['./ninja.component.scss']
})
export class NinjaComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public configurationFilled: boolean = false;
  public ninjaModel: NinjaModel;
  public siteMappingsModel: SiteMappingModel;
  public deviceTypeMappingsModel: DeviceTypeMappingsModel;
  public importDevicesModel: ImportDevicesModel;
  public configurationGroup: UntypedFormGroup;
  public siteMappingGroup: UntypedFormGroup;
  public deviceTypeMappingGroup: UntypedFormGroup;
  public importDevicesGroup: UntypedFormGroup;
  public siteOptions: SiteOption[] = [];
  public facilityOptions: FacilityOption[] = [];
  public deviceTypeOptions: PrimeOption[] = [];
  public foreignFieldOptions: PrimeOption[] = [];
  public ninjaURLFieldOptions: PrimeOption[] = [];
  public importDeviceResponse: string;
  public addDeviceTypeMappingIsOpen: boolean = false;
  dhcpOptions: any[];

  get apiUrl(): AbstractControl { return this.configurationGroup.get('apiUrl'); }
  get apiKey(): AbstractControl { return this.configurationGroup.get('apiKey'); }
  get apiSecretKey(): AbstractControl { return this.configurationGroup.get('apiSecretKey'); }
  get value(): AbstractControl { return this.deviceTypeMappingGroup.get('value'); }
  
  constructor(
    private _fb: UntypedFormBuilder,
    private _ninjaService: NinjaService,
    private _toastr: ToastrService,
    private modals: ModalsService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.configurationGroup = this._fb.group({
      enable: [''],
      apiUrl: [''],
      apiKey: [''],
      apiSecretKey: ['']
    });

    this.siteMappingGroup = this._fb.group({});
    this.deviceTypeMappingGroup = this._fb.group({});

    this.importDevicesGroup = this._fb.group({
      deletePortalDevicesNoLongerInNinja: [''],
      ninjaURLField: [''],
      ninjaDisableSiteSync: ['']
    });

    this.init();
  }
  
  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }
  
  public init() {
    this.loader.show();
    this._ninjaService.getSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.sharedService.setAdminSettingsTitle(response, "");
        this.ninjaModel = response;
        const settingsTab = this.ninjaModel.Tabs.find(t => t.Title === 'Settings');
        this.getData(settingsTab);
      } else {
        this._toastr.error('Error while getting Ninja RMM Settings');
      }
    }, error => {
      this._toastr.error('Error while getting Ninja RMM Settings');
      throw error;
    });
  }

  public getData(tab: Tab): void {
    switch (tab.Title) {
      case 'Settings':
        this.getSettings();
        break;
      case 'Site Mappings':
        this.getSiteMappings();
        break;
      case 'Device Type Mappings':
        this.getDeviceTypeMappings();
        break;
      case 'Import Devices':
        this.getImportDevices();
        break;
      default:
        this.getSettings();
        break;
    }
  }

  getTabName(title) {
    return title.split(' ').join('_');    
  }

  getSettings() {
    if (this.ninjaModel.NinjaHost.Text && this.ninjaModel.NinjaKey.Text && this.ninjaModel.NinjaSecretKey.Text) {
      this.configurationFilled = true;
    } else {
      this.configurationFilled = false;
    }

    this.configurationGroup.patchValue({          
      enable: this.ninjaModel.NinjaEnable.Value,
      apiUrl: this.ninjaModel.NinjaHost.Text,
      apiKey: this.ninjaModel.NinjaKey.Text,
      apiSecretKey: this.ninjaModel.NinjaSecretKey.Text
    });
  }

  public testKey() {
    if (this.configurationGroup.invalid) {
      this.configurationGroup.markAllAsTouched();
      this.configurationGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        NinjaHost: this.configurationGroup.value.apiUrl,
        NinjaKey: this.configurationGroup.value.apiKey,
        NinjaSecretKey: this.configurationGroup.value.apiSecretKey,
      }
    };

    this._ninjaService.test(data).pipe(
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
      this._toastr.error('Error while testing Ninja RMM');
      throw error;
    });
  }

  public getSiteMappings() {
    this.loader.show();
    this._ninjaService.getSiteMappings().pipe(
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
          item.ForeignSiteID = item.ForeignSiteID.toString();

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
        ForeignSiteName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName,
        ForeignSiteCode: foreignSiteId,
        CompanyID: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientName,
        SiteID: this.siteMappingGroup.value[foreignSiteId].site,
        SiteName: this.siteMappingGroup.value[foreignSiteId].site === '0' 
          ? this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName 
          : this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignSiteId].site).SiteName,
        FacilityID: this.siteMappingGroup.value[foreignSiteId].facility
      }
    };

    this._ninjaService.updateSiteMapping(data).pipe(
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

  public getDeviceTypeMappings() {
    this.loader.show();
    this._ninjaService.getDeviceTypeMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Device Type Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        this.deviceTypeMappingsModel = response;

        this.deviceTypeOptions = [];

        this.deviceTypeMappingsModel.Dropdowns[0].DeviceTypes.forEach((dt: DeviceType) => {
          this.deviceTypeOptions.push({
            label: dt.DeviceTypeCingular,
            value: dt.DeviceTypeID
          });
        });

        this.deviceTypeOptions.unshift({
          label: '',
          value: '0'
        });

        this.deviceTypeMappingsModel.ForeignTypes.forEach(item => {
          item.DeviceTypeID = item.DeviceTypeID.toString();

          this.deviceTypeMappingGroup.addControl(item.ForeignType, this._fb.group({
            deviceType: item.DeviceTypeID,
            deviceDhcp: item.DHCP,
          }));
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
      }
    }, error => {
      this._toastr.error('Error while getting Device Type Mappings');
      throw error;
    });
  }

  public updateSettings() {
    if (this.configurationGroup.invalid) {
      this.configurationGroup.markAllAsTouched();
      this.configurationGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        NinjaEnable: this.configurationGroup.value.enable,
        NinjaServer: this.configurationGroup.value.apiUrl,
        NinjaKey: this.configurationGroup.value.apiKey,
        NinjaSecretKey: this.configurationGroup.value.apiSecretKey
      }
    };

    this._ninjaService.updateSettings(data).pipe(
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

  public onDeviceTypeChange(event, foreignType: string) {
    const dhcp = this.deviceTypeMappingsModel.ForeignTypes.find(t => t.ForeignType === foreignType).DHCP
    this.updateDeviceTypeMapping(event.value, foreignType, dhcp);
  }

  public onDeviceDhcpChange(event, deviceType, foreignType) {
    this.updateDeviceTypeMapping(deviceType, foreignType, event.target.value);
  }

  private updateDeviceTypeMapping(deviceTypeId: string, foreignType: string, dhcp?: string) {
    if (!deviceTypeId) {
      return;
    }

    const data: any = {
      Data: {
        DeviceTypeID: deviceTypeId,
        ForeignDeviceType: foreignType,
      }
    };

    if (dhcp) {
      data.Data.DHCP = dhcp;
    }

    this._ninjaService.updateDeviceTypeMapping(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this._toastr.success(response.Message);

        // Update control value
        this.deviceTypeMappingGroup.get(foreignType).patchValue({
          deviceType: deviceTypeId,
        });

        // Update value on rows
        this.deviceTypeMappingsModel.ForeignTypes.find(t => t.ForeignType === foreignType).DeviceTypeID = deviceTypeId.toString();
        if (dhcp) {
          this.deviceTypeMappingsModel.ForeignTypes.find(t => t.ForeignType === foreignType).DHCP = dhcp;
        }
      } else {
        this._toastr.error('Error while updating Device Type Mapping');
      }
    }, error => {
      this._toastr.error('Error while updating Device Type Mapping');
      throw error;
    });
  }

  public getImportDevices() {
    this.loader.show();
    this._ninjaService.getImportDevices().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Import Devices');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        this.importDevicesModel = response;

        this.ninjaURLFieldOptions = [];
        this.importDevicesModel.NinjaAltURL.Options[0].RadioOptions.forEach(item => {
          this.ninjaURLFieldOptions.push({
            label: item.Text,
            value: item.Value
          });
        });

        this.importDevicesGroup.patchValue({
          deletePortalDevicesNoLongerInNinja: this.importDevicesModel.SyncNinjaDeleted.Value,
          ninjaURLField: this.importDevicesModel.NinjaAltURL.Value 
            ? this.importDevicesModel.NinjaAltURL.Value.toString() 
            : this.ninjaURLFieldOptions[0].value,
          ninjaDisableSiteSync: this.importDevicesModel.NinjaDisableSiteSync.Value
        });        
      }
    }, error => {
      this._toastr.error('Error while getting Import Devices');
      throw error;
    });
  }

  public onNinjaURLChange(event) {
    const data = {
      ItemType: 'Ninja',
      Data: {
        NinjaURL: event.value
      }
    };

    this._ninjaService.updateNinjaURL(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Status === false) this._toastr.error(response.Message);
      if (response && response.Status === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error('Error while updating Ninja URL');
      }
    }, error => {
      this._toastr.error('Error while updating Ninja URL');
      throw error;
    });
  }

  public onDeletePortalDevicesNoLongerInNinjaChange(event) {
    const data = {
      ItemType: 'Ninja',
      Data: {}
    };

    this._ninjaService.toggleDeviceSyncDeletion(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Status === false) this._toastr.error(response.Message);
      if (response && response.Status === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error(`Error while changing 'DELETE PORTAL DEVICES NO LONGER IN NINJA'`);
      }
    }, error => {
      this._toastr.error(`Error while changing 'DELETE PORTAL DEVICES NO LONGER IN NINJA'`);
      throw error;
    });
  }

  public onUpdatePortalSiteNoLongerInNinjaChange(event) {
    const data = {
      ItemType: 'Ninja',
      Data: {}
    };

    this._ninjaService.toggleSiteSyncUpdate(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Status === false) this._toastr.error(response.Message);
      if (response && response.Status === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error(`Error while changing 'DELETE PORTAL DEVICES NO LONGER IN NINJA'`);
      }
    }, error => {
      this._toastr.error(`Error while changing 'DELETE PORTAL DEVICES NO LONGER IN NINJA'`);
      throw error;
    });
  }

  public importDevices() {
    const data = {
      ItemType: 'Ninja',
      Data: {
        AltUrl: this.importDevicesGroup.value.ninjaURLField
      }
    };

    this.loader.show();
    this._ninjaService.importDevices(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while importing Devices');
      if (response && response.Status === false) this._toastr.error(response.Message);
      if (response && response.Status === true) {
        this.importDeviceResponse = response.Message;
        this._toastr.success('Devices has been imported successfully');
      }
    }, error => {
      this._toastr.error('Error while importing Devices');
      throw error;
    });
  }

}

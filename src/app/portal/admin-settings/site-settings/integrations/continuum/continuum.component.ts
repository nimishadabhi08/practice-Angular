import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl, Validators } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { SiteOption, SiteMappingModel } from './models/site-mappings.model';
import { DeviceTypeMappingsModel } from './models/device-type-mappings.model';
import { ContinuumModel } from './models/continuum.model';
import { ContinuumService } from './service/continuum.service';
import { ImportDevicesModel } from './models/import-devices.model';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-continuum',
  templateUrl: './continuum.component.html',
  styleUrls: ['./continuum.component.scss']
})
export class ContinuumComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public configurationFilled: boolean = false;
  public continuumModel: ContinuumModel;
  public siteMappingsModel: SiteMappingModel;
  public deviceTypeMappingsModel: DeviceTypeMappingsModel;
  public configurationGroup: UntypedFormGroup;
  public siteMappingGroup: UntypedFormGroup;
  public deviceTypeMappingGroup: UntypedFormGroup;
  public continuumImportForm: UntypedFormGroup;
  public siteOptions: SiteOption[] = [];
  public deviceTypeOptions: PrimeOption[] = [];
  public importDeviceResponse: ImportDevicesModel;
  public displayDisableSyncSite: boolean = false;
  get continuumDisableSiteSync(): AbstractControl { return this.continuumImportForm.get('continuumDisableSiteSync'); }
  get server(): AbstractControl { return this.configurationGroup.get('server'); }
  get apiKey(): AbstractControl { return this.configurationGroup.get('apiKey'); }
  get value(): AbstractControl { return this.deviceTypeMappingGroup.get('value'); }

  dhcpOptions: any[];

  constructor(
    private _fb: UntypedFormBuilder,
    private _continuumService: ContinuumService,
    private _toastr: ToastrService,
    private modals: ModalsService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.configurationGroup = this._fb.group({
      enableContinuum: [false],
      apiKey: [''],
      deletePortalDevices: [false]
    });

    this.continuumImportForm = this._fb.group({
      continuumDisableSiteSync: ['']
    });
    this.siteMappingGroup = this._fb.group({});

    this.deviceTypeMappingGroup = this._fb.group({});

    this.getContinuumSettings();
  }

  ngOnInit() {

  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  public getContinuumSettings() {
    this.loader.show();
    this._continuumService.getContinuumSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.sharedService.setAdminSettingsTitle(response, "");
        this.continuumModel = response;

        if (this.continuumModel.ContinuumKey.Text) {
          this.configurationFilled = true;
        } else {
          this.configurationFilled = false;
        }

        this.configurationGroup.patchValue({
          enableContinuum: this.continuumModel.ContinuumEnable.Value,
          apiKey: this.continuumModel.ContinuumKey.Text,
          deletePortalDevices: this.continuumModel.ContinuumDeleteDevice.Value
        });

        var continuumDisableSiteSyncResponse = false;
        this.displayDisableSyncSite = continuumDisableSiteSyncResponse = this.continuumModel.Tabs.find(i => i.Title === 'Import Devices').ContinuumDisableSiteSync.Value;
        this.continuumImportForm.patchValue({
          continuumDisableSiteSync: continuumDisableSiteSyncResponse
        });

      } else {
        this._toastr.error('Error while getting Continuum Settings');
      }
    }, error => {
      this._toastr.error('Error while getting Continuum Settings');
      throw error;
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
        ContinuumKey: this.configurationGroup.value.apiKey
      }
    };

    this._continuumService.testContinuum(data).pipe(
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
      this._toastr.error('Error while testing Continuum');
      throw error;
    });
  }

  public getSiteMappings() {
    this.loader.show();
    this._continuumService.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Site Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        this.siteOptions = [];
        this.siteMappingsModel = response;

        for (let i = 0; i < this.siteMappingsModel.ForeignSites.length; i++) {
          const element = this.siteMappingsModel.ForeignSites[i];

          element.MappedClientID = element.MappedClientID.toString();
          element.MappedSiteID = element.MappedSiteID.toString();

          const identifier = i.toString();
          this.siteMappingGroup.addControl(identifier, this._fb.group({
            company: element.MappedClientID,
            site: element.MappedSiteID === '0' ? '' : element.MappedSiteID
          }));

          this.siteOptions.push({
            identifier: identifier,
            options: this.getInitialSiteOptionsByClientId(element.MappedClientID)
          });

        }
      }
    }, error => {
      this._toastr.error('Error while getting Site Mappings');
      throw error;
    });
  }

  public getDeviceTypeMappings() {
    this.loader.show();
    this._continuumService.getDeviceTypeMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Device Type Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        this.deviceTypeMappingsModel = response;

        this.deviceTypeOptions = [];

        for (let i = 0; i < this.deviceTypeMappingsModel.ForeignTypes.length; i++) {
          const element = this.deviceTypeMappingsModel.ForeignTypes[i];

          const identifier = i.toString();
          this.deviceTypeMappingGroup.addControl(identifier, this._fb.group({
            deviceType: element.DeviceTypeID.toString(),
            deviceDhcp: element.DHCP,
          }));
        }

        this.deviceTypeMappingsModel.Dropdowns[0].DeviceTypes.forEach(dt => {
          this.deviceTypeOptions.push({
            label: dt.DeviceTypeCingular,
            value: dt.DeviceTypeID
          });
        });

        this.deviceTypeOptions.unshift({
          label: '',
          value: ''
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

  private getInitialSiteOptionsByClientId(id: string): PrimeOption[] {
    const result: PrimeOption[] = [];

    this.siteMappingsModel.Sites.forEach(s => {
      if (s.ClientID.toString() === '0' || id === s.ClientID.toString()) {
        result.push({
          label: s.SiteName,
          value: s.SiteID.toString()
        });
      }
    });

    return result;
  }

  private getSiteOptionsByClientId(id: string): PrimeOption[] {
    const result: PrimeOption[] = [];

    this.siteMappingsModel.Sites.forEach(s => {
      if (s.ClientID.toString() === '0' || id === s.ClientID.toString()) {
        result.push({
          label: s.SiteName,
          value: s.SiteID.toString()
        });
      }
    });

    result.splice(1, 0, {
      label: 'Create New Site',
      value: '0'
    });

    return result;
  }

  public updateSettings() {
    if (this.configurationGroup.invalid) {
      this.configurationGroup.markAllAsTouched();
      this.configurationGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        ContinuumEnable: this.configurationGroup.value.enableContinuum,
        ContinuumDeleteDevice: this.configurationGroup.value.deletePortalDevices,
        ContinuumKey: this.configurationGroup.value.apiKey,
      }
    };


    this._continuumService.updateSettings(data).pipe(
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

  public getSiteOptionsByIdentifier(identifier: number): PrimeOption[] {
    return this.siteOptions.find(so => so.identifier === identifier.toString()).options;
  }

  public onCompanyChange(event, identifier: number) {
    const index = this.siteOptions.findIndex(so => so.identifier === identifier.toString());
    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.siteMappingsModel.ForeignSites[identifier].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[identifier].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [identifier]: {
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(identifier);
  }

  public onSiteChange(event, identifier: number) {
    this.updateSiteMapping(identifier);
  }

  public onDeviceTypeChange(event, identifier: number) {
    this.updateDeviceTypeMappings(identifier);
  }

  private updateDeviceTypeMappings(identifierNum: number, dhcp?: string) {
    const identifierString = identifierNum.toString();
    if (this.deviceTypeMappingGroup.value[identifierString].deviceType === '0'
      || this.deviceTypeMappingGroup.value[identifierString].deviceType === '') {
      return;
    }

    const data: any = {
      Data: {
        DeviceTypeID: this.deviceTypeMappingGroup.value[identifierString].deviceType,
        ForeignDeviceTypeName: this.deviceTypeMappingsModel.ForeignTypes[identifierNum].ForeignType
      }
    };

    if (dhcp) {
      data.Data.DHCP = dhcp;
    }

    this._continuumService.updateDeviceTypeMappings(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error('Error while updating Device Type Mappings');
      }
    }, error => {
      this._toastr.error('Error while updating Device Type Mappings');
      throw error;
    });

  }

  private updateSiteMapping(identifierNum: number) {
    const identifierString = identifierNum.toString();
    if (this.siteMappingsModel.ForeignSites[identifierString].MappedClientID === '0'
      || this.siteMappingGroup.value[identifierString].site === '') {
      return;
    }

    const data = {
      Data: {
        ForeignSiteID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteID,
        ForeignSiteName: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteName,
        SiteID: this.siteMappingGroup.value[identifierString].site,
        SiteName: this.siteMappingGroup.value[identifierString].site === '0'
          ? this.siteMappingsModel.ForeignSites[identifierString].ForeignSiteName
          : this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[identifierString].site).SiteName,
        CompanyID: this.siteMappingsModel.ForeignSites[identifierString].MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites[identifierString].MappedClientName,
      }
    };

    this._continuumService.updateSiteMapping(data).pipe(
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

  updateDisableSiteSync() {
    const data = {
      ItemType: 'Continuum',
      Data: {
        ContinuumDisableSiteSync: this.continuumDisableSiteSync.value,
      }
    };
    this._continuumService.updateDisableSiteSync(data).pipe(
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

  public importDevices() {
    const data = {
      ItemType: 'Continuum',
      Data: {

      }
    };

    this.loader.show();
    this._continuumService.importDevices(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while importing Devices');
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this.importDeviceResponse = response;
        this._toastr.success(response.Response.length + ' devices imported successfully');
      }
    }, error => {
      this._toastr.error('Error while importing Devices');
      throw error;
    });
  }

  public onDeviceDhcpChange(event, identifier: number) {
    this.updateDeviceTypeMappings(identifier, event.target.value);
  }

}

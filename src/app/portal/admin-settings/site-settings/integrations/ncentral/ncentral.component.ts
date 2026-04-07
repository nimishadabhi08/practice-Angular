import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl, Validators } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { SiteOption, SiteMappingModel } from './models/site-mappings.model';
import { DeviceTypeMappingsModel } from './models/device-type-mappings.model';
import { NcentralModel } from './models/ncentral.model';
import { NcentralService } from './service/ncentral.service';
import { AppConfig } from '../../../../../app.config';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-ncentral',
  templateUrl: './ncentral.component.html',
  styleUrls: ['./ncentral.component.scss']
})
export class NcentralComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public configurationFilled: boolean = false;
  public ncentralModel: NcentralModel;
  public siteMappingsModel: SiteMappingModel;
  public deviceTypeMappingsModel: DeviceTypeMappingsModel;
  public configurationGroup: UntypedFormGroup;
  public importFormGroup: UntypedFormGroup;
  public siteMappingGroup: UntypedFormGroup;
  public deviceTypeMappingGroup: UntypedFormGroup;
  public serverOptions: PrimeOption[] = [];
  public defaultContactTypeOptions: PrimeOption[] = [];
  public siteOptions: SiteOption[] = [];
  public filterOptions: PrimeOption[] = [];
  public deviceTypeOptions: PrimeOption[] = [];
  public dhcpTypeOptions: any[] = [];
  public rootURL: string;

  get enableKey(): AbstractControl { return this.configurationGroup.get('enableKey'); }
  get nableDisableSiteSync(): AbstractControl { return this.importFormGroup.get('nableDisableSiteSync'); }

  constructor(
    private _fb: UntypedFormBuilder,
    private _ncentralService: NcentralService,
    private _toastr: ToastrService,
    private _config: AppConfig,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.rootURL = this._config.config.rootURL;

    this.configurationGroup = this._fb.group({
      enable: [''],
      enableKey: ['', [Validators.required]],
      defaultContactType: [''],
      syncContacts: [false]
    });

    this.importFormGroup = this._fb.group({
      nableDisableSiteSync: [false]    
    });

    this.siteMappingGroup = this._fb.group({});

    this.deviceTypeMappingGroup = this._fb.group({});

    this.getSettings();
  }
  
  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }
  
  public getSettings() {
    this.loader.show();
    this._ncentralService.getSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.ncentralModel = response;
        this.sharedService.setAdminSettingsTitle(response, "");
        this.defaultContactTypeOptions = [];

        this.ncentralModel.NableDefaultContactType.Options[0].RadioOptions.forEach((item) => {
          this.defaultContactTypeOptions.push({
            label: item.ContactType,
            value: item.ContactTypeID
          });

          if (item.Selected) {
            this.configurationGroup.patchValue({
              defaultContactType: item.ContactTypeID
            });
          }
        });

        if (!this.configurationGroup.value.defaultContactType) {
          this.configurationGroup.patchValue({
            defaultCOntactType: this.defaultContactTypeOptions[0].value
          });
        }

        if (this.ncentralModel.NableKey.Text) {
          this.configurationFilled = true;
        } else {
          this.configurationFilled = false;
        }

        this.configurationGroup.patchValue({          
          enable: this.ncentralModel.NCCEnable.Value,
          enableKey: this.ncentralModel.NableKey.Text,
          syncContacts: this.ncentralModel.NableSyncContacts.Value
        });
        var nccDisableSiteSyncResponse = false;
        try{
            nccDisableSiteSyncResponse= this.ncentralModel.NableDisableSiteSync.Value;
          }
          catch(e){

          }
        this.importFormGroup.patchValue({              
          nableDisableSiteSync: nccDisableSiteSyncResponse   
        });
      } else {
        this._toastr.error('Error while getting Settings');
      }
    }, error => {
      this._toastr.error('Error while getting Settings');
      throw error;
    });
  }

  public generateAPIKey() {
    const data = {
      Data: {}
    };

    this._ncentralService.generateAPIKey(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while generating API Key');
      if (response && !response.Success) this._toastr.error(response.Message);
      if (response && response.Success) {
        this.configurationGroup.patchValue({
          enableKey: response.APIKey
        });

        this._toastr.success(response.Message);
      }
    }, error => {
      this._toastr.error('Error while generating API Key');
      throw error;
    });
  }

  public getSiteMappings() {
    this.loader.show();
    this._ncentralService.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Site Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        this.siteOptions = [];

        response.ForeignSites.forEach(item => {
          if (item.MappedClientName == "0")
            item.MappedClientName = "";
        });

        this.siteMappingsModel = response;
        this.siteMappingGroup = this._fb.group({});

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
            options: this.getSiteOptionsByClientId(element.MappedClientID)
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
    this._ncentralService.getDeviceTypeMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Device Type Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        
        this.deviceTypeOptions = [];
        this.dhcpTypeOptions = [];
        this.deviceTypeMappingsModel = response;

        for (let i = 0; i < this.deviceTypeMappingsModel.ForeignTypes.length; i++) {
          const element = this.deviceTypeMappingsModel.ForeignTypes[i];

          element.DeviceTypeID = element.DeviceTypeID.toString();

          const identifier = i.toString();
          this.deviceTypeMappingGroup.addControl(identifier, this._fb.group({
            deviceType: element.DeviceTypeID,
            dhcp: element.DHCP
          }));
          
        }

        this.dhcpTypeOptions.push({
          label: 'OFF',
          value: 'OFF'
        },
        {
          label: 'ON',
          value: 'ON'
        });

        this.deviceTypeMappingsModel.Dropdowns[0].DeviceTypes.forEach(item => {
          this.deviceTypeOptions.push({
            label: item.DeviceTypeCingular,
            value: item.DeviceTypeID
          });
        });

        this.deviceTypeOptions.unshift({
          label: '',
          value: '0'
        });

      }
    }, error => {
      this._toastr.error('Error while getting Device Type Mappings');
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
        NableEnable: this.configurationGroup.value.enable,
        NableDefaultContactID: this.configurationGroup.value.defaultContactType,
        NableSyncContacts: this.configurationGroup.value.syncContacts,
        nableDisableSiteSync: this.importFormGroup.value.nableDisableSiteSync
      }
    };

    this._ncentralService.updateSettings(data).pipe(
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
    let options = this.siteOptions.find(so => so.identifier === identifier.toString()).options;

    if (this.noCompanyIsSelected(identifier)) {
      // Cut out 'Create New Site'
      options = options.filter(i => i.value !== '0');
    }

    return options;
  }

  private noCompanyIsSelected(identifier: number): boolean {
    if (this.siteMappingsModel.ForeignSites[identifier].MappedClientID === '0') {
      return true;
    }

    return false;
  }

  public onCompanyChange(event, identifier: number) {
    if (event == null) {
      event = {
        clientId : "0",
        clientName : ""
      }
    }

    const index = this.siteOptions.findIndex(so => so.identifier === identifier.toString());
    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.siteMappingsModel.ForeignSites[index].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[index].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [identifier]: {
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(identifier, null);
  }

  public onSiteChange(event, identifier: number) {
    // Unmap site
    let siteChangeData = null;
    if (this.siteMappingsModel.ForeignSites[identifier].MappedClientID === '0'
      || this.siteMappingGroup.value[identifier].site === '') {
      
      siteChangeData = {
        ItemType: 'Site',
        Data: {
          Map: false,
          ForeignClientID: this.siteMappingsModel.ForeignSites[identifier].ForeignClientID,
          ForeignSiteID: this.siteMappingsModel.ForeignSites[identifier].ForeignSiteID
        }
      };
      console.log('unmap site data: ', siteChangeData);
    }
    // {"ItemType":"Site","Data": {"Map":false,"ForeignClientID":"11","ForeignSiteID":"-11"}}

    this.updateSiteMapping(identifier, siteChangeData);
  }

  private updateSiteMapping(identifierNum: number, siteChangeData?: any) {   
    const data = siteChangeData !== null ? siteChangeData : this.getUpdateSiteMappingData(identifierNum);   
    
    if (data !== null) {
      this._ncentralService.updateSiteMapping(data).pipe(
        takeUntil(this._ngUnsubscribe)
      ).subscribe(response => {
        if (response && response.Success === false) this._toastr.error(response.Message);
        if (response && response.Success === true) {
          this._toastr.success(response.Message);
          this.getSiteMappings();
        } else {
          this._toastr.error('Error while updating Site Mapping');
        }
      }, error => {
        this._toastr.error('Error while updating Site Mapping');
        throw error;
      });      
    }

  }

  private getUpdateSiteMappingData(identifierNum: number) {
    const identifierString = identifierNum.toString();

    let data = {};

    // Existing site
    if (this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID !== '0'
      && this.siteMappingGroup.value[identifierNum].site !== '' && this.siteMappingGroup.value[identifierNum].site !== '0') {
      data = {
        ItemType: 'Site',
        Data: {
          Map: true,
          ForeignClientID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientID,
          ForeignClientName: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientName,
          ForeignSiteID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteID,
          ForeignSiteName: '',
          CompanyID: this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID,
          CompanyName: this.siteMappingsModel.ForeignSites[identifierNum].MappedClientName,
          SiteID: this.siteMappingGroup.value[identifierNum].site,
          SiteName: this.siteOptions[identifierString].options.find(s => s.value === this.siteMappingGroup.value[identifierNum].site).label
        }
      };
      return data;
    }

    // Create new site
    if ((this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID !== 'createNewCompany' || this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID !== '0')
      && this.siteMappingGroup.value[identifierNum].site === '0') {
      data = {
        ItemType: 'Site',
        Data: {
          Map: true,
          ForeignClientID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientID,
          ForeignClientName: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientName,
          ForeignSiteID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteID,
          ForeignSiteName: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteName 
            ? this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteName
            : this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientName,
          CompanyID: this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID,
          CompanyName: this.siteMappingsModel.ForeignSites[identifierNum].MappedClientName,
          SiteID: '0',
          SiteName: ''
        }
      };
      return data;
    }

    // Existing company
    if (this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID !== '0' && this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID !== 'createNewCompany') {
      data = {
        ItemType: 'Company',
        Data: {
          Map: true,
          ForeignClientID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientID,
          ForeignClientName: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientName,
          CompanyID: this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID,
          CompanyName: this.siteMappingsModel.ForeignSites[identifierNum].MappedClientName,
          ForeignSiteID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteID
        }
      };
      return data;
    }

    // Unmap company
    if (this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID === '0' || this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID === null) {
      data = {
        ItemType: 'Company',
        Data: {
          Map: false,
          ForeignClientID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientID,
          ForeignSiteID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteID
        }
      };
      return data;
    }

    // Create new company
    if (this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID === 'createNewCompany') {
      data = {
        ItemType: 'Company',
        Data: {
          Map: true,
          ForeignClientID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientID,
          ForeignClientName: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientName,
          CompanyID: '0',
          CompanyName: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientName,
          ForeignSiteID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteID
        }
      };
      return data;
    }

    return null;

  }

  public onDeviceTypeChange(event, identifier: number) {
    this.updateDeviceTypeMapping(identifier);
  }

  public onDHCPChange(event, identifier: number) {
    if (this.noDeviceTypeIsSelected(identifier)) {
      return;
    }

    this.updateDeviceTypeMapping(identifier);    
  }

  private noDeviceTypeIsSelected(identifier: number): boolean {
    if (this.deviceTypeMappingGroup.value[identifier].deviceType === '0') {
      return true;
    }

    return false;
  }

  private updateDeviceTypeMapping(identifierNum: number) {
    const identifierString = identifierNum.toString();

    const data = {
      Data: {
        DeviceTypeID: this.deviceTypeMappingGroup.value[identifierString].deviceType,
        ForeignDeviceTypeName: this.deviceTypeMappingsModel.ForeignTypes[identifierNum].ForeignTypeID,
        DHCP: this.deviceTypeMappingGroup.value[identifierString].dhcp
      }
    };

    this._ncentralService.updateDeviceTypeMapping(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error('Error while updating Device Type Mapping');
      }
    }, error => {
      this._toastr.error('Error while updating Device Type Mapping');
      throw error;
    });
  }

  updateDisableSiteSync()
  {
    const data = {
      ItemType: 'Nable',     
      Data: {
        NableDisableSiteSync: this.nableDisableSiteSync.value,
      }
    };
    this._ncentralService.updateDisableSiteSync(data).pipe(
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

  setNewCompany(identifier) {
    const index = this.siteOptions.findIndex(so => so.identifier === identifier.toString());
    this.siteOptions[index].options = this.getSiteOptionsByClientId("createNewCompany");
    this.siteMappingsModel.ForeignSites[index].MappedClientID = "createNewCompany";
    this.siteMappingsModel.ForeignSites[index].MappedClientName = "createNewCompany";

    this.siteMappingGroup.patchValue({
      [identifier]: {
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(identifier, null);
  }
}

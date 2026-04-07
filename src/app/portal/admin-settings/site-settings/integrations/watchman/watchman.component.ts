import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl, Validators } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { WatchmanModel, RadioOption } from './models/watchman.model';
import { WatchmanService } from './service/watchman.service';
import { SiteOption, SiteMappingModel } from './models/site-mappings.model';
import { DeviceTypeMappingsModel, MappingRule } from './models/device-type-mappings.model';
import { EditDeviceTypeMappingComponent } from './edit-device-type-mapping/edit-device-type-mapping.component';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-watchman',
  templateUrl: './watchman.component.html',
  styleUrls: ['./watchman.component.scss']
})
export class WatchmanComponent implements OnInit, OnDestroy {
  @ViewChild('editDeviceTypeMappingModal', { static: true }) public editDeviceTypeMappingModal: EditDeviceTypeMappingComponent;
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public configurationFilled: boolean = false;
  public watchmanModel: WatchmanModel;
  public siteMappingsModel: SiteMappingModel;
  public deviceTypeMappingsModel: DeviceTypeMappingsModel;
  public configurationGroup: UntypedFormGroup;
  public siteMappingGroup: UntypedFormGroup;
  public importGroup: UntypedFormGroup;
  public deviceTypeMappingGroup: UntypedFormGroup;
  public serverOptions: PrimeOption[] = [];
  public defaultDeviceTypeOptions: PrimeOption[] = [];
  public siteOptions: SiteOption[] = [];
  public foreignFieldOptions: PrimeOption[] = [];
  public filterOptions: PrimeOption[] = [];
  public deviceTypeOptions: PrimeOption[] = [];
  public importDeviceResponse: string;
  public addDeviceTypeMappingIsOpen: boolean = false;

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;

  get server(): AbstractControl { return this.configurationGroup.get('server'); }
  get apiKey(): AbstractControl { return this.configurationGroup.get('apiKey'); }
  get value(): AbstractControl { return this.deviceTypeMappingGroup.get('value'); }
  get watchmanDisableSiteSync(): AbstractControl { return this.importGroup.get('watchmanDisableSiteSync'); }

  constructor(
    private _fb: UntypedFormBuilder,
    private _watchmanService: WatchmanService,
    private _toastr: ToastrService,
    private modals: ModalsService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.configurationGroup = this._fb.group({
      enableWatchman: [''],
      server: [''],
      apiKey: [''],
      defaultDeviceType: ['']
    });

    this.siteMappingGroup = this._fb.group({});

    this.deviceTypeMappingGroup = this._fb.group({
      foreignField: [''],
      filter: [''],
      value: ['', [Validators.required]],
      deviceTypes: ['']
    });

    this.importGroup = this._fb.group({
      watchmanDisableSiteSync: [false]      
    }); 

    this.getWatchmanSettings();
  }
  
  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }
  
  public getWatchmanSettings() {
    this.loader.show();
    this._watchmanService.getWatchmanSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.watchmanModel = response;
        this.sharedService.setAdminSettingsTitle(response, "");
        this.defaultDeviceTypeOptions = [];

        this.watchmanModel.WatchmanDefaultDeviceType.Options[0].RadioOptions.forEach((item: RadioOption) => {
          this.defaultDeviceTypeOptions.push({
            label: item.DeviceTypeCingular,
            value: item.DeviceTypeID
          });

          if (item.Selected) {
            this.configurationGroup.patchValue({
              defaultDeviceType: item.DeviceTypeID
            });
          }
        });

        if (!this.configurationGroup.value.defaultDeviceType) {
          this.configurationGroup.patchValue({
            defaultDeviceType: this.defaultDeviceTypeOptions[0].value
          });
        }

        if (this.watchmanModel.WatchmanAPIKey.Text && this.watchmanModel.WatchmanServer.Text) {
          this.configurationFilled = true;
        } else {
          this.configurationFilled = false;
        }

        this.configurationGroup.patchValue({          
          enableWatchman: this.watchmanModel.WatchmanEnable.Value,
          server: this.watchmanModel.WatchmanServer.Text,
          apiKey: this.watchmanModel.WatchmanAPIKey.Text
        });

        var watchmanDisableSiteSyncResponse = false;
        try{
            if(this.watchmanModel && this.watchmanModel.Tabs.length>0)
              watchmanDisableSiteSyncResponse= this.watchmanModel.Tabs[3].WatchmanDisableSiteSync.Value;
          }
          catch(e){
          }
        this.importGroup.patchValue({              
          watchmanDisableSiteSync: watchmanDisableSiteSyncResponse        
        });

      } else {
        this._toastr.error('Error while getting Watchman Settings');
      }
    }, error => {
      this._toastr.error('Error while getting Watchman Settings');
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
        WatchmanServer: this.configurationGroup.value.server,
        WatchmanAPIKey: this.configurationGroup.value.apiKey
      }
    };

    this._watchmanService.testWatchman(data).pipe(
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
      this._toastr.error('Error while testing Watchman');
      throw error;
    });
  }

  public getSiteMappings() {
    this.loader.show();
    this._watchmanService.getSiteMappings().pipe(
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
    this._watchmanService.getDeviceTypeMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Device Type Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        this.deviceTypeMappingsModel = response;

        this.deviceTypeMappingsModel.Dropdowns[0].ForeignField.forEach(item => {
          if (item.Value !== '0') {
            this.foreignFieldOptions.push({
              label: item.Text,
              value: item.Value
            });            
          }
        });

        this.deviceTypeMappingsModel.Dropdowns[1].FilterType.forEach(item => {
          if (item.Value !== '0') {
            this.filterOptions.push({
              label: item.Text,
              value: item.Value
            });
          }
        });

        this.deviceTypeMappingsModel.Dropdowns[2].DeviceTypes.forEach(item => {
          this.deviceTypeOptions.push({
            label: item.DeviceTypeCingular,
            value: item.DeviceTypeID
          });
        });

        this.deviceTypeMappingGroup.patchValue({
          foreignField: this.foreignFieldOptions[0].value,
          filter: this.filterOptions[0].value,
          deviceTypes: this.deviceTypeOptions[0].value
        });        

        this.deviceTypeMappingsModel.MappingRules.forEach(item => {
          const deviceTypeIdString = item.DeviceTypeID.toString();
          item.DeviceTypeName = this.deviceTypeOptions.find(i => i.value === deviceTypeIdString).label;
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
        WatchmanEnable: this.configurationGroup.value.enableSolarwinds,
        WatchmanServer: this.configurationGroup.value.server,
        WatchmanAPIKey: this.configurationGroup.value.apiKey,
        WatchmanDefaultDeviceType: this.configurationGroup.value.defaultDeviceType
      }
    };

    this._watchmanService.updateWatchmanSettings(data).pipe(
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
    this.siteMappingsModel.ForeignSites[index].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[index].MappedClientName = event.clientName;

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

  private updateSiteMapping(identifierNum: number) {
    const identifierString = identifierNum.toString();
    if (this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID === '0'
      || this.siteMappingGroup.value[identifierString].site === '') {
      return;
    }

    const data = {
      Data: {
        ForeignSiteName: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteName,
        ForeignSiteCode: this.siteMappingsModel.ForeignSites[identifierNum].ForeignClientID,
        CompanyID: this.siteMappingsModel.ForeignSites[identifierNum].MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites[identifierNum].MappedClientName,
        SiteID: this.siteMappingGroup.value[identifierString].site,
        SiteName: this.siteMappingGroup.value[identifierString].site === '0' 
          ? this.siteMappingsModel.ForeignSites[identifierString].ForeignSiteName 
          : this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[identifierString].site).SiteName,
      }
    };

    this._watchmanService.updateSiteMapping(data).pipe(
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

  public importDevices() {
    const data = {
      ItemType: 'Watchman',
      Data: {}
    };

    this.loader.show();
    this._watchmanService.importWatchmanDevices(data).pipe(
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

  public addEditDeviceTypeMapping(event?) {
    if (!event && this.deviceTypeMappingGroup.invalid) {
      this.deviceTypeMappingGroup.markAllAsTouched();
      this.deviceTypeMappingGroup.updateValueAndValidity();
      return;
    }        

    const data = {
      ItemType: 'Watchman',
      Data: {
        MappingRuleID: !event ? 0 : event.mappingRuleId,
        ForeignField: !event ? this.deviceTypeMappingGroup.value.foreignField : event.form.foreignField,
        Type: 'Device',
        TypeID: !event ? this.deviceTypeMappingGroup.value.deviceTypes : event.form.deviceTypes,
        FilterType: !event ? this.deviceTypeMappingGroup.value.filter : event.form.filter,
        FilterValue: !event ? this.deviceTypeMappingGroup.value.value : event.form.value
      }
    };

    this.loader.show();
    this._watchmanService.addDeviceTypeMapping(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while adding Device Type Mapping');
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this.getDeviceTypeMappings();
        this.deviceTypeMappingGroup.reset();
        this._toastr.success(response.Message, null, { enableHtml: true });

        if (event) {
          this.editDeviceTypeMappingModal.close();
        }
      }
    }, error => {
      this._toastr.error('Error while adding Device Type Mapping');
      throw error;
    });
  }

  public openAddDeviceTypeMappingBox(): void {
    this.addDeviceTypeMappingIsOpen = true;
  }

  public closeAddDeviceTypeMappingBox(value: boolean): void {
    this.addDeviceTypeMappingIsOpen = !value;
  }

  public deleteDeviceTypeMapping(item: MappingRule) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Device Type Mapping?`;
    this.confirmationMessageHeader = `Delete Device Type Mapping`;
    this.confirmationType = 'DeleteDeviceTypeMapping';
    this.confirmationId = item.MappingRuleID.toString();
  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeleteDeviceTypeMapping': this.confirmDeleteDeviceTypeMapping(id); break;
    }
  }

  private confirmDeleteDeviceTypeMapping(id: string) {
    const data = {
      ItemType: 'Device',
      Data: {
        MappingRuleID: id
      }
    };

    this.loader.show();
    this._watchmanService.deleteDeviceTypeMapping(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while deleting Device Type Mapping');
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this.deviceTypeMappingsModel.MappingRules = 
          this.deviceTypeMappingsModel.MappingRules.filter(item => item.MappingRuleID !== Number(id));
        this._toastr.success(response.Message, null, { enableHtml: true });
        this.closeConfirmation();
      }
    }, error => {
      this._toastr.error('Error while deleting Device Type Mapping');
      throw error;
    });

  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public editDeviceTypeMapping(item: MappingRule) {
    this.editDeviceTypeMappingModal.show(item, this.foreignFieldOptions, this.filterOptions, this.deviceTypeOptions);
  }
   updateDisableSiteSync()
  {
    const data = {
      ItemType: 'Watchman',     
      Data: {
        WatchmanDisableSiteSync: this.watchmanDisableSiteSync.value,
      }
    };
    this._watchmanService.updateDisableSiteSync(data).pipe(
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

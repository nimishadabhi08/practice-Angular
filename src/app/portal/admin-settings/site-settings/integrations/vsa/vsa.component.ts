import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl, Validators } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { VsaModel } from './models/vsa.model';
import { VsaService } from './service/vsa.service';
import { SiteOption, SiteMappingModel } from './models/site-mappings.model';
import { DeviceTypeMappingsModel, MappingRule } from './models/device-type-mappings.model';
import { EditVsaDeviceTypeMappingComponent } from './edit-vsa-device-type-mapping/edit-vsa-device-type-mapping.component';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-vsa',
  templateUrl: './vsa.component.html',
  styleUrls: ['./vsa.component.scss']
})
export class VsaComponent implements OnInit, OnDestroy {
  @ViewChild('editDeviceTypeMappingModal', { static: true }) public editDeviceTypeMappingModal: EditVsaDeviceTypeMappingComponent;
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public configurationFilled: boolean = false;
  public vsaModel: VsaModel;
  public siteMappingsModel: SiteMappingModel;
  public deviceTypeMappingsModel: DeviceTypeMappingsModel;
  public configurationGroup: UntypedFormGroup;
  public importGroup:UntypedFormGroup;
  public siteMappingGroup: UntypedFormGroup;
  public deviceTypeMappingGroup: UntypedFormGroup;
  public serverOptions: PrimeOption[] = [];
  public defaultDeviceTypeOptions: PrimeOption[] = [];
  public siteOptions: SiteOption[] = [];
  public foreignFieldOptions: PrimeOption[] = [];
  public filterOptions: PrimeOption[] = [];
  public deviceTypeOptions: PrimeOption[] = [];
  public importDeviceResponse: string;
  public addDeviceTypeMappingIsOpen: boolean = false;
  public descriptionLink: string;

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;

  get apiUrl(): AbstractControl { return this.configurationGroup.get('apiUrl'); }
  get username(): AbstractControl { return this.configurationGroup.get('username'); }
  get password(): AbstractControl { return this.configurationGroup.get('password'); }
  get value(): AbstractControl { return this.deviceTypeMappingGroup.get('value'); }
  get vsaDisableSiteSync(): AbstractControl { return this.importGroup.get('vsaDisableSiteSync'); }
  
  constructor(
    private _fb: UntypedFormBuilder,
    private _vsaService: VsaService,
    private _toastr: ToastrService,
    private modals: ModalsService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {
    this.configurationGroup = this._fb.group({
      enableVsa: [false],
      apiUrl: ['', [Validators.required]],
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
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
      vsaDisableSiteSync: ['']      
    }); 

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
    this._vsaService.getSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.sharedService.setAdminSettingsTitle(response, "");
        this.vsaModel = response;
        var vsaDisableSiteSyncResponse = false;       
        vsaDisableSiteSyncResponse= this.vsaModel.Tabs[3].VSADisableSiteSync.Value;  
        this.defaultDeviceTypeOptions = [];

        this.vsaModel.VSADefaultDeviceType.Options[0].RadioOptions.forEach((item) => {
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

        this.defaultDeviceTypeOptions.unshift({
          label: 'Choose',
          value: '0'
        });

        if (!this.configurationGroup.value.defaultDeviceType) {
          this.configurationGroup.patchValue({
            defaultDeviceType: this.defaultDeviceTypeOptions[0].value
          });
        }

        if (this.vsaModel.VSAAPIUrl.Text && this.vsaModel.VSAUserName.Text && this.vsaModel.VSAPassword.Text) {
          this.configurationFilled = true;
        } else {
          this.configurationFilled = false;
        }

        this.configurationGroup.patchValue({
          enableVsa: this.vsaModel.VSAEnable.Value,
          apiUrl: this.vsaModel.VSAAPIUrl.Text,
          username: this.vsaModel.VSAUserName.Text,
          password: this.vsaModel.VSAPassword.Text
        });
        
        this.importGroup.patchValue({              
          vsaDisableSiteSync: vsaDisableSiteSyncResponse        
        });
        this.descriptionLink = this.vsaModel.Tabs.find(i => i.Title === 'Import Devices').DescriptionLink;
      } else {
        this._toastr.error('Error while getting VSA Settings');
      }
    }, error => {
      this._toastr.error('Error while getting VSA Settings');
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
        VSAAPIUrl: this.configurationGroup.value.apiUrl,
        VSAUsername: this.configurationGroup.value.username,
        VSAPassword: this.configurationGroup.value.password
      }
    };

    this._vsaService.test(data).pipe(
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
      this._toastr.error('Error while testing VSA');
      throw error;
    });
  }

  public getSiteMappings() {
    this.loader.show();
    this._vsaService.getSiteMappings().pipe(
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
    this._vsaService.getDeviceTypeMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Device Type Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        this.deviceTypeMappingsModel = response;
        this.foreignFieldOptions = [];
        this.filterOptions = [];
        this.deviceTypeOptions = [];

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
        VSAEnable: this.configurationGroup.value.enableVsa,
        VSAAPIUrl: this.configurationGroup.value.apiUrl,
        VSAUsername: this.configurationGroup.value.username,
        VSAPassword: this.configurationGroup.value.password,
        VSADefaultDeviceType: this.configurationGroup.value.defaultDeviceType
      }
    };

    this._vsaService.updateSettings(data).pipe(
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
        ForeignSiteID: this.siteMappingsModel.ForeignSites[identifierNum].ForeignSiteID,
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

    this._vsaService.updateSiteMapping(data).pipe(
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
      ItemType: 'VSA',
      Data: {
        
      }
    };

    this.loader.show();
    this._vsaService.importDevices(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while importing Devices');
      if (response && response.Status === false) this._toastr.error(response.Message);
      if (response && response.Status === true) {
        this.importDeviceResponse = response.Message;
        this._toastr.success('Devices have been imported successfully');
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
      ItemType: 'VSA',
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
    this._vsaService.addDeviceTypeMapping(data).pipe(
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
    this._vsaService.deleteDeviceTypeMapping(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while deleting Device Type Mapping');
      if (response && response.Status === false) this._toastr.error(response.Message);
      if (response && response.Status === true) {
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
      ItemType: 'VSA',     
      Data: {
        VSADisableSiteSync: this.vsaDisableSiteSync.value,
      }
    };
    this._vsaService.updateDisableSiteSync(data).pipe(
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

import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize, throttleTime } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl, Validators } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { SiteOption, SiteMappingModel } from './models/site-mappings.model';
import { DeviceTypeMappingsModel } from './models/device-type-mappings.model';
import { AutomateModel } from './models/automate.model';
import { AutomateService } from './service/automate.service';
import { Utilities } from '../../../../../services/utilities';
import { ComputerTypeMappingsModel, MappingRule } from './models/computer-type-mappings.model';
import { EditComputerTypeMappingComponent } from './edit-computer-type-mapping/edit-computer-type-mapping.component';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-automate',
  templateUrl: './automate.component.html',
  styleUrls: ['./automate.component.scss']
})
export class AutomateComponent implements OnInit, OnDestroy {
  @ViewChild('editComputerTypeMappingModal', { static: true }) public editComputerTypeMappingModal: EditComputerTypeMappingComponent;
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public automateModel: AutomateModel;
  public siteMappingsModel: SiteMappingModel;
  public deviceTypeMappingsModel: DeviceTypeMappingsModel;
  public configurationGroup: UntypedFormGroup;
  public siteMappingGroup: UntypedFormGroup;
  public deviceTypeMappingGroup: UntypedFormGroup;
  public computerTypeMappingGroup: UntypedFormGroup;
  public serverOptions: PrimeOption[] = [];
  public siteOptions: SiteOption[] = [];
  public filterOptions: PrimeOption[] = [];
  public deviceTypeOptions: PrimeOption[] = [];
  automateImportForm: UntypedFormGroup;
  // Computer Type Mappings
  public computerTypeMappingsModel: ComputerTypeMappingsModel;
  public addComputerTypeMappingIsOpen: boolean = false;
  public foreignFieldOptions: PrimeOption[] = [];

  // Import Devices
  public displayCloudWarning: boolean = false;
  public cloudWarning: string;
  public importDevicesNote: string;

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';
  private objectID: number;

  get value(): AbstractControl { return this.computerTypeMappingGroup.get('value'); }
  get automateDisableSiteSync(): AbstractControl { return this.automateImportForm.get('automateDisableSiteSync'); }

  constructor(
    private _fb: UntypedFormBuilder,
    private _automateService: AutomateService,
    private _toastr: ToastrService,
    private _utilities: Utilities,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {

    this.configurationGroup = this._fb.group({
      enable: [false],
      portalServer: [''],
      portalApiKey: [''],
      deletePortalDevices: [false],
      LabtechAutomateServer:['']
    });

    this.siteMappingGroup = this._fb.group({});

    this.deviceTypeMappingGroup = this._fb.group({});

    this.computerTypeMappingGroup = this._fb.group({
      foreignField: [''],
      filter: [''],
      value: ['', [Validators.required]],
      deviceTypes: ['']
    });

    this.getSettings();
  }

  ngOnInit() {
    this.automateImportForm = this._fb.group({
      automateDisableSiteSync: ['']
    });

  }
  updateDisableSiteSync()
  {
    const data = {
      ItemType: 'Labtech',     
      Data: {
        AutomateDisableSiteSync: this.automateDisableSiteSync.value,
      }
    };
    this._automateService.updateDisableSiteSync(data).pipe(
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

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  public getSettings() {
    this.loader.show();
    this._automateService.getSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.sharedService.setAdminSettingsTitle(response, "");
        this.automateModel = response;
        this.automateModel.SectionHeader = this.automateModel.SectionHeader.replace('<br/>', '');

        this.displayCloudWarning = this.automateModel.Tabs.find(item => item.Title === 'Import Devices').CloudWarningDisplay;
        if (this.displayCloudWarning) {
          this.cloudWarning = this.automateModel.Tabs.find(item => item.Title === 'Import Devices').CloudWarning;
        }
        this.importDevicesNote = this.automateModel.Tabs.find(item => item.Title === 'Import Devices').Note;
      
        var automateDisableSiteSyncResponse = false;
        automateDisableSiteSyncResponse = this.automateModel.Tabs.find(i => i.Title === 'Import Devices').LabtechDisableSiteSync.Value;
        this.automateImportForm.patchValue({              
          automateDisableSiteSync: automateDisableSiteSyncResponse        
        });


        this.configurationGroup.patchValue({
          enable: this.automateModel.LabtechEnable.Value,
          portalServer: this.automateModel.LabtechServer.Text,
          portalApiKey: this.automateModel.LabtechAPIKey.Text,
          LabtechAutomateServer: this.automateModel.LabtechAutomateServer.Text,
          deletePortalDevices: this.automateModel.LabtechDeleteSync.Text
        });
      } else {
        this._toastr.error('Error while getting Settings');
      }
    }, error => {
      this._toastr.error('Error while getting Settings');
      throw error;;
    });
  }

  public getSiteMappings() {
    this.loader.show();
    this._automateService.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Site Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {
        this.siteOptions = [];
        this.siteMappingsModel = response;
        this.siteMappingGroup = this._fb.group({});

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
    this._automateService.getDeviceTypeMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Device Type Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {

        this.deviceTypeOptions = [];
        this.deviceTypeMappingsModel = response;

        for (let i = 0; i < this.deviceTypeMappingsModel.ForeignTypes.length; i++) {
          const element = this.deviceTypeMappingsModel.ForeignTypes[i];

          element.DeviceTypeID = element.DeviceTypeID.toString();

          const identifier = i.toString();
          this.deviceTypeMappingGroup.addControl(identifier, this._fb.group({
            deviceType: element.DeviceTypeID,
          }));

        }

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
      if (!result.some(_ => _.value === s.SiteID.toString())) {
        if (s.ClientID.toString() === '' || s.ClientID.toString() === '0' || id === s.ClientID.toString()) {
          result.push({
            label: s.SiteName,
            value: s.SiteID.toString()
          });
        }
      }
    });

    if (!result.some(_ => _.value === '0')) {
      result.splice(1, 0, {
        label: 'Create New Site',
        value: '0'
      });
    }

    return result;
  }

  public updateSettings() {
    if (this.configurationGroup.invalid) {
      this.configurationGroup.markAllAsTouched();
      this.configurationGroup.updateValueAndValidity();
      return;
    }

    this.loader.show();

    const data = {
      Data: {
        LabtechEnable: this.configurationGroup.value.enable,
        LabtechDeleteSync: this.configurationGroup.value.deletePortalDevices,
        LabtechAutomateServer: this.configurationGroup.value.LabtechAutomateServer
      }
    };
    

    this._automateService.updateSettings(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while updating Settings');
      if (response && !response.Success) this._toastr.error(response.Message);
      if (response && response.Success) {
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
    if (this.siteMappingGroup.value[identifier].company === '0') {
      return true;
    }

    return false;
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

  private updateSiteMapping(identifier): void {
    if (this.siteMappingGroup.value[identifier].company === '0' || this.siteMappingGroup.value[identifier].site === '') {
      return;
    }

    const data = {
      Data: {
        ForeignSiteID: this.siteMappingsModel.ForeignSites[identifier].ForeignSiteID,
        ForeignSiteName: this.siteMappingsModel.ForeignSites[identifier].ForeignSiteName,
        CompanyID: this.siteMappingsModel.ForeignSites[identifier].MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites[identifier].MappedClientName,
        SiteID: this.siteMappingGroup.value[identifier].site,
        SiteName: this.siteMappingGroup.value[identifier].site === '0'
          ? this.siteMappingsModel.ForeignSites[identifier].ForeignSiteName
          : this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[identifier].site).SiteName
      }
    };

    if (data) {
      this._automateService.updateSiteMapping(data).pipe(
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

  public onDeviceTypeChange(event, identifier: number) {
    this.updateDeviceTypeMapping(identifier);
  }

  private updateDeviceTypeMapping(identifierNum: number) {
    const identifierString = identifierNum.toString();

    let data = {};
    if (this.deviceTypeMappingGroup.value[identifierString].deviceType === '0') {
      data = {
        Data: {
          MapType: 'Unmap',
          ForeignDeviceTypeID: this.deviceTypeMappingsModel.ForeignTypes[identifierNum].ForeignTypeID,
          ForeignDeviceTypeName: this.deviceTypeMappingsModel.ForeignTypes[identifierNum].ForeignType,
        }
      };
    } else {
      data = {
        Data: {
          MapType: 'Map',
          DeviceTypeID: this.deviceTypeMappingGroup.value[identifierString].deviceType,
          ForeignDeviceTypeID: this.deviceTypeMappingsModel.ForeignTypes[identifierNum].ForeignTypeID,
          ForeignDeviceTypeName: this.deviceTypeMappingsModel.ForeignTypes[identifierNum].ForeignType,
        }
      };
    }

    this._automateService.updateDeviceTypeMapping(data).pipe(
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

  public getComputerTypeMappings() {
    this.loader.show();
    this._automateService.getComputerTypeMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while getting Computer Type Mappings');
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && !response.Status) {

        this.computerTypeMappingsModel = response;

        this.computerTypeMappingsModel.Dropdowns[0].ForeignField.forEach(item => {
          if (item.Value !== '0') {
            this.foreignFieldOptions.push({
              label: item.Text,
              value: item.Value
            });
          }
        });

        this.computerTypeMappingsModel.Dropdowns[1].FilterType.forEach(item => {
          if (item.Value !== '0') {
            this.filterOptions.push({
              label: item.Text,
              value: item.Value
            });
          }
        });

        this.computerTypeMappingsModel.Dropdowns[2].DeviceTypes.forEach(item => {
          this.deviceTypeOptions.push({
            label: item.DeviceTypeCingular,
            value: item.DeviceTypeID
          });
        });

        this.computerTypeMappingGroup.patchValue({
          foreignField: this.foreignFieldOptions[0].value,
          filter: this.filterOptions[0].value,
          deviceTypes: this.deviceTypeOptions[0].value
        });

        this.computerTypeMappingsModel.MappingRules.forEach(item => {
          const deviceTypeIdString = item.DeviceTypeID.toString();
          item.DeviceTypeName = this.deviceTypeOptions.find(i => i.value === deviceTypeIdString).label;
        });

      }
    }, error => {
      this._toastr.error('Error while getting Computer Type Mappings');
      throw error;
    });
  }

  public downloadLabtech() {
    this._utilities.downloadFile('/api/labtech/plugin/PortalLTPlugin.zip');
  }

  public openAddComputerTypeMappingBox(): void {
    this.addComputerTypeMappingIsOpen = true;
  }

  public closeAddComputerTypeMappingBox(value: boolean): void {
    this.addComputerTypeMappingIsOpen = !value;
  }

  public addEditComputerTypeMapping(event?) {
    if (!event && this.computerTypeMappingGroup.invalid) {
      this.computerTypeMappingGroup.markAllAsTouched();
      this.computerTypeMappingGroup.updateValueAndValidity();
      return;
    }

    const data = {
      ItemType: 'Automate',
      Data: {
        MappingRuleID: !event ? 0 : event.mappingRuleId,
        ForeignField: !event ? this.computerTypeMappingGroup.value.foreignField : event.form.foreignField,
        Type: 'Device',
        TypeID: !event ? this.computerTypeMappingGroup.value.deviceTypes : event.form.deviceTypes,
        FilterType: !event ? this.computerTypeMappingGroup.value.filter : event.form.filter,
        FilterValue: !event ? this.computerTypeMappingGroup.value.value : event.form.value
      }
    };

    this.loader.show();
    this._automateService.addComputerTypeMapping(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while adding Computer Type Mapping');
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this.getComputerTypeMappings();
        this.computerTypeMappingGroup.reset();
        this._toastr.success(response.Message, null, { enableHtml: true });

        if (event) {
          this.editComputerTypeMappingModal.close();
        }
      }
    }, error => {
      this._toastr.error('Error while adding Computer Type Mapping');
      throw error;
    });
  }

  public editComputerTypeMapping(item: MappingRule) {
    this.editComputerTypeMappingModal.show(item, this.foreignFieldOptions, this.filterOptions, this.deviceTypeOptions);
  }

  public deleteComputerTypeMapping(item: MappingRule) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Computer Type Mapping?`;
    this.confirmationMessageHeader = `Delete Computer Type Mapping`;
    this.confirmationType = 'DeleteComputerTypeMapping';
    this.confirmationId = item.MappingRuleID.toString();
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeleteComputerTypeMapping': this.confirmDeleteComputerTypeMapping(id); break;
    }
  }

  private confirmDeleteComputerTypeMapping(id) {
    const data = {
      ItemType: 'Device',
      Data: {
        MappingRuleID: id
      }
    };

    this.loader.show();
    this._automateService.deleteComputerTypeMapping(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while deleting Computer Type Mapping');
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this.computerTypeMappingsModel.MappingRules =
          this.computerTypeMappingsModel.MappingRules.filter(item => item.MappingRuleID !== Number(id));
        this._toastr.success(response.Message, null, { enableHtml: true });
        this.closeConfirmation();
      }
    }, error => {
      this._toastr.error('Error while deleting Device Type Mapping');
      throw error;
    });
  }

}

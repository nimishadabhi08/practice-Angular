import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { PulsewayService } from './service/pulseway.service';
import {
  PulsewayModel, RadioOption,
  PulsewayDeviceTypeMappingsModel,
  PulsewaySiteMappingsModel,
  DeviceType,
  ForeignSite,
  SiteOption
} from './models/response/pulseway-model';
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
import { SharedService } from '../../../../../shared/shared.service';

declare let moment: any;

@Component({
  selector: 'app-integration-pulseway',
  templateUrl: './pulseway.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PulsewayComponent implements OnInit {

  @ViewChild('deviceMappingRuleModal', { static: true }) public deviceMappingRuleModal: ModalDirective;

  
  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;

  pulsewayModel: PulsewayModel;
  public siteMappingsModel: PulsewaySiteMappingsModel;
  pulsewayDeviceTypeMappingModel: PulsewayDeviceTypeMappingsModel;
  pulsewayForm: UntypedFormGroup;
  pulsewayImportForm: UntypedFormGroup;
  pulsewayNewDeviceMappingRuleForm: UntypedFormGroup;
  pulsewayEditDeviceMappingRuleForm: UntypedFormGroup;

  public defaultDeviceTypeOptions: any[];

  public deviceTypeOptions: any[] = [];
  public deviceMappingForeignFieldOptions: any[] = [];
  public deviceMappingFilterOptions: any[] = [];
  public foreignSiteOptions: any[] = [];

  public selectedDeviceMappingRule: any;
  selectedDeviceTypeMappingFilter: string = "";
  selectedForeignField: string = "";
  selectedDeviceTypeMappingFilterValue: string = "";
  selectedDeviceType: string = "";

  importDeviceResponse: string = "";

  get pulsewayEnable(): AbstractControl { return this.pulsewayForm.get('pulsewayEnable'); }
  get pulsewayDisableSiteSync(): AbstractControl { return this.pulsewayImportForm.get('pulsewayDisableSiteSync'); }
  get pulsewayServer(): AbstractControl { return this.pulsewayForm.get('pulsewayServer'); }
  get pulsewayUsername(): AbstractControl { return this.pulsewayForm.get('pulsewayUsername'); }
  get pulsewayPassword(): AbstractControl { return this.pulsewayForm.get('pulsewayPassword'); }
  get pulsewayDefaultDeviceType(): AbstractControl { return this.pulsewayForm.get('pulsewayDefaultDeviceType'); }
  get pulsewayCustomFields(): AbstractControl { return this.pulsewayImportForm.get('pulsewayCustomFields'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;

  get pulsewayDeviceTypeMappingFilter(): AbstractControl { return this.pulsewayNewDeviceMappingRuleForm.get('pulsewayDeviceTypeMappingFilter'); }
  get pulsewayDeviceForeignField(): AbstractControl { return this.pulsewayNewDeviceMappingRuleForm.get('pulsewayDeviceForeignField'); }
  get pulsewayDeviceTypeMappingFilterValue(): AbstractControl { return this.pulsewayNewDeviceMappingRuleForm.get('pulsewayDeviceTypeMappingFilterValue'); }
  get pulsewayDeviceType(): AbstractControl { return this.pulsewayNewDeviceMappingRuleForm.get('pulsewayDeviceType'); }

  get pulsewayEditDeviceTypeMappingFilter(): AbstractControl { return this.pulsewayEditDeviceMappingRuleForm.get('pulsewayEditDeviceTypeMappingFilter'); }
  get pulsewayEditDeviceForeignField(): AbstractControl { return this.pulsewayEditDeviceMappingRuleForm.get('pulsewayEditDeviceForeignField'); }
  get pulsewayEditDeviceTypeMappingFilterValue(): AbstractControl { return this.pulsewayEditDeviceMappingRuleForm.get('pulsewayEditDeviceTypeMappingFilterValue'); }
  get pulsewayEditDeviceType(): AbstractControl { return this.pulsewayEditDeviceMappingRuleForm.get('pulsewayEditDeviceType'); }

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  deleteNotificationTableTitle: string;

  constructor(
    private service: PulsewayService,
    private toastr: ToastrService,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService : SharedService
  ) {

  }

  ngOnInit() {
    this.pulsewayForm = this.fb.group({
      pulsewayEnable: ['', Validators.required],
      pulsewayServer: ['', Validators.required],
      pulsewayUsername: ['', Validators.required],
      pulsewayPassword: ['', Validators.required],
      pulsewayDefaultDeviceType: ['', Validators.required]
    });

    this.pulsewayNewDeviceMappingRuleForm = this.fb.group({
      pulsewayDeviceTypeMappingFilter: ['', Validators.required],
      pulsewayDeviceForeignField: ['', Validators.required],
      pulsewayDeviceTypeMappingFilterValue: ['', Validators.required],
      pulsewayDeviceType: ['', Validators.required]
    });

    this.pulsewayEditDeviceMappingRuleForm = this.fb.group({
      pulsewayEditDeviceTypeMappingFilter: ['', Validators.required],
      pulsewayEditDeviceForeignField: ['', Validators.required],
      pulsewayEditDeviceTypeMappingFilterValue: ['', Validators.required],
      pulsewayEditDeviceType: ['', Validators.required]
    });

    this.pulsewayImportForm = this.fb.group({
      pulsewayDisableSiteSync: [false],
      pulsewayCustomFields: [false]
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

      this.pulsewayModel = response;

      if (this.pulsewayModel.PulsewayPassword.Text != "")
        this.pulsewayModel.PulsewayPassword.Text = "********";

      this.defaultDeviceTypeOptions = [];
      this.defaultDeviceTypeOptions.push({
        label: "Select Default Device Type",
        value: ""
      });

      this.pulsewayModel.PulsewayDefaultDeviceType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultDeviceTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID
        });
      });

      var defaultDeviceType = this.pulsewayModel.PulsewayDefaultDeviceType.Value.toString();

      if (defaultDeviceType == "0")
        defaultDeviceType = "";

      this.pulsewayForm.patchValue({
        pulsewayEnable: this.pulsewayModel.PulsewayEnable.Value,
        pulsewayServer: this.pulsewayModel.PulsewayServer.Text,
        pulsewayUsername: this.pulsewayModel.PulsewayUsername.Text,
        pulsewayPassword: this.pulsewayModel.PulsewayPassword.Text,
        pulsewayDefaultDeviceType: this.defaultDeviceTypeOptions.find(i => i.value === defaultDeviceType).value,
      });

      var pulsewayDisableSiteSyncResponse = false;
      var pulsewayCustomFieldsResponse = false;
      try{
        pulsewayDisableSiteSyncResponse = this.pulsewayModel.Tabs[3].PulsewayDisableSiteSync.Value;
        pulsewayCustomFieldsResponse = this.pulsewayModel.Tabs[3].PulsewayCustomFields.Value;
        }
        catch(e){

        }
      this.pulsewayImportForm.patchValue({              
        pulsewayDisableSiteSync: pulsewayDisableSiteSyncResponse,
        pulsewayCustomFields: pulsewayCustomFieldsResponse
      });

      if (this.pulsewayModel.PulsewayServer.Text &&
        this.pulsewayModel.PulsewayUsername.Text &&
        this.pulsewayModel.PulsewayPassword.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingPulsewayError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.pulsewayDeviceTypeMappingModel = response;

      this.deviceMappingForeignFieldOptions = [];
      this.deviceMappingFilterOptions = [];
      this.deviceTypeOptions = [];

      this.pulsewayDeviceTypeMappingModel.Dropdowns[0].ForeignField.forEach((item: any) => {
        this.deviceMappingForeignFieldOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.pulsewayDeviceTypeMappingModel.Dropdowns[1].FilterType.forEach((item: any) => {
        this.deviceMappingFilterOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.pulsewayDeviceTypeMappingModel.Dropdowns[2].DeviceTypes.forEach((item: any) => {
        this.deviceTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingDeviceTypeSettingInfoError'));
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
          PulsewayServer: this.pulsewayForm.value.pulsewayServer,
          PulsewayUsername: this.pulsewayForm.value.pulsewayUsername,
          PulsewayPassword: this.pulsewayForm.value.pulsewayPassword
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message)
        } else if (response.Success === false) {
          const html = Helpers.getMessageFromIntegrationTestingResponse(response);
          this.modals.enqueue({
            icon: 'error',
            title: "Error",
            html
          }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
        } else {
          this.toastr.error(this.translate.instant('langTestPulsewayError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestPulsewayError'));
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
          PulsewayEnable: this.pulsewayForm.value.pulsewayEnable,
          PulsewayServer: this.pulsewayForm.value.pulsewayServer,
          PulsewayUsername: this.pulsewayForm.value.pulsewayUsername,
          PulsewayPassword: this.pulsewayForm.value.pulsewayPassword,
          PulsewayDefaultDeviceType: this.pulsewayForm.value.pulsewayDefaultDeviceType
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.configurationFilled = true;
        } else if (response.Success === false) {
          this.toastr.error(response.Message, "", {
            enableHtml: true,
            timeOut: 4000,
          });
        } else {
          this.toastr.error(this.translate.instant('langSavingPulsewayError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingPulsewayError'));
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
      if (response && (response.Success === false || response.Status === false)) this.toastr.error(response.Message, '', {
        enableHtml: true,
        timeOut: 4000,
      });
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

  public getSiteOptionsByForeignSiteID(foreignSiteID): PrimeOption[] {
    return this.siteOptions.find(so => so.ForeignSiteID === foreignSiteID.toString()).options;
  }

  public onCompanyChange(event, foreignSiteID: string) {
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

  private updateSiteMapping(foreignSiteId: string) {
    if (this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientID === '0'
      || this.siteMappingGroup.value[foreignSiteId].site === '') {
      return;
    }

    const data = {
      Data: {
        ForeignSiteID: foreignSiteId,
        ForeignSiteCode: foreignSiteId,
        ForeignSiteName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName,
        CompanyID: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientName,
        SiteID: this.siteMappingGroup.value[foreignSiteId].site,
        SiteName: this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignSiteId].site).SiteName,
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

  public async submitDeviceTypeMappingRule() {

    try {
      this.loader.show();
      const data = {
        Data: {
          MappingRuleID: 0,
          ForeignField: this.pulsewayNewDeviceMappingRuleForm.value.pulsewayDeviceForeignField,
          Type: "Device",
          TypeID: this.pulsewayNewDeviceMappingRuleForm.value.pulsewayDeviceType,
          FilterType: this.pulsewayNewDeviceMappingRuleForm.value.pulsewayDeviceTypeMappingFilter,
          FilterValue: this.pulsewayNewDeviceMappingRuleForm.value.pulsewayDeviceTypeMappingFilterValue,
        }
      };

      const response = await this.service.updateDeviceTypeMappings(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.getDeviceTypeMappings();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langAddDeviceTypeMappingRuleError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langAddDeviceTypeMappingRuleError'));
      throw error;
    } finally {
      //this.loader.hide();
    }
  }

  public async updateDeviceTypeMappingRule() {

    try {
      this.loader.show();
      const data = {
        Data: {
          MappingRuleID: this.selectedDeviceMappingRule.MappingRuleID,
          ForeignField: this.pulsewayEditDeviceMappingRuleForm.value.pulsewayEditDeviceForeignField,
          Type: "Device",
          TypeID: this.pulsewayEditDeviceMappingRuleForm.value.pulsewayEditDeviceType,
          FilterType: this.pulsewayEditDeviceMappingRuleForm.value.pulsewayEditDeviceTypeMappingFilter,
          FilterValue: this.pulsewayEditDeviceMappingRuleForm.value.pulsewayEditDeviceTypeMappingFilterValue,
        }
      };

      const response = await this.service.updateDeviceTypeMappings(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.getDeviceTypeMappings();
          this.close();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('lanUpdateDeviceTypeMappingRuleError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langAddDeviceTypeMappingRuleError'));
      throw error;
    } finally {
      //this.loader.hide();
    }
  }

  public async delDeviceMappingRule(mappingRuleID) {

    try {
      this.loader.show();
      const response = await this.service.delDeviceMappingRule(mappingRuleID).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.closeConfirmation();
          this.getDeviceTypeMappings();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langDeleteDeviceTypeMappingRuleError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langDeleteDeviceTypeMappingRuleError'));
      throw error;
    } finally {
      //this.loader.hide();
    }
  }



  getDeviceTypeName(DeviceTypeID) {
    if (this.pulsewayDeviceTypeMappingModel != null) {
      var devices = this.pulsewayDeviceTypeMappingModel.Dropdowns[2].DeviceTypes.filter(device => device.DeviceTypeID == DeviceTypeID);
      if (devices.length > 0)
        return devices[0].DeviceTypeCingular;
    }

    return "";
  }

  public deleteDeviceMappingRule(title: string, item: any) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete selected mapping rule ?`;
    this.confirmationMessageHeader = `Delete Mapping Rule`;
    this.confirmationId = item.MappingRuleID;
    this.confirmationType = 'DeleteDeviceMappingRule';
    this.deleteNotificationTableTitle = title;
    this.objectID = item.MappingRuleID;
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
      case 'DeleteDeviceMappingRule': this.delDeviceMappingRule(id);
        break;
    }
  }

  editDevicTypeMapping(item) {
    this.selectedDeviceMappingRule = item;

    this.pulsewayEditDeviceMappingRuleForm.patchValue({
      pulsewayEditDeviceForeignField: this.selectedDeviceMappingRule.ForeignField,
      pulsewayEditDeviceTypeMappingFilter: this.selectedDeviceMappingRule.FilterType,
      pulsewayEditDeviceTypeMappingFilterValue: this.selectedDeviceMappingRule.FilterValue,
      pulsewayEditDeviceType: this.selectedDeviceMappingRule.DeviceTypeID
    });

    this.deviceMappingRuleModal.show();
  }

  public close() {
    this.deviceMappingRuleModal.hide();
  }

  public async importDevices() {
    try {
      this.loader.show();
      this.importDeviceResponse = ""
      const response = await this.service.importDevices().toPromise();

      if (response) {
        if (response.Success === true) {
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
      ItemType: 'Pulseway',     
      Data: {
        PulsewayDisableSiteSync: this.pulsewayDisableSiteSync.value,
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

  updateCustomSiteSync() {
    {
      const data = {
        ItemType: 'Pulseway',
        Data: {
          PulsewayCustomFields: this.pulsewayCustomFields.value,
        }
      };
      this.service.updateSyncCustomField(data).pipe(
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
        this.toastr.error(this.translate.instant('langUpdatingSyncCustomFieldError'));
        throw error;
      });
    }
  }
}

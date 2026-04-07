import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { BMSService } from './service/bms.service';
import {
  BMSModel, RadioOption,
  BMSDeviceTypeMappingModel,
  BMSSiteMappingsModel,
  DeviceType,
  BMSDefaultContactTypeRadioOption,
  ForeignSite,
  SiteOption

} from './models/response/bms-model';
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
  selector: 'app-integration-bms',
  templateUrl: './bms.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class BMSComponent implements OnInit {

  @ViewChild('deviceMappingRuleModal', { static: true }) public deviceMappingRuleModal: ModalDirective;

  
  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;

  bmsModel: BMSModel;
  bmsSiteMappingsModel: BMSSiteMappingsModel;
  bmsDeviceTypeMappingModel: BMSDeviceTypeMappingModel;
  bmsForm: UntypedFormGroup;
  bmsNewDeviceMappingRuleForm: UntypedFormGroup;
  bmsEditDeviceMappingRuleForm: UntypedFormGroup;

  topLeftCornerLogoOptions: any[] = [];
  favIconOptions: any[] = [];

  public defaultContactTypeOptions: any[] = [];
  public defaultDeviceTypeOptions: any[] = [];

  public deviceTypeOptions: any[] = [];
  public deviceMappingForeignFieldOptions: any[] = [];
  public deviceMappingFilterOptions: any[] = [];
  public foreignSiteOptions: any[] = [];

  public selectedDeviceMappingRule: any;

  importDeviceResponse: string = "";
  importContactResponse: string = "";

  customerList: any[] = [];

  selectedDeviceTypeMappingFilter: string = "";
  selectedForeignField: string = "";
  selectedDeviceTypeMappingFilterValue: string = "";
  selectedDeviceType: string = "";

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  deleteNotificationTableTitle: string;

  public siteMappingsModel: BMSSiteMappingsModel;

  get bmsEnable(): AbstractControl { return this.bmsForm.get('bmsEnable'); }
  get bmsServer(): AbstractControl { return this.bmsForm.get('bmsServer'); }
  get bmsUsername(): AbstractControl { return this.bmsForm.get('bmsUsername'); }
  get bmsPassword(): AbstractControl { return this.bmsForm.get('bmsPassword'); }
  get bmsCompany(): AbstractControl { return this.bmsForm.get('bmsCompany'); }
  get bmsDefaultContactType(): AbstractControl { return this.bmsForm.get('bmsDefaultContactType'); }
  get bmsDefaultDeviceType(): AbstractControl { return this.bmsForm.get('bmsDefaultDeviceType'); }


  get bmsDeviceTypeMappingFilter(): AbstractControl { return this.bmsNewDeviceMappingRuleForm.get('bmsDeviceTypeMappingFilter'); }
  get bmsDeviceForeignField(): AbstractControl { return this.bmsNewDeviceMappingRuleForm.get('bmsDeviceForeignField'); }
  get bmsDeviceTypeMappingFilterValue(): AbstractControl { return this.bmsNewDeviceMappingRuleForm.get('bmsDeviceTypeMappingFilterValue'); }
  get bmsDeviceType(): AbstractControl { return this.bmsNewDeviceMappingRuleForm.get('bmsDeviceType'); }

  get bmsEditDeviceTypeMappingFilter(): AbstractControl { return this.bmsNewDeviceMappingRuleForm.get('bmsEditDeviceTypeMappingFilter'); }
  get bmsEditDeviceForeignField(): AbstractControl { return this.bmsNewDeviceMappingRuleForm.get('bmsEditDeviceForeignField'); }
  get bmsEditDeviceTypeMappingFilterValue(): AbstractControl { return this.bmsNewDeviceMappingRuleForm.get('bmsEditDeviceTypeMappingFilterValue'); }
  get bmsEditDeviceType(): AbstractControl { return this.bmsNewDeviceMappingRuleForm.get('bmsEditDeviceType'); }
  

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;

  constructor(
    private service: BMSService,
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
    this.bmsForm = this.fb.group({
      bmsEnable: ['', Validators.required],
      bmsServer: ['', Validators.required],
      bmsUsername: ['', Validators.required],
      bmsPassword: ['', Validators.required],
      bmsCompany: ['', Validators.required],
      bmsDefaultDeviceType: ['', Validators.required],
      bmsDefaultContactType: ['', Validators.required],
    });

    this.bmsNewDeviceMappingRuleForm = this.fb.group({
      bmsDeviceTypeMappingFilter: ['', Validators.required],
      bmsDeviceForeignField: ['', Validators.required],
      bmsDeviceTypeMappingFilterValue: ['', Validators.required],
      bmsDeviceType: ['', Validators.required]
    });

    this.bmsEditDeviceMappingRuleForm = this.fb.group({
      bmsEditDeviceTypeMappingFilter: ['', Validators.required],
      bmsEditDeviceForeignField: ['', Validators.required],
      bmsEditDeviceTypeMappingFilterValue: ['', Validators.required],
      bmsEditDeviceType: ['', Validators.required]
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

      this.bmsModel = response;

      this.defaultContactTypeOptions = [];
      this.defaultContactTypeOptions.push({
        label: "Select Default Contact Type",
        value: ""
      });

      this.defaultDeviceTypeOptions = [];
      this.defaultDeviceTypeOptions.push({
        label: "Select Default Device Type",
        value: ""
      });

      this.bmsModel.BMSDefaultContactType.Options[0].RadioOptions.forEach((item: BMSDefaultContactTypeRadioOption) => {
        this.defaultContactTypeOptions.push({
          label: item.ContactType,
          value: item.ContactTypeID
        });
      });

      this.bmsModel.BMSDefaultDeviceType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultDeviceTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID
        });
      });

      if (this.bmsModel.BMSPassword.Text != "")
        this.bmsModel.BMSPassword.Text = "********";

      var defaultContactType = this.bmsModel.BMSDefaultContactType.Value.toString();
      var defaultDeviceType = this.bmsModel.BMSDefaultDeviceType.Value.toString();

      if (defaultContactType == "0")
        defaultContactType = "";

      if (defaultDeviceType == "0")
        defaultDeviceType = "";

      this.bmsForm.patchValue({
        bmsEnable: this.bmsModel.BMSEnable.Value,
        bmsServer: this.bmsModel.BMSServer.Text,
        bmsUsername: this.bmsModel.BMSUsername.Text,
        bmsPassword: this.bmsModel.BMSPassword.Text,
        bmsCompany: this.bmsModel.BMSCompany.Text,
        bmsDefaultDeviceType: this.defaultDeviceTypeOptions.find(i => i.value === defaultDeviceType).value,
        bmsDefaultContactType: this.defaultContactTypeOptions.find(i => i.value === defaultContactType).value
      });

      

      if (this.bmsModel.BMSServer.Text && this.bmsModel.BMSUsername.Text && this.bmsModel.BMSPassword.Text && this.bmsModel.BMSCompany.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingBMSSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  //public async getImportCustomerSetting() {
  //  try {
  //    this.loader.show();

  //    const response = await this.service.getImportCustomerSetting().toPromise();

  //      this.repairShoprImportCustomerModel = response;
  //      this.loadCustomerList();

  //  } catch (error) {
  //    this.toastr.error('Error while getting RepairShopr customer setting');
  //    throw error;
  //  } finally {
  //    this.loader.hide();
  //  }
  //}

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.bmsDeviceTypeMappingModel = response;

      this.deviceMappingForeignFieldOptions = [];
      this.deviceMappingFilterOptions = [];
      this.deviceTypeOptions = [];

      this.bmsDeviceTypeMappingModel.Dropdowns[0].ForeignField.forEach((item: any) => {
        this.deviceMappingForeignFieldOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.bmsDeviceTypeMappingModel.Dropdowns[1].FilterType.forEach((item: any) => {
        this.deviceMappingFilterOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.bmsDeviceTypeMappingModel.Dropdowns[2].DeviceTypes.forEach((item: any) => {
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
          BMSServer: this.bmsForm.value.bmsServer,
          BMSUsername: this.bmsForm.value.bmsUsername,
          BMSPassword: this.bmsForm.value.bmsPassword,
          BMSCompany: this.bmsForm.value.bmsCompany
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
          this.toastr.error(this.translate.instant('langTestBMSSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestBMSSettingError'));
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
          BMSEnable: this.bmsForm.value.bmsEnable,
          BMSServer: this.bmsForm.value.bmsServer,
          BMSUsername: this.bmsForm.value.bmsUsername,
          BMSPassword: this.bmsForm.value.bmsPassword,
          BMSCompany: this.bmsForm.value.bmsCompany,
          BMSDefaultDeviceType: this.bmsForm.value.bmsDefaultDeviceType,
          BMSDefaultContactType: this.bmsForm.value.bmsDefaultContactType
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
          this.toastr.error(this.translate.instant('langSavingBMSSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingBMSSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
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

  public async importContacts() {
    try {
      this.loader.show();
      this.importContactResponse = "";
      const response = await this.service.importContacts().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importContactResponse = response.Message;
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langImportContactError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportContactError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async submitDeviceTypeMappingRule() {

    try {
      this.loader.show();
      const data = {
        Data: {
          MappingRuleID: 0,
          ForeignField: this.bmsNewDeviceMappingRuleForm.value.bmsDeviceForeignField,
          Type: "Device",
          TypeID: this.bmsNewDeviceMappingRuleForm.value.bmsDeviceType,
          FilterType: this.bmsNewDeviceMappingRuleForm.value.bmsDeviceTypeMappingFilter,
          FilterValue: this.bmsNewDeviceMappingRuleForm.value.bmsDeviceTypeMappingFilterValue,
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
          ForeignField: this.bmsEditDeviceMappingRuleForm.value.bmsEditDeviceForeignField,
          Type: "Device",
          TypeID: this.bmsEditDeviceMappingRuleForm.value.bmsEditDeviceType,
          FilterType: this.bmsEditDeviceMappingRuleForm.value.bmsEditDeviceTypeMappingFilter,
          FilterValue: this.bmsEditDeviceMappingRuleForm.value.bmsEditDeviceTypeMappingFilterValue,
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
    if (this.bmsDeviceTypeMappingModel != null) {
      var devices = this.bmsDeviceTypeMappingModel.Dropdowns[2].DeviceTypes.filter(device => device.DeviceTypeID == DeviceTypeID);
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

    this.bmsEditDeviceMappingRuleForm.patchValue({
      bmsEditDeviceForeignField: this.selectedDeviceMappingRule.ForeignField,
      bmsEditDeviceTypeMappingFilter: this.selectedDeviceMappingRule.FilterType,
      bmsEditDeviceTypeMappingFilterValue: this.selectedDeviceMappingRule.FilterValue,
      bmsEditDeviceType: this.selectedDeviceMappingRule.DeviceTypeID.toString()
    });

    this.deviceMappingRuleModal.show();
  }

  public close() {
    this.deviceMappingRuleModal.hide();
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
        this.bmsSiteMappingsModel = response;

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

    const data = {
      Data: {
        ForeignSiteID: foreignSiteId,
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


}

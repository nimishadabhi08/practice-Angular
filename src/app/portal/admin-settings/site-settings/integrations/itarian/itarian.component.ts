import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ItarianService } from './service/itarian.service';
import { Router } from '@angular/router';
import {
  ItarianModel, RadioOption,
  ItarianSiteMappingsModel,
  ItarianDeviceTypeMappingModel,
  SiteOption,
  ServerRadioOption

} from './models/response/itarian-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';

import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { takeUntil, finalize } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../../../../../app.config';
import { IframeModalomponent } from '../../../../../shared/iframe-modal/iframe-modal.component';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { SharedService } from '../../../../../shared/shared.service';

declare let moment: any;

@Component({
  selector: 'app-integration-itarian',
  templateUrl: './itarian.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ItarianComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  @ViewChild('deviceMappingRuleModal', { static: true }) public deviceMappingRuleModal: ModalDirective;

  
  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;

  itarianModel: ItarianModel;
  itarianSiteMappingsModel: ItarianSiteMappingsModel;
  itarianForm: UntypedFormGroup;
  itarianDeviceTypeMappingModel: ItarianDeviceTypeMappingModel;
  itarianNewDeviceMappingRuleForm: UntypedFormGroup;
  itarianEditDeviceMappingRuleForm: UntypedFormGroup;
  
  public defaultDeviceTypeOptions: any[] = [];
  public itarianServerOptions: any[] = [];

  public deviceTypeOptions: any[] = [];
  public deviceMappingForeignFieldOptions: any[] = [];
  public deviceMappingFilterOptions: any[] = [];
  public foreignSiteOptions: any[] = [];

  public selectedDeviceMappingRule: any;

  importDeviceResponse: string = "";

  customerList: any[] = [];

  public siteMappingsModel: ItarianSiteMappingsModel;

  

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

  get itarianEnable(): AbstractControl { return this.itarianForm.get('itarianEnable'); }
  get itarianServer(): AbstractControl { return this.itarianForm.get('itarianServer'); }
  get itarianUsername(): AbstractControl { return this.itarianForm.get('itarianUsername'); }
  get itarianPassword(): AbstractControl { return this.itarianForm.get('itarianPassword'); }
  get itarianDefaultDeviceType(): AbstractControl { return this.itarianForm.get('itarianDefaultDeviceType'); }

  get itarianDeviceTypeMappingFilter(): AbstractControl { return this.itarianNewDeviceMappingRuleForm.get('itarianDeviceTypeMappingFilter'); }
  get itarianDeviceForeignField(): AbstractControl { return this.itarianNewDeviceMappingRuleForm.get('itarianDeviceForeignField'); }
  get itarianDeviceTypeMappingFilterValue(): AbstractControl { return this.itarianNewDeviceMappingRuleForm.get('itarianDeviceTypeMappingFilterValue'); }
  get itarianDeviceType(): AbstractControl { return this.itarianNewDeviceMappingRuleForm.get('itarianDeviceType'); }

  get itarianEditDeviceTypeMappingFilter(): AbstractControl { return this.itarianNewDeviceMappingRuleForm.get('itarianEditDeviceTypeMappingFilter'); }
  get itarianEditDeviceForeignField(): AbstractControl { return this.itarianNewDeviceMappingRuleForm.get('itarianEditDeviceForeignField'); }
  get itarianEditDeviceTypeMappingFilterValue(): AbstractControl { return this.itarianNewDeviceMappingRuleForm.get('itarianEditDeviceTypeMappingFilterValue'); }
  get itarianEditDeviceType(): AbstractControl { return this.itarianNewDeviceMappingRuleForm.get('itarianEditDeviceType'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;
  baseURL: any;
  current_user: any;
  constructor(
    private service: ItarianService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private loader: LoaderService,
    private translate: TranslateService,
    private appConfig: AppConfig,
    private storageManager: LocalStoreManager,
    private sharedService : SharedService
  ) {
    this.baseURL = this.appConfig.config.rootURL;
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
    this.itarianForm = this.fb.group({
      itarianEnable: ['', Validators.required],
      itarianServer: ['', Validators.required],
      itarianUsername: ['', Validators.required],
      itarianPassword: ['', Validators.required],
      itarianDefaultDeviceType: ['', Validators.required],
    });

    this.itarianNewDeviceMappingRuleForm = this.fb.group({
      itarianDeviceTypeMappingFilter: ['', Validators.required],
      itarianDeviceForeignField: ['', Validators.required],
      itarianDeviceTypeMappingFilterValue: ['', Validators.required],
      itarianDeviceType: ['', Validators.required]
    });

    this.itarianEditDeviceMappingRuleForm = this.fb.group({
      itarianEditDeviceTypeMappingFilter: ['', Validators.required],
      itarianEditDeviceForeignField: ['', Validators.required],
      itarianEditDeviceTypeMappingFilterValue: ['', Validators.required],
      itarianEditDeviceType: ['', Validators.required]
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
      this.itarianModel = response;

      this.itarianServerOptions = [];
      this.defaultDeviceTypeOptions = [];
      this.defaultDeviceTypeOptions.push({
        label: "Select Default Device Type",
        value: ""
      });

      this.itarianModel.ItarianDefaultDeviceType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultDeviceTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID
        });
      });

      this.itarianModel.ItarianServer.Options[0].RadioOptions.forEach((item: ServerRadioOption) => {
        this.itarianServerOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      if (this.itarianModel.ItarianPassword.Text != "")
        this.itarianModel.ItarianPassword.Text = "********";

      var defaultDeviceType = this.itarianModel.ItarianDefaultDeviceType.Value.toString();
      var itarianServer = this.itarianModel.ItarianServer.Value.toString();

      if (this.itarianServerOptions.find(i => i.value === itarianServer) == undefined) {
        itarianServer = "0";
      }

      if (defaultDeviceType == "0")
        defaultDeviceType = "";

      this.itarianForm.patchValue({
        itarianEnable: this.itarianModel.ItarianEnable.Value,
        itarianServer: this.itarianServerOptions.find(i => i.value === itarianServer).value,
        itarianUsername: this.itarianModel.ItarianUsername.Text,
        itarianPassword: this.itarianModel.ItarianPassword.Text,
        itarianDefaultDeviceType: this.defaultDeviceTypeOptions.find(i => i.value === defaultDeviceType).value
      });

      if (this.itarianModel.ItarianServer.Value
        && this.itarianModel.ItarianUsername.Text
        && this.itarianModel.ItarianPassword.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingItarianSetting'));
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
          ItarianServer: this.itarianForm.value.itarianServer,
          ItarianUsername: this.itarianForm.value.itarianUsername,
          ItarianPassword: this.itarianForm.value.itarianPassword
        }
      };

      const response = await this.service.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message, "", {
            timeOut: 4000,
          });
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langTestItraianSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestItraianSettingError'));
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
          ItarianEnable: this.itarianForm.value.itarianEnable,
          ItarianServer: this.itarianForm.value.itarianServer,
          ItarianUsername: this.itarianForm.value.itarianUsername,
          ItarianPassword: this.itarianForm.value.itarianPassword,
          ItarianDefaultDeviceType: this.itarianForm.value.itarianDefaultDeviceType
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
          this.toastr.error(this.translate.instant('langSavingItraianSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingItraianSettingError'));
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

  public getSiteMappings() {
    this.loader.show();
    this.siteMappingsModel = null;
    this.service.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingSiteMappingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.foreignSiteOptions = [];
        this.itarianSiteMappingsModel = response;
        this.siteOptions = [];
        this.siteMappingsModel = response;

        this.siteMappingsModel.ForeignSites.forEach(item => {
          item.MappedClientID = item.MappedClientID.toString();
          item.MappedSiteID = item.MappedSiteID.toString();

          this.siteMappingGroup.addControl(item.ForeignClientID.toString(), this.fb.group({
            site: item.MappedSiteID === '0' ? '' : item.MappedSiteID,
          }));

          this.siteOptions.push({
            ForeignClientID: item.ForeignClientID.toString(),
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

  public getSiteOptionsByForeignSiteID(foreignClientID: number): PrimeOption[] {
    return this.siteOptions.find(so => so.ForeignClientID === foreignClientID.toString()).options;
  }

  public onCompanyChange(event, foreignClientID: number) {
    const index = this.siteOptions.findIndex(so => so.ForeignClientID === foreignClientID.toString());
    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.siteMappingsModel.ForeignSites[index].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[index].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [foreignClientID]: {
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(foreignClientID);
  }

  private updateSiteMapping(foreignClientID: number) {
    if (this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID).MappedClientID === '0'
      || this.siteMappingGroup.value[foreignClientID].site === '') {
      return;
    }

    this.loader.show();

    const data = {
      Data: {
        ForeignSiteID: foreignClientID,
        ForeignSiteName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID).ForeignSiteName,
        CompanyID: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID).MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID).MappedClientName,
        SiteID: this.siteMappingGroup.value[foreignClientID].site,
        SiteName: this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignClientID].site).SiteName,
      }
    };


    if (data.Data.SiteID == "0" || data.Data.SiteID == "0")
      data.Data.SiteName = data.Data.ForeignSiteName;


    this.service.updateSiteMapping(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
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

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.itarianDeviceTypeMappingModel = response;

      this.deviceMappingForeignFieldOptions = [];
      this.deviceMappingFilterOptions = [];
      this.deviceTypeOptions = [];

      this.itarianDeviceTypeMappingModel.Dropdowns[0].ForeignField.forEach((item: any) => {
        this.deviceMappingForeignFieldOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.itarianDeviceTypeMappingModel.Dropdowns[1].FilterType.forEach((item: any) => {
        this.deviceMappingFilterOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.deviceTypeOptions.push({
        label: "Select Device Type",
        value: ""
      });

      this.itarianDeviceTypeMappingModel.Dropdowns[2].DeviceTypes.forEach((item: any) => {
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

  public async submitDeviceTypeMappingRule() {

    try {
      this.loader.show();
      const data = {
        Data: {
          MappingRuleID: 0,
          ForeignField: this.itarianNewDeviceMappingRuleForm.value.itarianDeviceForeignField,
          Type: "Device",
          TypeID: this.itarianNewDeviceMappingRuleForm.value.itarianDeviceType,
          FilterType: this.itarianNewDeviceMappingRuleForm.value.itarianDeviceTypeMappingFilter,
          FilterValue: this.itarianNewDeviceMappingRuleForm.value.itarianDeviceTypeMappingFilterValue,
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
          ForeignField: this.itarianEditDeviceMappingRuleForm.value.itarianEditDeviceForeignField,
          Type: "Device",
          TypeID: this.itarianEditDeviceMappingRuleForm.value.itarianEditDeviceType,
          FilterType: this.itarianEditDeviceMappingRuleForm.value.itarianEditDeviceTypeMappingFilter,
          FilterValue: this.itarianEditDeviceMappingRuleForm.value.itarianEditDeviceTypeMappingFilterValue,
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
    if (this.itarianDeviceTypeMappingModel != null) {
      var devices = this.itarianDeviceTypeMappingModel.Dropdowns[2].DeviceTypes.filter(device => device.DeviceTypeID == DeviceTypeID);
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

    this.itarianEditDeviceMappingRuleForm.patchValue({
      itarianEditDeviceForeignField: this.selectedDeviceMappingRule.ForeignField,
      itarianEditDeviceTypeMappingFilter: this.selectedDeviceMappingRule.FilterType,
      itarianEditDeviceTypeMappingFilterValue: this.selectedDeviceMappingRule.FilterValue,
      itarianEditDeviceType: this.selectedDeviceMappingRule.DeviceTypeID
    });

    this.deviceMappingRuleModal.show();
  }

  public close() {
    this.deviceMappingRuleModal.hide();
  }
  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=Itarian');
  }
}

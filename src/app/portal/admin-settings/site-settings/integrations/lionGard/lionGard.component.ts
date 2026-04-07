import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl, Validators } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { SiteOption, SiteMappingModel } from './models/site-mappings.model';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
import { LiongardService } from './service/lionGard.service';
import { LiongardModel } from './models/liongard.model';
@Component({
  selector: 'app-lionGard',
  templateUrl: './lionGard.component.html',
  styleUrls: ['./lionGard.component.scss']
})
export class LionGardComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public configurationFilled: boolean = false;
  public lionGardModel: LiongardModel;
  public siteMappingsModel: SiteMappingModel;
  public configurationGroup: UntypedFormGroup;
  public siteMappingGroup: UntypedFormGroup;
  public defaultDeviceTypeOptions: PrimeOption[] = [];
  public siteOptions: SiteOption[] = [];
  public importDeviceResponse: string;

  get APIURL(): AbstractControl { return this.configurationGroup.get('APIURL'); }
  get Secret(): AbstractControl { return this.configurationGroup.get('Secret'); }
  get AccessKey(): AbstractControl { return this.configurationGroup.get('AccessKey'); }

  mappedGroupList: any[] = [];
  selectedmappedGroupCount: number = 0;
  mappedGroupModel: any;
  constructor(
    private _fb: UntypedFormBuilder,
    private _LionGardService: LiongardService,
    private _toastr: ToastrService,
    private modals: ModalsService,
    private loader: LoaderService,
    private sharedService: SharedService,
    private translate: TranslateService,
  ) {
    this.configurationGroup = this._fb.group({
      Enable: [false],
      APIURL: ['', [Validators.required]],
      Secret: ['', [Validators.required]],
      AccessKey: ['', [Validators.required]],
      DefaultDeviceType: ['']
    });    
    this.siteMappingGroup = this._fb.group({});
    this.loader.show();
    this.getSettings();
  }
  
  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }
  
  public getSettings() {
    this._LionGardService.getSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.sharedService.setAdminSettingsTitle(response, "");
        this.lionGardModel = response;
        this.defaultDeviceTypeOptions = [];

        this.lionGardModel.DefaultDeviceType.Options[0].RadioOptions.forEach((item) => {
          this.defaultDeviceTypeOptions.push({
            label: item.DeviceTypeCingular,
            value: item.DeviceTypeID
          });

          if (item.Selected) {
            this.configurationGroup.patchValue({
              DefaultDeviceType: item.DeviceTypeID
            });
          }
        });

        this.defaultDeviceTypeOptions.unshift({
          label: 'Choose',
          value: '0'
        });

        if (!this.configurationGroup.value.DefaultDeviceType) {
          this.configurationGroup.patchValue({
            DefaultDeviceType: this.defaultDeviceTypeOptions[0].value,
          });
        }
        this.configurationGroup.patchValue({
          Enable: this.lionGardModel.Enable.Value,
          AccessKey: this.lionGardModel.AccessKey.Text,
          Secret: this.lionGardModel.Secret.Text,
          APIURL: this.lionGardModel.APIURL.Text,
        });
        this.loader.hide()
      } else {
        this._toastr.error(this.translate.instant('langGettingLionGardSettingError'));
      }
    }, error => {
      this._toastr.error(this.translate.instant('langGettingLionGardSettingError'));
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
        Enable: this.configurationGroup.value.Enable,
        AccessKey: this.configurationGroup.value.AccessKey,
        DefaultDeviceType: this.configurationGroup.value.DefaultDeviceType,
        Secret: this.configurationGroup.value.Secret,
        APIURL: this.configurationGroup.value.APIURL
      }
    };

    this._LionGardService.updateSettings(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (!response) this._toastr.error(this.translate.instant('langUpdatingSettingError'));
      if (response && !response.Success) this._toastr.error(response.Message);
      if (response && response.Success) {
        this.configurationFilled = true;
        this._toastr.success(response.Message);
        this.getSettings();
      }
    }, error => {
      this._toastr.error(this.translate.instant('langUpdatingSettingError'));
      throw error;
    });
  }

  public async importDevices() {
    try {
      var self = this;
      this.mappedGroupList = [];
      this.selectedmappedGroupCount = 0;

      const response = await this._LionGardService.getAllMappedSites().toPromise();
      if (response) {
        if (response.Status) {
          this.mappedGroupModel = response;
          if (this.mappedGroupModel.MappedEnvirement.length == 0) {
            this._toastr.error(this.translate.instant('langNoCompaniesFoundForImport'));
          }
          else {
            this.mappedGroupModel.MappedEnvirement.forEach((item) => {
              item.DevicesImported = false;
              item.Message = "";
              item.ProcessStatus = "";
              self.mappedGroupList.push(item);
            });

            this.doImportDevice();
          }
        }
        else {
          this._toastr.error(response.Message);
        }
      }
    } catch (error) {
      this._toastr.error(this.translate.instant('langImportDeviceError'));
      throw error;
    } finally {
      this.loader.hide();
    }


  }

  public getSiteMappings() {
    this.siteOptions = [];
    this.siteMappingsModel = null;
    this.loader.show();
    this._LionGardService.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error(this.translate.instant('langGettingSiteMappingError'));
      if (response && response.Status === false) this._toastr.error(response.Message);
      else if (response && response.Status) {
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
      this._toastr.error('langGettingSiteMappingError');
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

    this._LionGardService.updateSiteMapping(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success === false) this._toastr.error(response.Message);
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error(this.translate.instant('langUpdatingSiteMappingError'));
      }
    }, error => {
      this._toastr.error(this.translate.instant('langUpdatingSiteMappingError'));
      throw error;
    });
  }

  public async testSetting() {
    try {
      this.loader.show();

      const data = {
        Data: {
          AccessKey: this.configurationGroup.value.AccessKey,
          Secret: this.configurationGroup.value.Secret,
          APIURL: this.configurationGroup.value.APIURL
        }
      };

      const response = await this._LionGardService.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this._toastr.success(response.Message, "", {
            timeOut: 4000,
          });
        } else if (response.Status === false) {
          var html;
          if (response.Response!=null)
            html = Helpers.getMessageFromIntegrationTestingResponse(response);
          else
            html = response.Message;

          this.modals.enqueue({
            icon: 'error',
            title: "Error",
            html
          }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
        } else {
          this._toastr.error(this.translate.instant('langTestLionGardError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this._toastr.error(this.translate.instant('langTestLionGardError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async doImportDevice() {

    if (this.selectedmappedGroupCount < this.mappedGroupList.length) {
      const item = this.mappedGroupList[this.selectedmappedGroupCount]
      item.ProcessStatus = "STARTED";
      this.importDeviceResponse = ""
      const response = await this._LionGardService.importDevices(item.ID).toPromise();

      if (response.Status === true) {
        item.DevicesImported = true;
        item.ProcessStatus = "COMPLETED";
        item.Message = response.Message;
      } else if (response.Status === false) {
        item.DevicesImported = false;
        item.Message = response.Message;
      } else {
        this._toastr.error(this.translate.instant('langImportDeviceError'));
        console.log('response: ', response);
      }

      this.selectedmappedGroupCount++;
      this.doImportDevice();
    }
    else {
      this.selectedmappedGroupCount = 0;
    }
  }

  viewImportDevice(item) {
    Swal.fire({
      icon: 'info',
      html: item.Message,
      confirmButtonText: 'Ok',
    })
  }
}

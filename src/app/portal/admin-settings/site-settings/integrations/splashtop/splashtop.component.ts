import { Component, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { UntypedFormBuilder, UntypedFormGroup, AbstractControl, Validators } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { SplashtopModel } from './models/splashtop.model';
import { SplashtopService } from './service/splashtop.service';
import { SiteOption, SiteMappingModel } from './models/site-mappings.model';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { TranslateService } from '@ngx-translate/core';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-splashtop',
  templateUrl: './splashtop.component.html',
  styleUrls: ['./splashtop.component.scss']
})
export class SplashtopComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public configurationFilled: boolean = false;
  public splashtopModel: SplashtopModel;
  public siteMappingsModel: SiteMappingModel;
  public configurationGroup: UntypedFormGroup;
  public siteMappingGroup: UntypedFormGroup;
  public defaultDeviceTypeOptions: PrimeOption[] = [];
  public siteOptions: SiteOption[] = [];
  public importDeviceResponse: string;
  public APIURLOptions: PrimeOption[] = [];

  get APIToken(): AbstractControl { return this.configurationGroup.get('APIToken'); }


  mappedGroupList: any[] = [];
  selectedmappedGroupCount: number = 0;
  mappedGroupModel: any;
  constructor(
    private _fb: UntypedFormBuilder,
    private _SplashtopService: SplashtopService,
    private _toastr: ToastrService,
    private modals: ModalsService,
    private loader: LoaderService,
    private sharedService: SharedService,
    private translate: TranslateService,
  ) {
    this.configurationGroup = this._fb.group({
      Enable: [false],
      APIURL: [''],
      APIToken: ['', [Validators.required]],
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
    this._SplashtopService.getSettings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Status === false) {
        this._toastr.error(response.Message);
      } else if (response) {
        this.sharedService.setAdminSettingsTitle(response, "");
        this.splashtopModel = response;
        this.defaultDeviceTypeOptions = [];
        this.APIURLOptions = [];
        this.splashtopModel.APIURL.Options[0].RadioOptions.forEach((item) => {
          this.APIURLOptions.push({
            label: item.Text,
            value: item.Value
          });

          if (item.Selected) {
            this.configurationGroup.patchValue({
              APIURL: item.Value
            });
         }
        });

        this.splashtopModel.DefaultDeviceType.Options[0].RadioOptions.forEach((item) => {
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
          Enable: this.splashtopModel.Enable.Value,
          APIToken: this.splashtopModel.APIToken.Text,
        });
        this.loader.hide()
      } else {
        this._toastr.error(this.translate.instant('langGettingSplashtopSettingError'));
      }
    }, error => {
      this._toastr.error(this.translate.instant('langGettingSplashtopSettingError'));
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
        APIURL: this.configurationGroup.value.APIURL,
        DefaultDeviceType: this.configurationGroup.value.DefaultDeviceType,
        APIToken: this.configurationGroup.value.APIToken
      }
    };

    this._SplashtopService.updateSettings(data).pipe(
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

      const response = await this._SplashtopService.getAllMappedSites().toPromise();

      this.mappedGroupModel = response;

      if (this.mappedGroupModel.MappedGroup.length == 0) {
        this._toastr.error(this.translate.instant('langNoCompaniesFoundForImport'));
      }
      else {
        this.mappedGroupModel.MappedGroup.forEach((item) => {
          item.DevicesImported = false;
          item.Message = "";
          item.ProcessStatus = "";
          self.mappedGroupList.push(item);
        });

        this.doImportDevice();
      }
    } catch (error) {
      this._toastr.error(this.translate.instant('langGettingMapperdCompaniesInfoError'));
      throw error;
    } finally {
      this.loader.hide();
    }

  }

  public getSiteMappings() {
    this.siteOptions = [];
    this.siteMappingsModel = null;
    this.loader.show();
    this._SplashtopService.getSiteMappings().pipe(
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

    this._SplashtopService.updateSiteMapping(data).pipe(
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
          Enable: this.configurationGroup.value.Enable,
          APIURL: this.configurationGroup.value.APIURL,
          DefaultDeviceType: this.configurationGroup.value.DefaultDeviceType,
          APIToken: this.configurationGroup.value.APIToken
        }
      };

      const response = await this._SplashtopService.testSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this._toastr.success(response.Message, "", {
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
          this._toastr.error(this.translate.instant('langTestDattoAEMError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this._toastr.error(this.translate.instant('langTestDattoAEMError'));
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
      const response = await this._SplashtopService.importDevices(item.GroupID).toPromise();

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

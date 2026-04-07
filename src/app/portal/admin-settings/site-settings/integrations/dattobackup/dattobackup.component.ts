import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { DattoBackupService } from './service/dattobackup.service';
import { Router } from '@angular/router';
import {
  DattoBackupModel, RadioOption,
  DattoBackupSiteMappingModel,
  ForeignSite,
  DattoDeleteSyncRadioOption,
  SiteOption,
  DattoImportDeviceSettingModel
} from './models/response/dattobackup-model';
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
import { IframeModalomponent } from '../../../../../shared/iframe-modal/iframe-modal.component';
import { AppConfig } from '../../../../../app.config';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { SharedService } from '../../../../../shared/shared.service';

declare let moment: any;

@Component({
  selector: 'app-integration-datto',
  templateUrl: './dattobackup.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DattoBackupComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  
  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;

  dattoBackupModel: DattoBackupModel;
  dattoBackupSiteMappingModel: DattoBackupSiteMappingModel;
  dattoImportDeviceSettingModel: DattoImportDeviceSettingModel;
  dattoBackupForm: UntypedFormGroup;

  public defaultBackupTypeOptions: any[] = [];

  public foreignSiteOptions: any[] = [];

  importDeviceResponse: string = "";

  public dattoDeleteSyncOptions: any = [];

  get dattoBackupEnable(): AbstractControl { return this.dattoBackupForm.get('dattoBackupEnable'); }
  get dattoBackupPublicKey(): AbstractControl { return this.dattoBackupForm.get('dattoBackupPublicKey'); }
  get dattoBackupSecretKey(): AbstractControl { return this.dattoBackupForm.get('dattoBackupSecretKey'); }
  get dattoBackupDefaultBackupType(): AbstractControl { return this.dattoBackupForm.get('dattoBackupDefaultBackupType'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;
  baseURL: any;
  current_user: any;
  constructor(
    private service: DattoBackupService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private modals: ModalsService,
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
    this.dattoBackupForm = this.fb.group({
      dattoBackupEnable: [''],
      dattoBackupPublicKey: ['', Validators.required],
      dattoBackupSecretKey: ['', Validators.required],
      dattoBackupDefaultBackupType: ['', Validators.required]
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

      this.dattoBackupModel = response;

      this.defaultBackupTypeOptions = [];
      this.defaultBackupTypeOptions.push({
        label: "Select Default Backup Type",
        value: ""
      });

      this.dattoBackupModel.DattoDefaultBackupType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultBackupTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID
        });
      });

      if (this.dattoBackupModel.DattoSecretKey.Text != "")
        this.dattoBackupModel.DattoSecretKey.Text = "********";

      var defaultBackupType = this.dattoBackupModel.DattoDefaultBackupType.Value.toString();

      if (defaultBackupType == "0")
        defaultBackupType = "";

      this.dattoBackupForm.patchValue({
        dattoBackupEnable: this.dattoBackupModel.DattoEnable.Value,
        dattoBackupPublicKey: this.dattoBackupModel.DattoPublicKey.Text,
        dattoBackupSecretKey: this.dattoBackupModel.DattoSecretKey.Text,
        dattoBackupDefaultBackupType: this.defaultBackupTypeOptions.find(i => i.value === defaultBackupType).value,
      });

      if (this.dattoBackupModel.DattoPublicKey.Text && this.dattoBackupModel.DattoSecretKey.Text) {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingDattoBackupError'));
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
          DattoPublicKey: this.dattoBackupForm.value.dattoBackupPublicKey,
          DattoSecretKey: this.dattoBackupForm.value.dattoBackupSecretKey,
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
          this.toastr.error(this.translate.instant('langTestDattoBackupError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestDattoBackupError'));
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
          DattoEnable: this.dattoBackupForm.value.dattoBackupEnable,
          DattoPublicKey: this.dattoBackupForm.value.dattoBackupPublicKey,
          DattoSecretKey: this.dattoBackupForm.value.dattoBackupSecretKey,
          DattoDefaultBackupType: this.dattoBackupForm.value.dattoBackupDefaultBackupType,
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
          this.toastr.error(this.translate.instant('langSavingDattoBackupError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingDattoBackupError'));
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
    this.dattoBackupSiteMappingModel = null;
    this.service.getSiteMappings().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingSiteMappingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.foreignSiteOptions = [];
        this.dattoBackupSiteMappingModel = response;
        this.siteOptions = [];

        this.dattoBackupSiteMappingModel.ForeignSites.forEach(item => {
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

    this.dattoBackupSiteMappingModel.Sites.forEach(s => {
      if (s.ClientID.toString() === '' || s.ClientID.toString() === '0' || id === s.ClientID.toString()) {
        result.push({
          label: s.SiteName,
          value: s.SiteID.toString()
        });
      }
    });

    return result;
  }

  public getSiteOptionsByForeignSiteID(foreignClientID: string): PrimeOption[] {
    return this.siteOptions.find(so => so.ForeignClientID === foreignClientID.toString()).options;
  }

  public onCompanyChange(event, foreignClientID: string) {
    const index = this.siteOptions.findIndex(so => so.ForeignClientID === foreignClientID.toString());
    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.dattoBackupSiteMappingModel.ForeignSites[index].MappedClientID = event.clientId.toString();
    this.dattoBackupSiteMappingModel.ForeignSites[index].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [foreignClientID]: {
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(foreignClientID);
  }

  private updateSiteMapping(foreignClientID: string) {
    if (this.dattoBackupSiteMappingModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID).MappedClientID === '0'
      || this.siteMappingGroup.value[foreignClientID].site === '') {
      return;
    }

    var SiteName = this.dattoBackupSiteMappingModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignClientID].site).SiteName;
    if (SiteName == "Create New Site")
      SiteName = this.dattoBackupSiteMappingModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID).ForeignSiteName;
    

    const data = {
      Data: {
        ForeignSiteCode: foreignClientID,
        ForeignSiteName: this.dattoBackupSiteMappingModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID).ForeignSiteName,
        CompanyID: this.dattoBackupSiteMappingModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID).MappedClientID,
        CompanyName: this.dattoBackupSiteMappingModel.ForeignSites.find(fs => fs.ForeignClientID === foreignClientID).MappedClientName,
        SiteID: this.siteMappingGroup.value[foreignClientID].site,
        SiteName: this.dattoBackupSiteMappingModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignClientID].site).SiteName,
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

  public getImportDeviceSetting() {
    this.loader.show();
    this.dattoImportDeviceSettingModel = null;
    this.service.getImportDeviceSetting().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this.toastr.error(this.translate.instant('langGettingImportDeviceSettingError'));
      if (response && response.Status === false) this.toastr.error(response.Message);
      else if (response && !response.Status) {
        this.dattoDeleteSyncOptions = [];
        this.dattoImportDeviceSettingModel = response;
        this.dattoImportDeviceSettingModel.DattoDeleteSync.Options[0].RadioOptions.forEach(c => {
          this.dattoDeleteSyncOptions.push({
            label: c.Text,
            value: c.Value
          });
        });

      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingImportDeviceSettingError'));
      throw error;
    });
  }

  public async toggleDeviceDeletion($event) {
    try {
      this.loader.show();
      
      const response = await this.service.toggleDeviceDeletion($event.value).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langToogleDeviceDeletionError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langToogleDeviceDeletionError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=Datto');
  }
}

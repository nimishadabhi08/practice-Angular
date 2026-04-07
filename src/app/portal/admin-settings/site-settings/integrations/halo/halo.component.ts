import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { HaloService } from './service/halo.service';
import { Router } from '@angular/router';
import {
  HaloModel, RadioOption,
  HaloDeviceTypeMappingModel,
  HaloSiteMappingsModel,
  DeviceType,
  ForeignSite,
  SiteOption,
  HaloDefaultContactType,
  HaloImportDeviceModel

} from './models/response/halo-model';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';

import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { takeUntil, finalize, take } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { SharedService } from '../../../../../shared/shared.service';
import { Utilities } from '../../../../../services/utilities';

declare let moment: any;

@Component({
  selector: 'app-integration-halo',
  templateUrl: './halo.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class HaloComponent implements OnInit {

  @ViewChild('deviceMappingRuleModal', { static: true }) public deviceMappingRuleModal: ModalDirective;

  
  public siteOptions: SiteOption[] = [];
  public siteMappingGroup: UntypedFormGroup;

  haloModel: HaloModel;
  haloSiteMappingsModel: HaloSiteMappingsModel;
  haloDeviceTypeMappingModel: HaloDeviceTypeMappingModel;
  haloImportDeviceModel: HaloImportDeviceModel
  haloForm: UntypedFormGroup;

  public defaultContactTypeOptions: any[] = [];
  public deviceTypeOptions: any[] = [];
  public dhcpOptions: any[] = [];

  public foreignSiteOptions: any[] = [];

  public selectedDeviceMappingRule: any;

  importDeviceResponse: string = "";
  importContactResponse: string = "";
  importContractResponse: string = "";

  customerList: any[] = [];


  selectedDeviceTypeMappingFilter: string = "";
  selectedForeignField: string = "";
  selectedDeviceTypeMappingFilterValue: string = "";
  selectedDeviceType: string = "";

  submitted: boolean = false;

  public siteMappingsModel: HaloSiteMappingsModel;

  public configurationFilled: boolean = false;
  filteredSiteMappingsList: any;
  paginatedSiteMappings: any;
  itemsPerPageSelection: any = 50;
  lastItemsPerPage: number;
  perPageList: any = [10, 25, 50];
  page: number = 1;
  itemsPerPage: number = 50;
  startPage: number = 0;
  config: any = {
    paging: true,
    filtering: { filterString: '' },
    className: ['account-table', 'table-striped', 'table-bordered']
  };
  numPages: number = 1;
  length: number = 0;
  get haloEnable(): AbstractControl { return this.haloForm.get('haloEnable'); }
  get haloContactSync(): AbstractControl { return this.haloForm.get('haloContactSync'); }
  get haloContractSync(): AbstractControl { return this.haloForm.get('haloContractSync'); }
  get haloDeviceSync(): AbstractControl { return this.haloForm.get('haloDeviceSync'); }
  get haloClientCreate(): AbstractControl { return this.haloForm.get('haloClientCreate'); }
  get haloClientID(): AbstractControl { return this.haloForm.get('haloClientID'); }
  get haloClientSecret(): AbstractControl { return this.haloForm.get('haloClientSecret'); }
  get haloAuthURL(): AbstractControl { return this.haloForm.get('haloAuthURL'); }
  get haloURL(): AbstractControl { return this.haloForm.get('haloURL'); }
  get haloDefaultContactType(): AbstractControl { return this.haloForm.get('haloDefaultContactType'); }
  get haloTenant(): AbstractControl { return this.haloForm.get('haloTenant'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  constructor(
    private service: HaloService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private modals: ModalsService,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService: SharedService,
    protected utilities: Utilities
  ) {
  }

  ngOnInit() {
    this.haloForm = this.fb.group({
      haloEnable: ['', Validators.required],
      haloContactSync: ['', Validators.required],
      haloContractSync: ['', Validators.required],
      haloDeviceSync: ['', Validators.required],
      haloClientCreate: ['', Validators.required],
      haloClientID: ['', Validators.required],
      haloClientSecret: ['', Validators.required],
      haloAuthURL: ['', Validators.required],
      haloURL: ['', Validators.required],
      haloTenant : [''],
      haloDefaultContactType: ['', Validators.required]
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

      this.haloModel = response;

      this.defaultContactTypeOptions = [];
      this.defaultContactTypeOptions.push({
        label: "Select Default Contact Type",
        value: ""
      });

      this.haloModel.HaloDefaultContactType.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.defaultContactTypeOptions.push({
          label: item.ContactType,
          value: item.ContactTypeID
        });
      });

      if (this.haloModel.HaloClientSecret.Text != "")
        this.haloModel.HaloClientSecret.Text = "********";

      var defaultContactType = this.haloModel.HaloDefaultContactType.Value.toString();
      if (defaultContactType == "0")
        defaultContactType = "";

      this.haloForm.patchValue({
        haloEnable: this.haloModel.HaloEnable.Value,
        haloContactSync: this.haloModel.HaloContactSync.Value,
        haloContractSync: this.haloModel.HaloContractSync.Value,
        haloDeviceSync: this.haloModel.HaloDeviceSync.Value,
        haloClientCreate: this.haloModel.HaloClientCreate.Value,
        haloClientID: this.haloModel.HaloClientID.Text,
        haloClientSecret: this.haloModel.HaloClientSecret.Text,
        haloAuthURL: this.haloModel.HaloAuthURL.Text,
        haloURL: this.haloModel.HaloURL.Text,
        haloTenant : this.haloModel.HaloTenant.Text,
        haloDefaultContactType: this.defaultContactTypeOptions.find(i => i.value === defaultContactType).value,
      });

      

      if (this.haloModel.HaloClientID.Text != "" &&
        this.haloModel.HaloClientSecret.Text != "" &&
        this.haloModel.HaloAuthURL.Text != "" &&
        this.haloModel.HaloURL.Text != "") {
        this.configurationFilled = true;
      } else {
        this.configurationFilled = false;
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingHaloSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getDeviceTypeMappings() {
    try {
      this.loader.show();

      this.haloDeviceTypeMappingModel = null;

      const response = await this.service.getDeviceTypeMappings().toPromise();

      this.haloDeviceTypeMappingModel = response;

      this.haloDeviceTypeMappingModel.ForeignTypes.forEach(item => {
        item.DHCP = item.DHCP.toString();
      });

      this.deviceTypeOptions = [];
      this.deviceTypeOptions.push({
        label: "",
        value: "",
        selected: false
      });

      this.dhcpOptions = [];
      this.dhcpOptions.push({
        label: "ON",
        value: "ON",
        selected: false
      });

      this.dhcpOptions.push({
        label: "OFF",
        value: "OFF",
        selected: false
      });

      this.haloDeviceTypeMappingModel.Dropdowns[0].DeviceTypes.forEach((item: DeviceType) => {
        this.deviceTypeOptions.push({
          label: item.DeviceTypeCingular,
          value: item.DeviceTypeID,
          selected: item.Selected
        });
      });

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingDeviceTypeError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async deviceTypeMappingChange($event, foreignType,is_dhcp) {
    try {
      this.loader.show();
      const data = {
        ItemType: "Halo",
        Data: {
          DeviceTypeID: foreignType.DeviceTypeID,
          ForeignDeviceTypeName: foreignType.ForeignType,
          DHCP: foreignType.DHCP
        }
      };


      if (is_dhcp)
        data.Data.DHCP = $event.target.options[$event.target.options.selectedIndex].value;
      else
        data.Data.DeviceTypeID = $event.target.options[$event.target.options.selectedIndex].value;

      const response = await this.service.updateDeviceTypeMappings(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langUpdateDeviceTypeError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdateDeviceTypeError'));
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
          HaloClientID: this.haloForm.value.haloClientID,
          HaloClientSecret: this.haloForm.value.haloClientSecret,
          HaloAuthURL: this.haloForm.value.haloAuthURL,
          HaloURL: this.haloForm.value.haloURL,
          HaloTenant : this.haloForm.value.haloTenant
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
          this.toastr.error(this.translate.instant('langTestHaloSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langTestHaloSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onSubmit() {
    try {

      if (!this.haloForm.valid) {
        return;
      }

      this.loader.show();
      const data = {
        Data: {
          HaloEnable: this.haloForm.value.haloEnable,
          HaloContactSync: this.haloForm.value.haloContactSync,
          HaloContractSync: this.haloForm.value.haloContractSync,
          HaloDeviceSync: this.haloForm.value.haloDeviceSync,
          HaloClientCreate: this.haloForm.value.haloClientCreate,
          HaloClientID: this.haloForm.value.haloClientID,
          HaloClientSecret: this.haloForm.value.haloClientSecret,
          HaloAuthURL: this.haloForm.value.haloAuthURL,
          HaloURL: this.haloForm.value.haloURL,
          HaloDefaultContactType: this.haloForm.value.haloDefaultContactType,
          HaloTenant: this.haloForm.value.haloTenant
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response) {
        if (response.Success === true) {
          this.configurationFilled = true;
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSaveHaloSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSaveHaloSettingError'));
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

  public async importContracts() {
    try {
      this.loader.show();
      this.importContactResponse = "";
      const response = await this.service.imprtContracts().toPromise();

      if (response) {
        if (response.Status === true) {
          this.importContractResponse = response.Message;
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langImportContractError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportContractError'));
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
      if (response && response.Status === false) this.toastr.error(response.Message);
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
          this.paginatedSiteMappings = this.siteMappingsModel.ForeignSites.slice(0, this.itemsPerPage);
          this.filteredSiteMappingsList = this.siteMappingsModel.ForeignSites;
          this.length = this.siteMappingsModel.ForeignSites.length;
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);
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

  public onCompanyChange(event, foreignSiteID: number) {
    const index = this.siteOptions.findIndex(so => so.ForeignSiteID === foreignSiteID.toString());
    this.siteOptions[index].options = this.getSiteOptionsByClientId(event.clientId.toString());
    this.siteMappingsModel.ForeignSites[index].MappedClientID = event.clientId.toString();
    this.siteMappingsModel.ForeignSites[index].MappedClientName = event.clientName;

    this.siteMappingGroup.patchValue({
      [foreignSiteID]: {
        site: this.siteOptions[index].options[0].value
      }
    });

    this.updateSiteMapping(foreignSiteID.toString());
  }

  private updateSiteMapping(foreignSiteId: string) {
    if (this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientID === '0'
      || this.siteMappingGroup.value[foreignSiteId].site === '') {
      return;
    }
    this.loader.show();
    const data = {
      Data: {
        ForeignSiteID: foreignSiteId,
        ForeignSiteName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName,
        CompanyID: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientID,
        CompanyName: this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).MappedClientName,
        SiteID: this.siteMappingGroup.value[foreignSiteId].site,
        SiteName: this.siteMappingGroup.value[foreignSiteId].site === '0'
          ? this.siteMappingsModel.ForeignSites.find(fs => fs.ForeignSiteID === foreignSiteId).ForeignSiteName
          : this.siteMappingsModel.Sites.find(s => s.SiteID.toString() === this.siteMappingGroup.value[foreignSiteId].site).SiteName,
      }
    };

    this.service.updateSiteMapping(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.loader.hide();
      if (response && response.Success === false) this.toastr.error(response.Message);
      if (response && response.Success === true) {
        this.toastr.success(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langUpdatingSiteMappingError'));
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langUpdatingSiteMappingError'));
      throw error;
    });
  }

  public async getImportDeviceSetting() {
    try {
      this.loader.show();
      this.haloImportDeviceModel = await this.service.getImportDeviceSetting().toPromise();            
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingHaloDeviceSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onToggleIntegrationSyncDeviceDeletion(event) {
    try {
      this.loader.show();
      const data = {
        Data: {
          
        }
      };

      const response = await this.service.toggleIntegrationSyncDeviceDeletion().toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onToggleIntegrationSyncSite(event) {
    try {
      this.loader.show();
      const data = {
        ItemType: "Halo",
        Data: {}
      };

      const response = await this.service.toggleIntegrationSyncSite(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langSavingSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langSavingSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedSiteMappings = this.filteredSiteMappingsList.slice(event.first, end);
  }


  onPageLengthChange(event) {
    var value = event.currentTarget.value;
    var self = this;

    var timerInterval = null;

    var doProcess = function () {
      self.loader.show();
      setTimeout(async function () {
        self.itemsPerPage = value;
        self.paginatedSiteMappings = self.siteMappingsModel.ForeignSites.slice(0, self.itemsPerPage);
        self.numPages = (self.length % self.itemsPerPage) == 0
          ? (self.length / self.itemsPerPage)
          : (Math.floor((self.length / self.itemsPerPage)) + 1);
        self.page = 1;

        timerInterval = setInterval(function () {
          var rowCount = $('.siteMapping tr').length;
          if (rowCount >= self.itemsPerPage) {
            self.loader.hide();
            clearInterval(timerInterval);
          }
        })
      }, 500)
    }
      doProcess();
  }


  public changeFilter(config: any) {
    this.config = config;

    try {
      this.filteredSiteMappingsList = this.utilities.searchCombined(config, this.siteMappingsModel.ForeignSites);
      this.paginatedSiteMappings = this.filteredSiteMappingsList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredSiteMappingsList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

}

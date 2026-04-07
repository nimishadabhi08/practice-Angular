import { Component, OnInit } from '@angular/core';
import { NCentralHttpService } from './services/n-central-http.service';
import { NCCSettingsResponse, NCCDisableSiteSync } from './models/nccsettings-response';
import { UntypedFormGroup, UntypedFormControl, Validators, AbstractControl, UntypedFormBuilder } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { NCCSettingsUpdateRequest } from './models/nccsettings-update-request';
import { Subject, Observable } from 'rxjs';
import { takeUntil, finalize, take } from 'rxjs/operators';
import { NcentralDeviceTypeMappingsResponse } from './models/ncentral-device-type-mappings-response';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../../../core/helpers/customHelpers';
import { ModalsService } from '../../../../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../../../../core/services/modals/default-priorities.enum';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

@Component({
  selector: 'app-n-central',
  templateUrl: './n-central.component.html',
  styleUrls: ['./n-central.component.scss']
})
export class NCentralComponent implements OnInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public activeTab = 0;

  public readonly configurationForm = new UntypedFormGroup({
    NCCEnable: new UntypedFormControl(),
    NCCDelete: new UntypedFormControl(),
    NCCServer: new UntypedFormControl('', Validators.required),
    NCCUsername: new UntypedFormControl('', Validators.required),
    NCCPassword: new UntypedFormControl('', Validators.required)
  });
  importGroup: UntypedFormGroup;
  public tabs: NCCSettingsResponse['Tabs'] = [];

  public ncModel: NCCSettingsResponse;
  public importDeviceResponse: string;

  public typeMappings: NcentralDeviceTypeMappingsResponse;

  public siteMappings: any;

  public deviceTypeOptions = [];

  public companies = [];

  public sites = [];

  public dhcpOptions: any[] = [];

  public sitesByClientID: Map<number, NcentralDeviceTypeMappingsResponse['Sites']> = new Map();

  public configurationFilled: boolean = false;
  get nccDisableSiteSync(): AbstractControl { return this.importGroup.get('nccDisableSiteSync'); }
  get nccUseDiscoveredName(): AbstractControl { return this.importGroup.get('nccUseDiscoveredName'); }
  get nccDelete(): AbstractControl { return this.importGroup.get('NCCDelete'); }

  selectedDeviceImportList: any[] = [];
  selectedDeviceImportCount: number = 0;
  nCentralCustomerList: any;
  isImportInProcess: boolean = false;

  canCallDeleteNCCImportDevicesFinalDeletion: boolean = false;

  importedIDs : any[] = [];

  constructor(
    private readonly _toastr: ToastrService,
    private readonly _NCentralHttpService: NCentralHttpService,
    private fb: UntypedFormBuilder,
    private translate: TranslateService,
    private modals: ModalsService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) { }

  ngOnInit() {
    this.importGroup = this.fb.group({
      nccDisableSiteSync: [false],
      NCCDelete: [false],
      nccUseDiscoveredName:[false]
    });
    this.switchTab();

  }

  switchTab(tabIndex = 0) {
    switch (tabIndex) {
      case 0:
        this._loadConfiguration();

        break;

      case 1:
        this._getSiteMappings();

        break;

      case 2:
        this._getTypeMappings();

        break;

    }

  }

  deviceTypeMappingChange($event, foreignType, is_dhcp) {
    var data = {
      DeviceTypeID: foreignType.DeviceTypeID,
      ForeignDeviceTypeName: foreignType.ForeignType,
      DHCP: foreignType.DHCP
    };

    if (is_dhcp)
      data.DHCP = $event.target.options[$event.target.options.selectedIndex].value;
    else
      data.DeviceTypeID = $event.target.options[$event.target.options.selectedIndex].value;


    this._processRequestStatus(
      this._NCentralHttpService.updateDeviceTypeMappings(data)
    );

  }

  siteMappingChange(foreignType: any, mapValue = 'true') {
    this._processRequestStatus(
      this._NCentralHttpService.updateSiteMappings({
        'Map': mapValue,
        ForeignSiteID: +foreignType.ForeignSiteID,
        ForeignSiteName: foreignType.MappedSiteName,
        CompanyID: foreignType.MappedClientID,
        CompanyName: foreignType.MappedClientName,
        SiteID: foreignType.MappedSiteID,
        SiteName: foreignType.MappedSiteName,
      }),
      () => {
        foreignType.FAILED = false;

        switch (mapValue) {
          case 'false':
            foreignType.MappedClientID = '0';
            foreignType.MappedSiteID = undefined;

            break;
        }

      },
      () => {
        foreignType.FAILED = true;

      }
    );

  }


  public async getCustomerListForDeviceImport() {
    this.importedIDs = [];
    this.isImportInProcess = true;
    try {
      var self = this;
      this.selectedDeviceImportList = [];
      this.selectedDeviceImportCount = 0;

      const response = await this._NCentralHttpService.getNCCImportDevicesCustomers().toPromise();

      if (response.hasOwnProperty("Status") && response.Status == false) {
        this._toastr.error(this.translate.instant(response.Message));
      }
      else {
        if (response.length == 0) {
          this._toastr.error(this.translate.instant('langNoCompaniesFoundForImport'));
        }
        else {
          this.nCentralCustomerList = response;
          this.nCentralCustomerList.forEach((item: any) => {
            item.DevicesImported = false;
            item.Message = "";
            item.ProcessStatus = "";
            self.selectedDeviceImportList.push(item);
          });

          this.doImportDevice();
        }
      }
    } catch (error) {
      this.isImportInProcess = false;
      this._toastr.error(this.translate.instant('langGetNCentralCompaniesError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async doImportDevice() {

    if (this.selectedDeviceImportCount < this.selectedDeviceImportList.length) {
      const item = this.selectedDeviceImportList[this.selectedDeviceImportCount]
      item.ProcessStatus = "STARTED";
      this.importDeviceResponse = ""

      var data = {
        "ItemType": "NCC",
        "Data": {
          "CustomerID": item.CustomerID,
          "SiteID": item.SiteID,
          "ClientID": item.ClientID
        }
      }

      const response = await this._NCentralHttpService.importDevices(data).toPromise();

      if (response.Status === true) {
        item.DevicesImported = true;
        item.ProcessStatus = "COMPLETED";
        item.Message = response.Message;
        if (response.IDs) {
          for (let i = 0; i < response.IDs.length; i++) {
            this.importedIDs.push(response.IDs[i]);
          }
        }
      } else if (response.Status === false) {
        item.DevicesImported = false;
        item.Message = response.Message;
        if (this.ncModel.Tabs[3].NCCDeviceSyncDeletion.Value == true) {
          this._toastr.warning("Customer " + item.ClientID + " wasn't synced");
        }
      } else {
        this._toastr.error(this.translate.instant('langImportDeviceError'));
        console.log('response: ', response);
      }

      this.selectedDeviceImportCount++;
      this.doImportDevice();
    }
    else {
      this.isImportInProcess = false;
      this.selectedDeviceImportCount = 0;
      if (this.ncModel.Tabs[3].NCCDeviceSyncDeletion.Value == true && this.importedIDs.length > 0) {
        // Proceed
        var deleteData = {
          "ItemType": "NCC",
          "Data": {
            "IDs": this.importedIDs
          }
        }

        const response = await this._NCentralHttpService.importDevicesFinalDeletion(deleteData).toPromise();

        if (response && response.Status == false) {
          this._toastr.error(this.translate.instant('langErrorDeleteNcentralDevice'));
        }

        this.importedIDs = [];
      }

    }
  }

  //importDevices() {
  //  this._processRequestStatus(
  //    this._NCentralHttpService.importDevices(), function () {
  //    }
  //  );

  //}

  testConfiguration() {

    this.loader.show();
    this._NCentralHttpService.testConfiguration(this.configurationForm.value).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {

      this.loader.hide();
      const message = response.Message;

      if (response.Status === true || response.Status === undefined) {
        this._toastr.success(message || 'Success', '', {
          enableHtml: true,
        });

      } else {
        const html = Helpers.getMessageFromIntegrationTestingResponse(response);
        this.modals.enqueue({
          icon: 'error',
          title: "Error",
          html
        }, DefaultPriorities.INTEGRATION_TESTING_ERROR).subscribe();
      }
    }, error => {
      this.loader.hide();
      this._toastr.error('Error while testing N-Central');
      console.log(error);
    });

    //this._processRequestStatus(this._NCentralHttpService.testConfiguration(
    //  this.configurationForm.value as NCCSettingsUpdateRequest
    //));

  }

  updateConfiguration() {
    var self = this;
    this._processRequestStatus(this._NCentralHttpService.updateConfiguration(
      this.configurationForm.value as NCCSettingsUpdateRequest
    ), function () {
      self.configurationFilled = true;
    });

  }

  unmapSite(foreignType: NcentralDeviceTypeMappingsResponse['ForeignSites'][0]) {
    this.siteMappingChange(foreignType, 'false');

  }

  private _getTypeMappings() {
    this.typeMappings = null;
    this.loader.show();
    this._NCentralHttpService.getTypeMappings()
      .subscribe((mappings) => {
        this.typeMappings = mappings;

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

        mappings.Dropdowns[0].DeviceTypes.forEach((item: NcentralDeviceTypeMappingsResponse['Dropdowns']['DeviceTypes'][0]) => {
          this.deviceTypeOptions.push({
            label: item.DeviceTypeCingular,
            value: item.DeviceTypeID,
            selected: item.Selected
          });
        });

        this.loader.hide();

      }, error => {
        this._toastr.error(error.statusText);
        this.loader.hide();

      });

  }

  private _getSiteMappings() {
    this.loader.show();
    this._NCentralHttpService.getSiteMappings()
      .subscribe((mappings) => {
        this.siteMappings = mappings;

        this.companies = [];
        this.sitesByClientID = new Map();

        mappings.Dropdowns[0].Clients.forEach(item => {
          this.companies.push({
            label: item.ClientName,
            value: +item.ClientID,
            selected: item.Selected
          });
        });

        mappings.Sites.forEach(item => {
          if (!this.sitesByClientID[item.ClientID]) {
            this.sitesByClientID[item.ClientID] = [{}];

          }

          this.sitesByClientID[item.ClientID].push({
            label: item.SiteName,
            value: item.SiteID
          });

        });

        this.loader.hide();

      }, error => {
        this._toastr.error(error.statusText);
        this.loader.hide();

      });

  }

  private _processRequestStatus(request: Observable<any>, successFn = () => { }, errorFn = () => { }) {
    this.loader.show();

    request
      .subscribe(
        response => {
          const message = response.Message;

          if (response.Status === true || response.Status === undefined) {
            successFn();
            this._toastr.success(message || 'Success', '', {
              enableHtml: true,
            });

          } else {
            errorFn();
            this._toastr.error(message || 'Error');

          }

          this.loader.hide();


        },
        (error) => {
          errorFn();
          this.loader.hide();
          this._toastr.error(error.statusText);
          console.log(error);

        }
      );

  }

  private _loadConfiguration() {
    this.loader.show();
    this._NCentralHttpService.getConfiguration()
      .subscribe(
        configuration => {
          this.loader.hide();
          this.tabs = configuration.Tabs;
          this.ncModel = configuration;
          this.sharedService.setAdminSettingsTitle(configuration, "");
          if (configuration.NCCServer.Text && configuration.NCCUsername.Text && configuration.NCCPassword.Text) {
            this.configurationFilled = true;
          } else {
            this.configurationFilled = false;
          }

          this.configurationForm.patchValue({
            NCCServer: configuration.NCCServer.Text,
            NCCUsername: configuration.NCCUsername.Text,
            NCCPassword: configuration.NCCPassword.Text,
            NCCEnable: configuration.NCCEnable.Value,
            NCCDelete: this.ncModel.Tabs[3].NCCDeviceSyncDeletion.Value
          });

          var nccDisableSiteSyncResponse = false;
          try {
            nccDisableSiteSyncResponse = this.ncModel.Tabs[3].NCCDisableSiteSync.Value;
          }
          catch (e) {

          }

          var nccUseDiscoveredNameResponse = false;
          try {
            nccUseDiscoveredNameResponse = this.ncModel.Tabs[3].NCCUseDiscoveredName.Value;
          }
          catch (e) {

          }

          this.importGroup.patchValue({
            nccDisableSiteSync: nccDisableSiteSyncResponse,
            NCCDelete: this.ncModel.Tabs[3].NCCDeviceSyncDeletion.Value,
            nccUseDiscoveredName: nccUseDiscoveredNameResponse
          });
        },
        (error) => {
          this.loader.hide();
          this._toastr.error(error.statusText);

        });

  }

  updateDisableSiteSync() {
    const data = {
      ItemType: 'NCC',
      Data: {
        NCCDisableSiteSync: this.nccDisableSiteSync.value,
      }
    };
    this._NCentralHttpService.updateDisableSiteSync(data).pipe(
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

  onDeviceSyncDeletionChange(nccDeleted) {
    const data = {
      ItemType: 'NCC',
      Data: {
        NCCDelete: nccDeleted,
      }
    };

    this._NCentralHttpService.updateDeviceSyncDeletion(data).pipe(
      take(1)
    ).subscribe(response => {
      if (response && response.Status === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error(response.Message);
      }
    },
      async (err) => {
        this._toastr.error(await this.translate.get('langErrorUpdateNCCDeviceSyncDeletion').toPromise());
      });
  }

  onDeviceUseDiscoveredNameChange(nccUseDiscoveredName) {
    const data = {
      ItemType: 'NCC',
      Data: {
        NCCUseDiscoveredName: nccUseDiscoveredName,
      }
    };

    this._NCentralHttpService.updatenccUseDiscoveredName(data).pipe(
      take(1)
    ).subscribe(response => {
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
      } else {
        this._toastr.error(response.Message);
      }
    },
      async (err) => {
        this._toastr.error(await this.translate.get('langErrorUpdateNCCUseDiscoveredName').toPromise());
      });
  }
}

import { Component, OnInit, ViewEncapsulation, ViewChild, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { LicensingService } from './service/licensing.service';
import { ToastrService } from 'ngx-toastr';
import { LicensingModel } from './models/response/licensing.model';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { CheckUsageModal } from './components/check-usage-modal/check-usage-modal.component';
import { Table } from 'primeng/table';
import { PrintListModalComponent } from '../../../../shared/print-list/print-list.component';
import { Utilities } from '../../../../services/utilities';
import { SharedService } from '../../../../shared/shared.service';
import { AppConfig } from '../../../../app.config';
import { LoaderService } from '../../../../components/loader/loader.service';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { interval, Subscription } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { setTime } from 'ngx-bootstrap/chronos/utils/date-setters';

declare let $: any;

@Component({
  selector: 'app-licensing-and-updates',
  templateUrl: './licensing-and-updates.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class LicensingAndUpdatesComponent implements OnInit, OnDestroy {
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('printListModal') printListModal: PrintListModalComponent;
  @ViewChild('checkUsageModal') public checkUsageModal: CheckUsageModal;
  public licensingModel: LicensingModel;
  public licensingGroup: UntypedFormGroup;
  public updatesGroup: UntypedFormGroup;
  public licenseFiles: File[] = [];
  public displayTestCustomerIdResponse: boolean;
  public customerIdResponseMessage: string;
  public updateAvailable: boolean;
  public updateStep1Text: string;
  public updateStep2Text: string;

  public updateNumber: string;
  public updateDownloadURL: string;
  public updateStep1ErrorMessage: string;
  public restoreConfigMessage: string;
  public restoreSuccess: boolean;
  public updateErrorMessage: string;
  public release: string = "";
  isUpgradeProcessing: boolean = false;

  // Table related variables
  objectList: any;
  cols: any[];
  selectedColumns: any[];
  columns: Array<any> = [
    { field: 'itemType', header: 'Item Type', name: 'itemType', sort: 'asc', selected: true },
    { field: 'subType', header: 'Sub Type', name: 'subType', sort: 'asc', selected: true },
    { field: 'description', header: 'Description', name: 'description', sort: 'asc', selected: true },
  ];
  paginatedObjectList: any;
  itemsPerPage: number = 25;
  selectedObjects: any[];
  filteredObjectList: any;
  page: number = 1;
  startPage: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' }
  };
  numPages: number = 1;
  length: number = 0;
  perPageList: any = [10, 25, 50, 100];

  updateType: string;
  upgradeLogs: any;
  canShowRefreshButton: boolean;

  get customerId(): AbstractControl { return this.licensingGroup.get('customerId'); }

  updateProcessSubscription: Subscription;

  @ViewChild('upgradeLogsModal', { static: true }) public upgradeLogsModal: ModalDirective;

  constructor(
    private _service: LicensingService,
    private _toastr: ToastrService,
    private _fb: UntypedFormBuilder,
    private _utilities: Utilities,
    private _sharedService: SharedService,
    private _config: AppConfig,
    private loader: LoaderService,
    private cdref: ChangeDetectorRef,
    private translate: TranslateService
  ) {
    this.getLicensing();
    this.selectedColumns = this.columns.filter(col => col.selected === true);
    this.itemsPerPage = this._sharedService.itemsPerPage;
  }

  ngOnInit() {
    this.licensingGroup = this._fb.group({
      automateLicensing: [false],
      customerId: ['', [Validators.required]]
    });

    this.updatesGroup = this._fb.group({
      getUpdates: [false]
    });
  }

  private async getLicensing() {
    try {
      this.loader.show();
      const response = await this._service.getLicensing().toPromise();

      if (response) {
        this.licensingModel = response;
        //this.licensingModel.NewUpgradeFound = true;
        if (this.licensingModel.NewUpgradeFound == false) {
          this.updateStep1ErrorMessage = this.licensingModel.NewUpgradeMessage;
        }

        this._sharedService.setAdminSettingsTitle(response, this.translate.instant('langLicensingUpdates'));
        this.licensingGroup.patchValue({
          automateLicensing: this.licensingModel.Tabs[0].AutoUpdateLicense.Value,
          customerId: this.licensingModel.Tabs[0].CustomerID.Text
        });

        this.updatesGroup.patchValue({
          getUpdates: this.licensingModel.Tabs[1].UpdateNotice.Value
        });

        if (this.licensingModel.Tabs[0].LicenseFile.File) {
          this.licenseFiles.push(
            new File([this.licensingModel.Tabs[0].LicenseFile.File], this.licensingModel.Tabs[0].LicenseFile.FileName)
          );
        }
      } else {
        this._toastr.error('Error while getting Licensing & Updates');
      }

    } catch (error) {
      this._toastr.error('Error while getting Licensing & Updates');
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async onUpload(event) {
    try {
      const file = event.files[0];

      const formData: FormData = new FormData();
      formData.append('file', file, file.name);

      const response = await this._service.uploadLicenseFile(formData).toPromise();

      if (response.Success === true) {
        this._toastr.success(response.Message);
        this.getLicensing();
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while uploading file');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while uploading file');
      throw error;
    }
  }

  public onAutomateLicensingChange(event) {
    this.licensingGroup.patchValue({
      automateLicensing: event.checked
    });
  }

  public async onGetUpdatesChange(event) {
    this.updatesGroup.patchValue({
      getUpdates: event.checked
    });

    try {
      this.loader.show();

      const data = {
        Data: {
          UpdateNotice: this.updatesGroup.value.getUpdates
        }
      };

      const response = await this._service.changeGetUpdates(data).toPromise();

      if (response.Status === true) {
        this._toastr.success(response.Message, null, { enableHtml: true });
      } else if (response.Status === false) {
        this._toastr.error(response.Message, null, { enableHtml: true });
      } else {
        this._toastr.error('Error while changing Get Updates');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while changing Get Updates');
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async checkUsage() {
    try {
      this.loader.show();

      const data = {
        Data: {
          LicenseCount: this.licensingModel.Tabs.find(t => t.Title === 'Licensing').Users.Text
        }
      };

      const response = await this._service.checkUsage(data).toPromise();

      if (response) {
        this.checkUsageModal.show(response);
      }

    } catch (error) {
      this._toastr.error('Error while getting usage');
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async testCustomerId() {
    try {
      this.displayTestCustomerIdResponse = false;
      this.customerIdResponseMessage = '';
      this.loader.show();

      const data = {
        Data: {
          CustomerID: this.licensingGroup.value.customerId
        }
      };

      const response = await this._service.testCustomerId(data).toPromise();

      if (response.Status === true) {
        this.displayTestCustomerIdResponse = true;
        this.customerIdResponseMessage = response.Message;
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error(response.Message);
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while testing Customer ID');
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async updateSettings() {
    try {
      this.loader.show();

      const data = {
        Data: {
          CustomerID: this.licensingGroup.value.customerId,
          AutoUpdateLicense: this.licensingGroup.value.automateLicensing
        }
      };

      const response = await this._service.updateSettings(data).toPromise();

      if (response.Status === true) {
        this._toastr.success(response.Message);
      } else if (response.Status === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while updating the settings');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while updating the settings');
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async checkForUpdates() {
    try {
      this.restoreConfigMessage = '';
      this.loader.show();
      this.isUpgradeProcessing = false;
      const data = {
        Data: {
          CustomerID: this.licensingGroup.value.customerId,
          UpdateType: 'Prod'
        }
      };

      const response = await this._service.checkForUpdates(data).toPromise();
      if (response.Success === true) {
        if (this.licensingModel.NewUpgradeFound == false) {
          this.updateStep1ErrorMessage = this.licensingModel.NewUpgradeMessage;
        }
        else {
          if (response.Release)
            this.release = response.Release;

          if (response.Updates) {
            if (response.Updates.hasOwnProperty("CheckUpdates")) {
              this.updateStep1ErrorMessage = response.Updates.CheckUpdates;
            }
            else if (response.Updates.hasOwnProperty('Error')) {
              this.updateStep1ErrorMessage = response.Updates.Error;
            }
            else {
              if (response.Updates.length > 0) {
                this.updateAvailable = true;
              }
              else {
                this.updateAvailable = false;
                this.updateStep1ErrorMessage = response.Message;
              }

              this._toastr.info(response.Message, '', { timeOut: 10000 });

              this.updateStep1Text = response.UpdateStep1Text;
              this.updateNumber = response.Release;
              this.updateDownloadURL = response.DownloadURL;
              this.updateType = response.UpdateType;
              this.objectList = response.Updates;
              this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
              this.filteredObjectList = this.objectList;
              this.length = parseInt(this.objectList.length);
              this.numPages = (this.length % this.itemsPerPage) == 0
                ? (this.length / this.itemsPerPage)
                : (Math.floor((this.length / this.itemsPerPage)) + 1);
            }
          } else {
            this._toastr.info(response.Message, '', { timeOut: 10000 });
            this.updateAvailable = false;
            this.updateStep1Text = '';
            this.updateNumber = '';
            this.updateDownloadURL = response.DownloadURL;
            this.updateType = '';
            this.objectList = null;
            this.paginatedObjectList = null;
            this.filteredObjectList = null;
            this.length = 0;
            this.numPages = 1;
            this.updateStep2();
          }
        }

      } else if (response.Success === false) {
        this.updateErrorMessage = response.Message;
      } else {
        this._toastr.error('Error while checking updates');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while checking updates');
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async checkForBetaUpdates() {
    try {
      this.restoreConfigMessage = '';
      this.loader.show();

      const data = {
        Data: {
          CustomerID: this.licensingGroup.value.customerId,
          UpdateType: 'Beta'
        }
      };

      const response = await this._service.checkForUpdates(data).toPromise();

      if (response.Success === true) {
        if (response.Updates) {
          if (response.Updates.hasOwnProperty("CheckUpdates")) {
            this.updateStep1ErrorMessage = response.Updates.CheckUpdates;
          }
          else if (response.Updates.hasOwnProperty('Error')) {
            this.updateStep1ErrorMessage = response.Updates.Error;
          }
          else {

            if (response.Updates.length > 0) {
              this.updateAvailable = true;
            }
            else {
              this.updateAvailable = false;
              this.updateStep1ErrorMessage = response.Message;
            }

            this._toastr.info(response.Message);
            this.updateStep1Text = response.UpdateStep1Text;
            this.updateNumber = response.Message.split(' ')[1];
            this.updateDownloadURL = response.DownloadURL;
            this.updateType = response.UpdateType;
            this.objectList = response.Updates;
            this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
            this.filteredObjectList = this.objectList;
            this.length = parseInt(this.objectList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);
          }
        } else {
          this._toastr.info(response.Message);
          this.updateAvailable = false;
          this.updateStep1Text = '';
          this.updateNumber = '';
          this.updateDownloadURL = response.DownloadURL;
          this.updateType = '';
          this.objectList = [];
          this.paginatedObjectList = [];
          this.filteredObjectList = [];
          this.length = 0;
          this.numPages = 1;
          this.updateStep2();
        }

      } else if (response.Success === false) {
        //this._toastr.error(response.Message, '', { timeOut: 5000 });
        this.updateErrorMessage = response.Message;
      } else {
        this._toastr.error('Error while checking updates');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while checking updates');
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public restorePreviousVersion() {
    Swal.fire({
      icon: 'warning',
	  //ITP3-9987
      //html: 'Are you sure you want to restore previous version?',
      //confirmButtonText: 'Restore',
      html: 'Login to your Portal Server. Restoration is now done via Powershell.exe c:\\inetpub\\PortalUpgrade.ps1',
      showCancelButton: true,
	  showConfirmButton: false,
    }).then(async (result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
        try {
          this.loader.show();

          const data = {
            Data: {
              Restore: 1
            }
          };

          const response = await this._service.restorePreviousVersion(data).toPromise();

          if (response.Success === true) {
            this.restoreConfigMessage = response.Message;
            this.restoreSuccess = true;
          } else if (response.Success === false) {
            this.restoreConfigMessage = response.Message;
            this.restoreSuccess = false;
          } else {
            this._toastr.error('Error while restoring to previous version');
            console.log('response: ', response);
          }

        } catch (error) {
          this._toastr.error('Error while restoring to previous version');
          throw error;
        } finally {
          this.loader.hide();
        }
      }
    })

  }

  public async updateStep1() {
    try {
      this.loader.show();

      const data = {
        Data: {
          Backup: 1,
          CustomerID: this.licensingGroup.value.customerId,
          UpdateType: this.updateType
        }
      };

      const response = await this._service.updateStep1(data).toPromise();

      if (response.Success === true) {
        this._toastr.info(response.Message, null, { enableHtml: true, timeOut: 30000 });

        this.updateStep1Text = '';
        this.updateStep2Text = response.UpdateStep2Text;
        if (this.licensingModel.NewUpgradeFound == true) {
          this.isUpgradeProcessing = true;
          this.startUpgradCheckTimer();
          this.upgradeLogsModal.show();
        }
        else {
          this.updateStep2();
        }
      } else if (response.Success === false) {
        this.updateStep1ErrorMessage = response.Message;
      } else {
        this._toastr.error('Error while executing Step 1');
        console.log('response: ', response);
      }

    } catch (error) {
      this._toastr.error('Error while executing Step 1');
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async updateStep2() {
    try {
      this.loader.show();

      const data = {
        Data: {
          Upgrade: 1,
          CustomerID: this.licensingGroup.value.customerId,
          UpdateType: this.updateType
        }
      };

      const response = await this._service.updateStep2(data).toPromise();

      if (response.Success === true) {
        this.updateStep2Text = '';
        this.updateAvailable = false;
        this.updateStep1Text = '';
        this.updateDownloadURL = '';
        this.objectList = [];
        this.paginatedObjectList = [];
        this.filteredObjectList = [];
        this.length = 0;
        this.numPages = 1;

        this._toastr.success(response.Message, null, { timeOut: 5000 });

        if (this.licensingModel.NewUpgradeFound == true) {
          this.isUpgradeProcessing = true;
          this.startUpgradCheckTimer();
        }


      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      }

    } catch (error) {
      this._toastr.error('Error while executing Step 2');
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }

    return false;
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredObjectList = this._utilities.searchCombined(config, this.objectList);
      this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredObjectList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      this._toastr.error('Error while changing filter.');
      throw err;
    }
  }

  printList() {
    this._utilities.printList();
  }

  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);

    const onlyInA = this.columns.filter(this._utilities.comparer(this.selectedColumns));
    const onlyInB = this.selectedColumns.filter(this._utilities.comparer(this.columns));

    const result = onlyInA.concat(onlyInB);
    result.filter(x => {
      if (x.selected) x.selected = false;
      columns.push(x);
    });

    localStorage.setItem('SelectedLicensingColumns', JSON.stringify(columns));
  }

  changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredObjectList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  upgradeLicence() {
    var self = this;
    var url = window.location.origin + '/api/ps/upgrade'
    $.ajax({
      async: false,
      type: "GET",
      url: url,
      contentType: "text/html",
      success: function (data) {
        if (data) {
          return data;
        }
      },
      error: function (response) {
        console.log(response);
      }
    });

    return "";
  }

  startUpgradCheckTimer() {
    this.updateProcessSubscription = interval(3000) // Repeat every 3 seconds
      .pipe(
        switchMap(() => this._service.readUpgradeLogs()) // Switch to new observable on every interval
      )
      .subscribe(data => {
        try {
          if (data) {
            this.upgradeLogs = data;
            this.cdref.detectChanges();
            setTimeout(function () {
              var upgradeLogs = document.getElementsByClassName('upgradeLogs');
              upgradeLogs[0].scrollTop = upgradeLogs[0].scrollHeight;
            }, 200);
            if (data && data.indexOf("Success!") >= 0) {
              this.updateProcessSubscription.unsubscribe();
              this.canShowRefreshButton = true;
              this._toastr.success("Code has been updated.", null, { timeOut: 5000 });
              //this.getLicensing();
            }
          }
        }
        catch (e) {
          //this.updateProcessSubscription.unsubscribe();
        }
      });
  }

  refresh() {
    sessionStorage.clear();
    window.location.reload();
  }

  ngOnDestroy() {
    if (this.updateProcessSubscription)
      this.updateProcessSubscription.unsubscribe();
  }

  close() {
    this.upgradeLogsModal.hide();
  }

}

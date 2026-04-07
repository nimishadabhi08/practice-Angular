import { Component, Input, ViewChild, OnInit, EventEmitter, ElementRef, Output, ViewEncapsulation } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { CompanyDashboardService } from '../company-dashboard.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { AppConfig } from '../../../app.config';
import { Subscription } from 'rxjs';
import { PassportalIntegrationService } from './service/passportal-integration.service';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from '../../../services/utilities';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  selector: 'company-passportal-integration',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './passportal-integration.template.html',
  encapsulation: ViewEncapsulation.None
})

export class PassportalIntegration implements OnInit {

  @ViewChild('passportalIntegrationModalUI', { static: true }) public passportalIntegrationModal: ModalDirective;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;

  ClientID: string = "";
  loading: boolean = false;
  passportalAccounts: any[] = [];
  passportalIntegrationSetting: any;
  ForeignClientID: string = "";

  rows: Array<any> = [];
  columns: Array<any> = [
    { field: 'AccountType', header: 'Account Type', name: 'AccountType', selected: true },
    { field: 'AccountName', header: 'Account', name: 'AccountName', sort: 'asc', selected: true },
    { field: 'WebSite', header: 'WebSite', name: 'WebSite', selected: true },
    { field: 'Notes', header: 'Notes', name: 'Notes', selected: true },
    { field: 'Description', header: 'Description', name: 'Description', selected: true }
  ];
  perPageList: any = [10, 25, 50, 100];
  page: number = 1;
  itemsPerPage: number = 10;
  maxSize: number = 5;
  numPages: number = 1;
  length: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['contact-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any = [];
  cols: any[];
  paginatedPassportalAccountsList: any;
  filteredPassportalAccountsList: any;

  private paramsSub: Subscription;

  constructor(
    _config: AppConfig,
    private storageManager: LocalStoreManager,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private service: PassportalIntegrationService,
    private router: Router,
    private utilities: Utilities,
    private route: ActivatedRoute,
    private loader: LoaderService,
    private translate: TranslateService
  ) {

    this.paramsSub = route.params.subscribe(params => {
      this.ClientID = params['id'] ? params['id'] : ""
    })

    this.cols = this.columns;
    this.itemsPerPage = sharedService.itemsPerPage;

  }

  ngOnInit() {
  }

  getPassportalMSPCustomerIntegrationSettings() {
    this.passportalAccounts = [];
    this.loader.show();
    this.service.getPassportalMSPCustomerIntegrationSettings(this.ClientID)
      .subscribe(response => {
        this.passportalIntegrationSetting = response;
        this.passportalAccounts = response.PassportalAccounts;
        this.loader.hide();
        this.paginatedPassportalAccountsList = this.passportalAccounts.slice(0, this.itemsPerPage);
        this.filteredPassportalAccountsList = this.passportalAccounts;
        this.length = this.passportalAccounts.length;
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);

      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  public changePage(event, config) {
    // let start = (page.page - 1) * page.itemsPerPage;
    // let end = page.itemsPerPage > -1 ? (start + page.itemsPerPage) : data.length;
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedPassportalAccountsList = this.paginatedPassportalAccountsList.slice(event.first, end);
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredPassportalAccountsList = Object.assign([], this.filteredPassportalAccountsList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredPassportalAccountsList = Object.assign([], this.filteredPassportalAccountsList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedPassportalAccountsList = this.filteredPassportalAccountsList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredPassportalAccountsList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredPassportalAccountsList = this.utilities.searchCombined(config, this.passportalAccounts);
      this.paginatedPassportalAccountsList = this.filteredPassportalAccountsList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredPassportalAccountsList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage) : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  public onChangeTable(config: any, page: any = { page: this.page, itemsPerPage: this.itemsPerPage }): any {
    if (config.filtering) {
      Object.assign(this.config.filtering, config.filtering);
    }

    if (config.sorting) {
      Object.assign(this.config.sorting, config.sorting);
    }
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedPassportalAccountsList = this.filteredPassportalAccountsList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  detail(record) {
    this.router.navigate(['app/accounts/' + record.ClientID + '/' + record.AccountID]);
  }

  printList() {
    this.utilities.printList();
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('IpNetworks.csv');
  }

  public async enableDisableSync(PP) {
    try {
      this.loader.show();
      const data = {
        ItemType: "PPEnableDisableSync",
        Data: {
          PP: PP,
          ClientID: this.ClientID,
          ForeignClientID: this.ForeignClientID,
          Company: this.passportalIntegrationSetting.ClientName,
        }
      };

      const response = await this.service.updatePassportalMSPCustomerSettings(data).toPromise();

      if (response.Success === true || response.Status === true) {
        this.toastr.success(this.translate.instant('langSuccess'));
        this.service.getPassportalMSPCustomerIntegrationSettings(this.ClientID)
          .subscribe(responseSetting => {
            this.passportalIntegrationSetting = responseSetting;
            this.passportalAccounts = responseSetting.PassportalAccounts;
            this.loader.hide();
            this.paginatedPassportalAccountsList = this.passportalAccounts.slice(0, this.itemsPerPage);
            this.filteredPassportalAccountsList = this.passportalAccounts;
            this.length = this.passportalAccounts.length;
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);

            if (PP == 1) {
              this.passportalIntegrationSetting.PPEnableDisableSyncButtonDisplay = true;
              if (this.passportalIntegrationSetting.ForeignClientID) {
                this.passportalIntegrationSetting.PassportalAccountsDisplay = true;
                this.passportalIntegrationSetting.PPResyncPasswordsButtonDisplay = true;
              }
              else {
                this.passportalIntegrationSetting.PassportalAccountsDisplay = false;
                this.passportalIntegrationSetting.PPResyncPasswordsButtonDisplay = true;
              }
              this.passportalIntegrationSetting.PPCheckCompanyButtonDisplay = false;
            }
            
          }, error => {
            console.log('error: ', error);
            this.loader.hide();
          });
      } else if (response.Success === false) {
        this.toastr.error(response.Message, '', {
          timeOut: 400
        });
      } else {
        this.toastr.error(this.translate.instant('langUpdateSettingError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdateSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async checkCompany() {
    try {
      this.loader.show();
      const data = {
        Data: {
          Company: this.passportalIntegrationSetting.ClientName,
          EnableButtonDisplay: true
        }
      };

      const response = await this.service.checkCompany(data).toPromise();

      if (response) {
        if (response.Success === true) {

          this.service.getPassportalMSPCustomerIntegrationSettings(this.ClientID)
            .subscribe(responseSetting => {
              this.passportalIntegrationSetting = responseSetting;
              this.passportalAccounts = responseSetting.PassportalAccounts;
              this.loader.hide();
              this.paginatedPassportalAccountsList = this.passportalAccounts.slice(0, this.itemsPerPage);
              this.filteredPassportalAccountsList = this.passportalAccounts;
              this.length = this.passportalAccounts.length;
              this.numPages = (this.length % this.itemsPerPage) == 0
                ? (this.length / this.itemsPerPage)
                : (Math.floor((this.length / this.itemsPerPage)) + 1);

              this.passportalIntegrationSetting.PPEnableDisableSyncButtonDisplay = true;

              this.ForeignClientID = response.ForeignClientID;

              if (this.passportalIntegrationSetting.ForeignClientID) {
                this.passportalIntegrationSetting.PassportalAccountsDisplay = true;
                this.passportalIntegrationSetting.PPResyncPasswordsButtonDisplay = true;
              }
              else {
                this.passportalIntegrationSetting.PassportalAccountsDisplay = false;
                this.passportalIntegrationSetting.PPResyncPasswordsButtonDisplay = false;
              }
              this.passportalIntegrationSetting.PPCheckCompanyButtonDisplay = false;
              
              this.passportalIntegrationSetting.PPEnableDisableSyncButtonText = response.PPEnableDisableSyncButtonText;
            }, error => {
              console.log('error: ', error);
              this.loader.hide();
            });

          this.toastr.success(this.translate.instant('langSuccess'));
        } else if (response.Success === false) {
          this.toastr.error(response.Message, '', {
            timeOut: 4000
          });
        } else {
          this.toastr.error(this.translate.instant('langUpdateSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdateSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async resyncPasswords() {
    try {
      this.loader.show();
      const data = {
        Data: {
          ClientID: this.ClientID
        }
      };

      const response = await this.service.resyncPasswords(data).toPromise();

      if (response.Status === true) {
        this.toastr.success(response.Message);
      } else if (response.Success === false) {
        this.toastr.error(response.Message, '', {
          timeOut: 4000
        });
      } else {
        this.toastr.error(this.translate.instant('langResyncAllPassError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langResyncAllPassError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  show(ClientID: any): void {
    this.ClientID = ClientID;
    this.passportalIntegrationModal.show();
    this.getPassportalMSPCustomerIntegrationSettings();
  }
  public onHide() {
    this.passportalIntegrationModal.hide();
  }
}

import { Component, OnInit, HostBinding, ViewEncapsulation, ViewChild, ChangeDetectorRef, OnDestroy, AfterViewChecked, ElementRef, Injector, AfterViewInit } from '@angular/core';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, Subject, Subscription } from 'rxjs';
import { User } from '../../login/login.model';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { ServicesService } from './services.service';
import { KEYS } from '../../services/keys';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { AccessListModalComponent } from '../../shared/access-list/access-list.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { DateFormatService } from '../../services/date-format.service';
import { TranslateService } from '@ngx-translate/core';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { take } from 'rxjs/operators';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../../portal/base-classes/portal-listing-base';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import { AddEditServiceComponent } from './add-edit-service/add-edit-service.component';
import { ColumnTypesEnum, servicesColumns } from '../../portal/utils/datagrid-columns';
import Swal from 'sweetalert2';
declare let moment: any;

@Component({
  selector: 'app-services',
  templateUrl: './services.component.html',
  styleUrls: ['./../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ServicesComponent extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  moment = moment;
  @ViewChild('addEditServiceModal', { static: true }) addEditServiceModal: AddEditServiceComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @HostBinding('class') classes = 'account-page';
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;

  private paramsSub: Subscription;
  user = new User();
  serviceResponse: any;
  serviceList: any;
  serviceId = null;
  filteredServiceList: any;
  paginatedServiceList: any;
  optionHTML = 'Manage';
  rows: Array<any> = [];
  columns: Array<any> = servicesColumns;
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
  ClientID: number;
  queryprms: any;
  current_user: any;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;

  hideDescription: boolean = false;
  language: string = "en";
  public isPrintReport: boolean = false;
  datagridQueryParams: any;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  sortData: any;

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private servicesService: ServicesService,
    protected utilities: Utilities,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    private currentCompanyService: CurrentCompanyService,
    private _dateFormatService: DateFormatService,
    private sidebarService: SidebarService,
    public injector: Injector) {
    super(injector);
    this.getDateTimeFormat();
    this.queryprms = '';
    this.paramsSub = route.params.subscribe(params => {
      this.serviceId = params['id'];

      if (this.current_user && this.current_user.Language) {
        this.language = this.current_user.Language.toLowerCase();
      }


      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }
      this.paramsSub = this.route.queryParams
        // tslint:disable-next-line: no-shadowed-variable
        .subscribe(params => {
          if (params.Search) {
            this.config.filtering.filterString = params.Search
          }
          if (Object.keys(params).length == 0) {
            this.queryprms = ""
          }
          if (params.SiteID) {
            this.queryprms = `${'&SiteID='}${params['SiteID']}`;
          }
          if (params.Expire) {
            this.queryprms = `${'&Expire='}${params['Expire']}`;
          }
          if (params.O) {
            this.queryprms = `${'&O='}${params['O']}`;
          }
          if (params.New) {
            this.queryprms = `${'&New='}${params['New']}`;
          }
          if (params.FollowUp) {
            this.queryprms = `${'&FollowUp='}${params['FollowUp']}`;
          }
          if (params.Date) {
            this.queryprms += `&date=${params['Date']}`;
          }
          if (params.UserID) {
            this.queryprms += `&userid=${params['UserID']}`;
          }
          if (params.Scoreboard) {
            this.queryprms += `&Scoreboard=${params['Scoreboard']}`;
          }
          if (params.Query) {
            this.queryprms += `&Query=${params['Query']}`;
          }

          this.datagridQueryParams = this.getDatagridQueryParams(this.router);

          this.hideDescription = localStorage.getItem('hideHelp') ? true : false
          this.getServiceList();
        });

    });

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Services);
    this.prepareColumns();

    this.itemsPerPage = this.sharedService.itemsPerPage;
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  iconHTML = (icon = 'fi flaticon-server') => '<i class=\'fa ' + icon + '\'></i>  &nbsp;';
  ipICON = (icon = 'fa fa-link') => '<i class=\'fa rotate-90 ' + icon + '\'></i> ';

  getServiceList() {
    this.loader.show();
    if (this.dataTable) {
      if (!this.dataTable.sortField) {
        let obs: Observable<any> = null;

        if (this.datagridQueryParams && this.datagridQueryParams.TypeIDs && this.datagridQueryParams.Type) {
          const { Type, TypeIDs } = this.datagridQueryParams;
          obs = this.sharedService.getFilteredList('ServiceList', 'TypeIDs', TypeIDs);
        }
        else {
          obs = this.servicesService.getServiceList(this.serviceId, this.ClientID, this.queryprms);
        }

        obs.subscribe(response => {
          if (response && response.AccessDenied == true) {
            var accessDeniedHtml = "<p class='mb-0'>" + response.Message + "</p>";

            if (response.AccessErrorAdminNotes)
              accessDeniedHtml += "<p class='mb-0 mt-1'>" + response.AccessErrorAdminNotes + "</p>"

            this.toastr.error(accessDeniedHtml,
              '', {
              enableHtml: true,
              timeOut: 5000,
            });
            this.loader.hide();
            return;
          }
          this.serviceResponse = response;
          this.serviceList = response.dataGrid;
          this.serviceList.map((col) => {

            col.ip = (col.ip) ? (this.ipICON() + col.ip) : '';
            col.optionHTML = this.optionHTML;
            col.type = this.iconHTML(col.img) + (col.deviceType ? col.deviceType : '');
            col.inout = col.inout == null ? true : col.inout;

          });

          this.serviceList = this.sortDefault(this.selectedColumns, this.serviceList);

          // Set items per page and selection based on the response
          const { itemsPerPage, itemsPerPageSelection } = this.parseDefaultItemsPerPage(response);
          this.itemsPerPage = itemsPerPage;
          this.itemsPerPageSelection = itemsPerPageSelection;
          this.lastItemsPerPage = itemsPerPage;

          if (this.paginator)
            this.paginator.changePage(0);

          // In case selection does not exist, add the option to the itemsPerPage
          // This case shouldn't happen, but if it does we can support showing any value here.
          if (this.perPageList.find(p => p.toString() === this.itemsPerPageSelection) === undefined) {
            this.perPageList.push(this.itemsPerPage);
          }

          this.paginatedServiceList = this.serviceList.slice(0, this.itemsPerPage);
          this.filteredServiceList = this.serviceList;
          this.length = parseInt(this.serviceList.length);
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          if (this.config.filtering.filterString) {
            this.filter.nativeElement.value = this.config.filtering.filterString;
            this.changeFilter(this.config);
          }




          if (this.sortData) {
            this.dataTable.sortField = this.sortData['field'];
            this.dataTable.sortOrder = this.sortData['sortType'] == 'Asc' ? 1 : -1;
            this.changeSort();
          }

          this.loader.hide();
          this.cdref.detectChanges();
        }, error => {
          this.loader.hide();
          throw error;
        });
      }
    }
  }

  ngOnInit(): void {
    this.selectedColumns = this.columns.filter(col => col.selected === true);
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this.cdref.detectChanges();
  }

  ngOnDestroy() {
    this.paramsSub.unsubscribe();
  }

  public changePage(event, config) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);

    if (this.filteredServiceList)
       this.paginatedServiceList = this.filteredServiceList.slice(event.first, end);
  }

  public changeSort(event?): any {
    if (this.dataTable.sortField) {
      var sortField = this.dataTable.sortField;
      if (!this.sortData) {
        this.sortData = {};
      }
      if (this.dataTable.sortOrder === 1) {
          this.sortData['sortType'] = 'Asc';
          this.sortData['field'] = sortField;

        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Services, this.sortData);
        this.filteredServiceList = Object.assign([], this.filteredServiceList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
          this.sortData['sortType'] = 'DESC';
          this.sortData['field'] = sortField;

        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Services, this.sortData);
        this.filteredServiceList = Object.assign([], this.filteredServiceList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedServiceList = this.filteredServiceList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredServiceList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredServiceList = this.utilities.searchCombined(config, this.serviceList);
      this.paginatedServiceList = this.filteredServiceList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredServiceList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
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
    var value = event.currentTarget.value;
    var self = this;

    var timerInterval = null;

    var doProcess = function () {
      self.loader.show();
      setTimeout(async function () {
        await self.saveDefaultItemsPerPage(value, ObjectType.Service);

        if (value == "All")
          self.itemsPerPage = self.serviceList.length;
        else
          self.itemsPerPage = value;
        self.paginatedServiceList = self.serviceList.slice(0, self.itemsPerPage);
        self.numPages = (self.length % self.itemsPerPage) == 0
          ? (self.length / self.itemsPerPage)
          : (Math.floor((self.length / self.itemsPerPage)) + 1);
        self.page = 1;

        self.loader.hide();

        timerInterval = setInterval(function () {
          var rowCount = $('.ui-table-tbody tr').length;
          if (rowCount >= self.itemsPerPage) {
            clearInterval(timerInterval);
          }
        })
      }, 500)
    }

    if (value == "All") {
      Swal.fire({
        icon: 'info',
        html: 'You are trying to load <b>All</b> items which can affect the loading performance.',
        confirmButtonText: 'Ok',
      }).then((result) => {
        /* Read more about isConfirmed, isDenied below */
        if (result.isConfirmed) {
          doProcess();
        }
      })
    }
    else {
      doProcess();
    }
  }

  onCellClick(record) {
    const obj = {
      clientID: record.ClientID,
      deviceID: record.ID,
      page: 'list'
    };

    // this.addEditServiceModal.show(obj);
  }

  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });

    for (const col of this.columns) {
      if (!this.selectedColumns.find(c => c.field === col.field)) {
        col.selected = false;
      }
      else {
        col.selected = true;
      }
    }

    const columns = Object.assign([], this.columns);
    this.saveColumns(ColumnTypesEnum.Services, columns);
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Services.csv');
  }

  detail(event, record) {
    if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
      if (record.ClientID && record.ID) {
        let objectType = '';

        switch (record.ObjectType) {
          case 'Device':
            objectType = 'devices';
            break;
          case 'ConfigObject':
          case 'Configuration':
            objectType = 'configurations';
            break;
          default:
            objectType = 'devices';
            break;
        }

        this.currentCompanyService.setCurrentCompany(record.ClientID, record.ClientName)
          .pipe(take(1))
          .subscribe(() => {
            this.router.navigate([`/app/${objectType}/${record.ClientID}/${record.ID}`]);
          }
          );
      }
    }
  }

  type(record) {
    this.router.navigate([`/app/devices/${record.DeviceTypeID}`]);
  }

  accessList() {
    const obj = {
      type: 'Device',
      itemID: null,
      clientID: this.ClientID
    };
    this.accessListModalComponent.show(obj);
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  hideHelp() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideDescription = true
            localStorage.setItem('hideHelp', 'true');
            this.toastr.clear();
            this.toastr.success(this.translate.instant('langEnableHelp'), '', {
              positionClass: 'toast-top-left',
              timeOut: 5000
            })
          } else {
            this.hideDescription = false;
            localStorage.removeItem('hideHelp')
          }
        }
      })
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Services, this.columns);
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  public printReport(): void {
    this.isPrintReport = !this.isPrintReport;
  }

  public onPrintReport(): void {

  }

  onColumnReorder(event: any) {
    const orderedColumns = event.columns;
    // Update order property in columns
    for (let order = 0; order < orderedColumns.length; order++) {
      const element = orderedColumns[order];
      element.order = order + 1;
    }

    // Save into database
    this.selectedColumns = orderedColumns;

    for (const col of this.columns) {
      if (this.selectedColumns.find(c => c.field === col.field)) {
        col.selected = true;
      }
      else {
        col.selected = false;
      }
    }

    this.saveColumns(ColumnTypesEnum.Services, this.columns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
}


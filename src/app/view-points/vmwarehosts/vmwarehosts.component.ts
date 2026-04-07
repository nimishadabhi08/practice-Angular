import {
  Component,
  OnInit, ViewChild, ElementRef, ChangeDetectorRef, Injector, ViewEncapsulation, AfterViewInit
} from '@angular/core';
import { VMWareHostsService } from './vmwarehosts.service';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { DateFormatService } from '../../services/date-format.service';
import { Utilities } from '../../services/utilities';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { CurrentCompanyService } from '../../services/current-company.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PortalListingBase } from '../../portal/base-classes/portal-listing-base';
import { DevicesService } from '../../portal/devices/devices.service';
import { finalize } from 'rxjs/operators';
import { BsModalService } from 'ngx-bootstrap/modal';
import { VmListingComponent } from '../../portal/devices/vm-listing/vm-listing.component';
import { VMType } from '../../shared/models/enums/vm-type.enum';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import { ColumnTypesEnum, vmwareHostsColumns } from '../../portal/utils/datagrid-columns';
import Swal from 'sweetalert2';

@Component({
  selector: 'vmware-hosts',
  templateUrl: './vmwarehosts.component.html',
  styleUrls: ['./vmwarehosts.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class VMWareHostsComponent extends PortalListingBase implements OnInit, AfterViewInit {
  vmWareHostsResponse: any;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild(VmListingComponent, { static: true }) vmListing: VmListingComponent;

  vmWareHostsList: any;

  hideDescription: boolean = false;

  filteredList: any;
  paginatedList: any;
  ClientID = 0;
  optionHTML = 'Manage';
  $navbar: any;
  rows: Array<any> = [];
  cols: any[];
  columns: Array<any> = vmwareHostsColumns;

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
    className: ['account-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any[];
  el: ElementRef;
  queryprms: any;
  current_user: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  isPrintLables: boolean = false;
  isPrintError: boolean = false;
  canAddCredentialColumn: boolean = false;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;
  private _dateFormatService: DateFormatService;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;

  constructor(
    private translate: TranslateService,
    private cdref: ChangeDetectorRef,
    private service: VMWareHostsService,
    private storageManager: LocalStoreManager,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    el: ElementRef,
    private devicesService: DevicesService,
    private modalService: BsModalService,
    public injector: Injector) {
    super(injector);
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    const clientId = GlobalConstants.clientId;
    if (clientId) {
      this.ClientID = +clientId;
    }

    this.sharedService.setTitle('VMWare Hosts');

    this.el = el;
    this.prepareColumns();
    this.itemsPerPage = this.sharedService.itemsPerPage;

    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this.getVMWareHosts();
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  ngOnInit() {
    this.selectedColumns = this.columns.filter(col => col.selected === true);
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

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.VMWareHosts, this.columns);
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  // Get SMTP Logs List
  private getVMWareHosts() {
    this.loader.show();
    this.service.getVMWareHosts(this.ClientID).subscribe(response => {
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
      this.vmWareHostsResponse = response;
      this.vmWareHostsList = response.dataGrid;

      this.vmWareHostsList = this.sortDefault(this.selectedColumns, this.vmWareHostsList);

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

      this.paginatedList = this.vmWareHostsList.slice(0, this.itemsPerPage);
      this.filteredList = this.vmWareHostsList;
      this.length = parseInt(this.vmWareHostsList.length);
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
      this.loader.hide();
      this.cdref.detectChanges();
    }, error => {
      this.loader.hide();
      throw error;
    });
  }

  firstSortBy = (function () {
    function e(arg) {
      arg.thenSortBy = sort;
      return arg
    }

    function sort(y, x) {
      x = this;
      return e(function (a, b) {
        return x(a, b) || y(a, b)
      })
    }
    return e
  })();

  public changeSortList(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredList = Object.assign([], this.filteredList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredList = Object.assign([], this.filteredList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }
    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);
    this.saveColumns(ColumnTypesEnum.VMWareHosts, columns);
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);

    if (this.filteredList)
       this.paginatedList = this.filteredList.slice(event.first, end);
  }

  public changeFilter(config: any) {
    this.config = config;

    try {
      this.filteredList = this.utilities.searchCombined(config, this.vmWareHostsList);
      this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  onPageLengthChange(event) {
    var value = event.currentTarget.value;
    var self = this;

    var timerInterval = null;

    var doProcess = function () {
      self.loader.show();
      setTimeout(async function () {
        await self.saveDefaultItemsPerPage(value, ObjectType.VMWareHost);

        if (value == "All")
          self.itemsPerPage = self.vmWareHostsList.length;
        else
          self.itemsPerPage = value;
        self.paginatedList = self.filteredList.slice(0, self.itemsPerPage);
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

  public stopPropagation(event) {
    event.stopPropagation();
  }

  //onCompanyClick(data, event) {
  //  this.stopPropagation(event);

  //  if (data.ClientID) {
  //    if (data.company) {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID, data.company);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID).subscribe(() => {
  //      });
  //    }
  //  }
  //}

  copyToClipboard(event) {
    this.utilities.checkIfNothingSelectedElseCopyToClipboard(event);
  }

  getVMDetails(record) {
    this.loader.show();

    this.devicesService.getVMWareVMs(record.vCenterServer, record.Name, record.ClientID).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.VCenterVMs) {
        if (response.VCenterVMs.length > 0) {
          response.VCenterVMs.shift();
          this.vmListing.show(VMType.Host, `VM Details by host: ${record.Name}`, response.VCenterVMs);
        } else {
          this.toastr.info(this.translate.instant('langNotAnyVCenterVM'));
        }
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGettingVmError'));
      throw error;
    });
  }

  changeSort($event: MouseEvent) {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredList = Object.assign([], this.filteredList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredList = Object.assign([], this.filteredList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }
    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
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
    this.saveColumns(ColumnTypesEnum.VMWareHosts, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
}

import {
  Component,
  OnInit,
  HostBinding,
  ViewEncapsulation,
  ViewChild,
  ChangeDetectorRef,
  ElementRef,
  OnDestroy,
  AfterViewChecked,
  Injector,
  AfterViewInit,
  EventEmitter,
  Output
} from '@angular/core';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject, Subscription } from 'rxjs';
import { User } from '../../login/login.model';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { KEYS } from './../../services/keys';
import { CurrentCompanyService } from '../../services/current-company.service';
import { AppConfig } from '../../app.config';
import { TranslateService } from '@ngx-translate/core';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { CabinetDatagridItem } from '../../shared/models/cabinet-datagrid-item';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../../portal/base-classes/portal-listing-base';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import { Helpers } from '../../core/helpers/customHelpers';
import { DirectoryService } from './directory.service';
import { ColumnTypesEnum, directoryColumns } from '../../portal/utils/datagrid-columns';
import Swal from 'sweetalert2';
import { ContactDatagridItem } from '../../shared/models/contact-datagrid-item';
import { ContactsService } from '../../portal/contacts/contacts.service';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { isEmpty } from 'lodash';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';

@Component({
  selector: 'app-directory',
  templateUrl: './directory.component.html',
  styleUrls: ['./../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class DirectoryComponent extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  private _isContactGroup: boolean = false;
  @HostBinding('class') classes = 'login-page app';
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild(PrinterComponent) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  filteredDirectoryList: any;
  paginatedDirectoryList: any;
  user = new User();
  directoryResponse: any;
  directoryList: any;
  optionHTML = 'Manage';
  rows: Array<any> = [];
  columns: Array<any> = directoryColumns;
  perPageList: any = [10, 25, 50, 100];
  page: number = 1;
  itemsPerPage: number = 3;
  maxSize: number = 5;
  numPages: number = 1;
  length: number = 0;
  config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['directory-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any = [];
  ClientID: number = 0;
  queryprms: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  ContactID: any;
  current_user: any;
  statusContactId: number;
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  public isMerge: boolean = false;

  hideDescription: boolean = false;
  language: string = "en";
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  isShowDeleted: boolean = false;
  datagridQueryParams: any;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  @Output() refreshMenu: EventEmitter<any> = new EventEmitter();

  itemTypes: any[] = [];

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected directoryService: DirectoryService,
    protected utilities: Utilities,
    public appConfig: AppConfig,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    private sidebarService: SidebarService,
    protected contactsService: ContactsService,
    public injector: Injector) {
    super(injector);
    this.queryprms = '';
    this.sharedService.setTitle('Directory List')
    
    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.prepareColumns();

    this.itemsPerPage = this.sharedService.itemsPerPage;

    this.paramsSub = this.route.queryParams
      // tslint:disable-next-line: no-shadowed-variable
      .subscribe(params => {
        this.forceReloadGrid = true;
        this.queryprms = "";
        if (params.Deleted) {
          //this.queryprms = `${'&Deleted='}${params['Deleted']}`;
          this.isShowDeleted = true;
        }
        else {
          this.isShowDeleted = false;
        }

        this.queryprms += this.getQueryParamsString(this.route);
        this.datagridQueryParams = this.getDatagridQueryParams(this.router);

        this.hideDescription = localStorage.getItem('hideHelp') ? true : false
        this.getDirectoryList();
      });
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  iconHTML = (icon = 'fi flaticon-users') => '<i class=\'fa ' + icon + '\'></i> ';

  getDirectoryList() {
    if (this.dataTable && !this.advanceFilterLoad) {
      if ((!this.dataTable.sortField || this.forceReloadGrid) && isEmpty(this.dataTable.filters)) {
        this.loader.show();

        this._executedReportService.getReportIfExist().pipe(
          takeUntil(this._ngUnsubscribe),
          concatMap((executedReport) => {
            if (executedReport) {
              const { result, response } = executedReport;
              // Set selected columns according to the response
              try {
                if (response && response.ResultColumns && response.ResultColumns.length > 0) {
                  const resultColumns = JSON.parse(response.ResultColumns);
                  if (resultColumns && resultColumns.length > 0) {
                    this.selectedColumns = resultColumns;
                  }
                  else {
                    // Add default columns if empty array is provided
                    this.selectedColumns = directoryColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = directoryColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              if (this.datagridQueryParams && this.datagridQueryParams.TypeIDs && this.datagridQueryParams.Type) {
                const { Type, TypeIDs } = this.datagridQueryParams;
                return this.sharedService.getFilteredList(Type, 'TypeIDs', TypeIDs);
              }
              else {
                return this.directoryService.getDirectory();
              }
            }
          })
        ).subscribe(response => {
          this.forceReloadGrid = false;
          this.directoryResponse = response;
          this.directoryList = response.dataGrid;
          this.directoryList.map((col) => {
            col.fieldChange = false;
          });

          this.directoryList = this.sortDefault(this.selectedColumns, this.directoryList);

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

          this.selectedColumns = this.columns.filter(col => col.selected === true);
          this.paginatedDirectoryList = this.directoryList.slice(0, this.itemsPerPage);
          this.directoryList.forEach((obj) => {
            if (this.itemTypes && this.itemTypes.length >= 0) {
              var isTypeExit = this.itemTypes.find((item) => item.label == obj.itemType)
              if (!isTypeExit)
                this.itemTypes.push({ label: obj.itemType, value: obj.itemType })

            } else {
              this.itemTypes.push({ label: obj.itemType, value: obj.itemType })
            }

          });
          this.filteredDirectoryList = this.directoryList;
          this.length = parseInt(this.directoryList.length);
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          if (this.config.filtering.filterString) {
            this.filter.nativeElement.value = this.config.filtering.filterString;
            this.changeFilter(this.config);
          }

          this.loader.hide();
          this.cdref.detectChanges();
        }, error => {
          this.forceReloadGrid = false;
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

    const init = localStorage.getItem('init')

    if (init && init == 'Directory') {
      this.getDirectoryList();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }

    this.cdref.detectChanges();
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
    this._executedReportService.setReport(null);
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


  public changePage(event, config) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);

    if (this.filteredDirectoryList)
      this.paginatedDirectoryList = this.filteredDirectoryList.slice(event.first, end);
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

  public changeSort(event): any {
    this.advanceFilterLoad = false;
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        this.filteredDirectoryList = Object.assign([], this.filteredDirectoryList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] ? v1[sortField].toString().toLowerCase() : '';
            const sortV2 = v2[sortField] ? v2[sortField].toString().toLowerCase() : '';
            if (sortV1 < sortV2) {
              return -1;
            } else if (sortV1 > sortV2) {
              return 1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
        ));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredDirectoryList = Object.assign([], this.filteredDirectoryList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] ? v1[sortField].toString().toLowerCase() : '';
            const sortV2 = v2[sortField] ? v2[sortField].toString().toLowerCase() : '';
            if (sortV1 < sortV2) {
              return 1;
            } else if (sortV1 > sortV2) {
              return -1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
        ));
      }
    }

    this.paginatedDirectoryList = this.filteredDirectoryList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredDirectoryList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredDirectoryList = this.utilities.searchCombined(config, this.directoryList);
      this.paginatedDirectoryList = this.filteredDirectoryList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredDirectoryList.length;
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Contact);

        if (value == "All")
          self.itemsPerPage = self.directoryList.length;
        else
          self.itemsPerPage = value;
        self.paginatedDirectoryList = self.filteredDirectoryList.slice(0, self.itemsPerPage);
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
        else {
          this.cancelSaveShow = false;
          this.editShow = true;
          this.isDoAllEdit = true;
        }
      })
    }
    else {
      doProcess();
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

  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);
    this.saveColumns(ColumnTypesEnum.Directory, columns);
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Directory.csv');
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Contacts, this.columns);

    // Hide company field if we are already in a company
    if (GlobalConstants.clientId) {
      this.columns = this.columns.map(x => {
        if (x.field === 'clientname') {
          return { ...x, selected: false };
        }
        else {
          return x;
        }
      });
    }
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  
  public printReport(): void {
    this.isPrintReport = !this.isPrintReport;
  }

  public onPrintReport(shouldGetPasswords, type): void {
    this.displayPasswordsUnmasked.close();
    this.loader.show();
    const selectedContacts: ContactDatagridItem[] = this.filteredDirectoryList.filter(d => d.checked);
    const contactsForPrinting = selectedContacts.map(c => ({ ContactID: c.ContactID, ClientID: c.clientid }));

    this.contactsService.printPdf(contactsForPrinting,shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintngContactsError'));
      throw error;
    });
  }
  canAllowShowDeletedOption() {
    if (GlobalConstants.clientId != "0" && GlobalConstants.clientId != "" && GlobalConstants.clientId != null) {
      if (this.current_user.AccessLevel > 9)
        return true;
    }

    return false;
  }

  showDeleted() {
    if (this.isShowDeleted) {
      this.isShowDeleted = false;
      this.router.navigate(
        [this.router.url.split('?')[0]],
        {
          relativeTo: this.route,
          queryParams: { Deleted: null },
          queryParamsHandling: 'merge'
        });
    }
    else {
      this.isShowDeleted = true;
      this.router.navigate(
        [this.router.url.split('?')[0]],
        {
          relativeTo: this.route,
          queryParams: { Deleted: 1 },
          queryParamsHandling: 'merge'
        });
    }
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
    this.saveColumns(ColumnTypesEnum.Directory, this.selectedColumns);

    this.columns = this.columns.sort((a, b) => {
      if (a.dorder > b.dorder) return 1;
      if (a.dorder < b.dorder) return -1;
      else return 0;
    });

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getDirectoryList();
  }

  onFilter(event, dt) {
    try {
      this.filteredDirectoryList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.directoryList);
      this.paginatedDirectoryList = this.filteredDirectoryList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredDirectoryList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  printOption(shouldGetPasswords) {
    var self = this;
    this.shouldGetPasswords = shouldGetPasswords;
    this.displayPasswordsUnmasked.close();
    setTimeout(function () {
      self.reportOptionModal.show();
    }, 1000);
  }

  closeReport() {
    this.reportOptionModal.hide();
    this.isPrintReport = false;
  }
}


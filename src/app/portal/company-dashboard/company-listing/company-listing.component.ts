import {
  Component,
  HostBinding,
  OnInit,
  ViewEncapsulation,
  ViewChild,
  OnDestroy,
  ElementRef,
  ChangeDetectorRef,
  AfterViewChecked,
  Injector,
  AfterViewInit
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { User } from '../../../login/login.model';
import { CompanyDashboardService } from '../company-dashboard.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { AddEditCompanyModal } from '../add-edit-company/add-edit-company.component';
import { Subscription } from 'rxjs/internal/Subscription';
import { Utilities } from './../../../services/utilities';
import { KEYS } from './../../../services/keys';
import { AppConfig } from '../../../app.config';
import { DeleteObjectModalComponent } from '../../../shared/delete-object/delete-object.component';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { MoveObjectsComponent } from './../../../shared/move-objects/move-objects.component';
import { Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { CompanyDatagridItem } from '../../../shared/models/company-datagrid-item';
import { of, Subject } from 'rxjs';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ExecutedReportService } from '../../../services/executed-report.service';
import { PermissionService } from '../../../shared/permission-service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { PortalListingBase } from '../../base-classes/portal-listing-base';
import { ColumnTypesEnum, companiesColumns } from '../../utils/datagrid-columns';
import { LoaderService } from '../../../components/loader/loader.service';
import { ObjectType } from '../../../shared/models/enums/object-type.enum';
import { MergeCompaniesComponent } from '../merge-companies/merge-companies.component';
import Swal from 'sweetalert2';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { TypeService } from '../../admin-settings/groups-and-types/type.service';
import { AddAddressComponent } from '../../../shared/add-address/add-address.component';
import { Helpers } from '../../../core/helpers/customHelpers';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import {isEmpty} from 'lodash';
import { ReportOptionModal } from '../../../shared/report-option/report-option.component';

@Component({
  selector: 'app-company-list',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './company-listing.template.html',
  encapsulation: ViewEncapsulation.None
})
export class CompanyListingModal extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @HostBinding('class') classes = 'account-page';
  @ViewChild(MergeCompaniesComponent, { static: true }) mergeModal: MergeCompaniesComponent;
  @ViewChild('addEditCompanyModal', { static: true }) addEditCompanyModal: AddEditCompanyModal;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('deleteObjectModalComponent', { static: true }) deleteObjectModalComponent: DeleteObjectModalComponent;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild(PrinterComponent) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('addSiteAddressModal', { static: true }) addSiteAddressModal: AddAddressComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  user = new User();
  typeId: number;
  listId: number;
  companyList: any;
  companyResponse: any;
  filteredCompanyList: any;
  paginatedCompanyList: any;
  AccountTypeID = 0;
  ClientID = 0;
  ParentID = 0;
  loading: boolean = false;
  optionHTML = 'Manage';
  $navbar: any;
  rows: Array<any> = [];
  cols: any[];
  columns: Array<any> = companiesColumns;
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
  selectedCars: any[];
  el: ElementRef;
  queryprms: any;
  current_user: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  AccountID: number;
  statusAccountId: number;

  hideDescription: boolean = false;
  isMassDelete: boolean = false;
  language: string = 'en';
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  kbLink: string = 'https://kb.siportal.com/?U=kvIubvz7';
  helpLinkTooltipKey: string = 'langHelpCompaniesList';
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  isMerge: boolean;
  statusclientid: number;
  clientType: any[] = [];
  companysList: any[] = [];
  statuses: any[] = [];
  recordForAddressUpdates: any;

  isAllowToAddUser: boolean = false;
  isAnyRecordSave: boolean = false;
  sortData: any;
  typeListId: any;
  hidePortalObjectListOptionsColumn: boolean;

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    el: ElementRef,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected companyServices: CompanyDashboardService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    public appConfig: AppConfig,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    public injector: Injector,
    private _service: TypeService,
    private sidebarService: SidebarService
  ) {
    super(injector);
    this.queryprms = '';
    this.objectType = ColumnTypesEnum.Company;
    this.titleService.setTitle(`Company List`);
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.canShowHideOutServiceObjects(this.current_user);
    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    if (this.current_user.AccessLevel === 100) {
      this.isAllowToAddUser = true;
    }
    else {
      if (this.current_user && this.current_user.hasOwnProperty('addCLient')) {
        if (this.current_user.addCLient == true)
          this.isAllowToAddUser = true;
        else
          this.isAllowToAddUser = false;
      } else
        this.isAllowToAddUser = false;
    }

    this.paramsSub = this.route.queryParams
      .subscribe(params => {
        //if (params.Search) {
        //  this.config.filtering.filterString = params.Search;
        //}
        this.forceReloadGrid = true;
        this.listId = null;
        this.typeId = null;
        if (Object.keys(params).length == 0) {
          this.queryprms = '';
        }
        if (params.typeId) {
          this.typeId = +params.typeId;
          this.listId = null;

        } else if (params.listId) {
          this.listId = +params.listId;
          this.typeId = null;
        }
        if (params.My) {
          this.kbLink = 'https://kb.siportal.com/?U=sAk4f5P5';
          this.helpLinkTooltipKey = 'langHelpMyCompanies';
        }
        this.typeListId = this.typeId ? this.typeId : this.listId
        this.queryprms = this.getQueryParamsString(route);
        this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

        if (!this.forceReloadGrid)
        this.forceReloadGrid = true;
       
        this.paginationObj = null;
        this.getCompanyList();
        this.orderChange = false;
        if (this.typeId == null)
          localStorage.setItem(KEYS.COMPANY_TYPE_ID, '1');
        else
          localStorage.setItem(KEYS.COMPANY_TYPE_ID, this.typeId.toString());
      });

    this.el = el;

    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Company);
    this.prepareColumns();

    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.columnTypes = ColumnTypesEnum.Company;


    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  hideHelp() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideDescription = true;
            localStorage.setItem('hideHelp', 'true');
            this.toastr.clear();
            this.toastr.success(this.translate.instant('langEnableHelp'), '', {
              positionClass: 'toast-top-left',
              timeOut: 5000
            });
          } else {
            this.hideDescription = false;
            localStorage.removeItem('hideHelp');
          }
        }
      });
  }

  selectAll(val?) {
    this.filteredCompanyList.forEach(company => company.checked = val ? true : false);
  }

  getCompanyList(forceReload = false) {
    if (this.dataTable && !this.advanceFilterLoad) {
      
      if ((!this.dataTable.sortField || forceReload || this.forceReloadGrid) && isEmpty(this.dataTable.filters)) {
        this.loader.show();

        this._executedReportService.getReportIfExist().pipe(
          takeUntil(this._ngUnsubscribe),
          concatMap((executedReport) => {
            if (!(this.router.url.includes('reportName'))) {
              executedReport = null;
              this.reportName = '';
              this.selectedColumns = companiesColumns.filter(c => c.selected === true);;
            }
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
                    this.selectedColumns = companiesColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = companiesColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              return this.companyServices.getCompanyList(this.typeId, this.listId, this.queryprms, this.showHideOutOfServiceObject);
            }
          })
        ).subscribe(response => {
          this.forceReloadGrid = false;
          this.companyResponse = response;
          if (this.companyResponse.Breadcrumb && this.companyResponse.Breadcrumb[0].Value == 'Companies') {
            this.companyResponse.Breadcrumb[0].Value='Dashboard';
            this.companyResponse.Breadcrumb[0].Icon='fi flaticon-home';
            this.companyResponse.Breadcrumb[0].Path='app/dashboard';
          }
          this.companyList = response.dataGrid;
          this.companyList.map((col) => {
            col.login = col.userName && col.password ? 'True' : 'False';
            col.type = col.itemType ? col.itemType : '';
            col.optionHTML = this.optionHTML;
            col.inOut = col.inOut == null ? true : col.inOut;
            col.addressList = [];
            col.contactList = [];
            col.accountManagerList = [];
            col.isEdit = false;
            col.oldData = JSON.parse(JSON.stringify(col));
            col.fieldChange = false;
          });

          this.companyList = this.sortDefault(this.selectedColumns, this.companyList);

          // Set items per page and selection based on the response
          const { itemsPerPage, itemsPerPageSelection } = this.parseDefaultItemsPerPage(response);
          this.itemsPerPage = itemsPerPage;
          this.itemsPerPageSelection = itemsPerPageSelection;
          this.lastItemsPerPage = itemsPerPage;

        
          // In case selection does not exist, add the option to the itemsPerPage
          // This case shouldn't happen, but if it does we can support showing any value here.
          if (this.perPageList.find(p => p.toString() === this.itemsPerPageSelection) === undefined) {
            this.perPageList.push(this.itemsPerPage);
          }

          this.paginatedCompanyList = this.companyList.slice(0, this.itemsPerPage);
          this.filteredCompanyList = this.companyList;
          this.length = parseInt(this.companyList.length);
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          if (this.config.filtering.filterString) {
            this.filter.nativeElement.value = this.config.filtering.filterString;
            this.changeFilter(this.config);
          }


          this.setColorForGrid();

          if (this.sortData) {
            this.dataTable.sortField = this.sortData['field'];
            this.dataTable.sortOrder = this.sortData['sortType'] == 'Asc' ? 1 : -1;
            this.changeSort();
          }

          if (this.paginationObj) {
            this.itemsPerPage = Number(this.paginationObj.rows);
            this.paginator.changePage(this.paginationObj.page);
          }
          //else
          //  this.paginator.changePage(0);

          this.loader.hide();

          if (response && response.hasOwnProperty('DatagridSettings'))
            this.prepareColumn(response['DatagridSettings']);

          this.cdref.detectChanges();


        }, error => {
          this.forceReloadGrid = false;
          console.log('error: ', error);
          this.loader.hide();
        });
      }
    }

    this.loader.hide();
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
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
    this._executedReportService.setReport(null);
  }

  setColumns(col) {
    alert(col);
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);

    this.paginationObj = {
      first: event.first,
      page: event.page,
      pageCount: event.pageCount,
      rows: event.rows,
    }

    if (this.filteredCompanyList)
     this.paginatedCompanyList = this.filteredCompanyList.slice(event.first, end);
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

  public changeSort(event?): any {
    this.doAllEditCancel();
    this.cancelSaveShow = false;
    if (this.dataTable.sortField) {
      var sortField = this.dataTable.sortField;
      if (!this.sortData) {
        this.sortData = {};
      }
      if (sortField == 'contactid')
        sortField = 'firstname';

      if (this.dataTable.sortOrder === 1) {
          this.sortData['sortType'] = 'Asc';
          this.sortData['field'] = sortField;
        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Company, this.sortData);
        this.filteredCompanyList = Object.assign([], this.filteredCompanyList.sort(
          this.firstSortBy(function (v1, v2) {

            v1[sortField] = (v1[sortField] === null) ? "" : "" + v1[sortField];
            v2[sortField] = (v2[sortField] === null) ? "" : "" + v2[sortField];

            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : v1[sortField];
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : v2[sortField];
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
          this.sortData['sortType'] = 'DESC';
          this.sortData['field'] = sortField;
        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Company, this.sortData);
        this.filteredCompanyList = Object.assign([], this.filteredCompanyList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : v1[sortField].toString();
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : v2[sortField].toString();
            if (sortV1 < sortV2) {
              return 1;
            } else if (sortV1 > sortV2) {
              return -1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortKb1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortKb2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
              if (sortKb1 < sortKb2) {
                return -1;
              } else if (sortKb1 > sortKb2) {
                return 1;
              } else
                return 0;
            })
        ));
      }
    }

    this.paginatedCompanyList = this.filteredCompanyList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredCompanyList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredCompanyList = this.utilities.searchCombined(config, this.companyList);
      this.paginatedCompanyList = this.filteredCompanyList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredCompanyList.length;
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Client);

        if (value == "All")
          self.itemsPerPage = self.companyList.length;
        else
          self.itemsPerPage = value;
        self.paginatedCompanyList = self.filteredCompanyList.slice(0, self.itemsPerPage);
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

  //onCompanyClick(data, event) {
  //  this.stopPropagation(event);

  //  if (data.clientid) {
  //    if (data.clientname) {
  //      this.currentCompanyService.setCurrentCompany(data.clientid, data.clientname);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.clientid).subscribe(() => {
  //      });
  //    }
  //  }
  //}

  onCellClick(record) {
    const obj = {
      clientID: record.clientid,
      page: 'list'
    };
    this.addEditCompanyModal.show(obj, this.paginationObj);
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
    this.orderChange = true;
   // this.saveColumns(ColumnTypesEnum.Company, columns);
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Company.csv');
  }

  deleteCompany(company: CompanyDatagridItem) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + company.clientname + '?';
    this.confirmationMessageHeader = 'Delete Company';
    this.confirmationId = `${company.clientid}`;
    this.confirmationType = 'Company';
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Company': this.confirmDeleteCompany(val);
        break;
      case 'Address': this.confirmDeleteAddress(val); break;
    }
  }

  confirmDeleteCompany(val: number) {
    if (val) {
      this.closeConfirmation();
      this.deleteObjectModalComponent.show('Company', val);
    } else {
      this.closeConfirmation();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  addCompany() {
    this.router.navigate(['/app/add-company']);
  }

  public removeAddress(companyId: number) {
    const company = this.paginatedCompanyList.find(i => i.clientid === companyId);
    company.address = null;
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey);
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Company, this.columns);

    // Hide company field if we are already in a company
    if (GlobalConstants.clientId) {
      this.columns = this.columns.map(x => {
        if (x.field === 'company') {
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

  moveSelected() {
    const ids = [];
    this.companyList.filter(x => {
      if (x.checked) {
        ids.push(x.clientid);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show('Client', ids);
    else
      this.toastr.error(this.translate.instant('langSelectClientsToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getCompanyList();
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  public printReport(): void {
    this.isPrintReport = !this.isPrintReport;
  }

  public onPrintReport(type): void {
    this.loader.show();
    const selectedCompanies: CompanyDatagridItem[] = this.filteredCompanyList.filter(d => d.checked);
    const companiesForPrinting = selectedCompanies.map(c => ({ ClientID: c.clientid.toString() }))

    this.companyServices.printReport(companiesForPrinting).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined,type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingCompaniesError'));
      throw error;
    });
  }

  onCopyToClipboard(event: Event) {
    this.utilities.checkIfNothingSelectedElseCopyToClipboard(event);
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
    //this.saveColumns(ColumnTypesEnum.Company, this.selectedColumns);
    this.orderChange = true;
    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  public switchMerging() {
    this.isMerge = !this.isMerge;
  }

  public openMerge(): void {
    const selected: any[] = this.companyList.filter(c => c.checked);

    if (selected.length !== 2) {
      this.toastr.error(this.translate.instant('langSelectTwoItemToMerge'));
      return;
    }

    this.mergeModal.show(selected);
  }

  public onMerged($event): void {
    this.mergeModal.close();
    this.getCompanyList();
    this.isMerge = false;
  }

  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getCompanyList(true);
  }

  toggleUser(record) {
    const val = {
      inOut: record.inOut,
      id: record.clientid,
      clientID: record.clientid
    };
    this.statusclientid = record.ObjectID;
    //var index = this.paginatedCompanyList.findIndex((obj) => obj.clientid == record.clientid);
    //var inoutValue = record.inOut == null ? true : record.inOut
    //this.paginatedCompanyList[index].inoutValue = inoutValue;
    var index = this.paginatedCompanyList.findIndex((obj) => obj.clientid == record.clientid);
    this.paginatedCompanyList[index].oldData.inOut = record.inOut;
    this.confirmStatusModal.show(val, 'Client');
  }
  updateStatus(val?) {
    if (val) {
      this.paginatedCompanyList.filter(x => {
        if (x.clientid == val.id)
          x.inOut = val.inOut;
      });
    } else {
      this.paginatedCompanyList.filter(x => {
        if (x.clientid == this.statusclientid)
          x.inOut = !x.inOut;
      });
    }
  }

  doEdit(record) {
    record.isEdit = true;
    this.oldType = record.ClientType;

    if (this.isDoAllEdit == false) {
      if (this.clientType.length <= 0)
        this.getClientType(record);

      if (this.companysList.length <= 0)
        this.getCompanys();

      if (this.statuses.length <= 0)
        this.getStatuses(record);
    }
    this.getAddressListForEdit({ value: record.clientid, record: record },"Client");
    this.getContactListForEdit({ value: record.clientid, record: record },"Client");
  }

  doEditCancel(record) {
    var index = this.paginatedCompanyList.findIndex((obj) => obj.clientid == record.clientid && obj.isEdit == true);
    if (index != -1) {
      this.paginatedCompanyList[index] = JSON.parse(JSON.stringify(record.oldData));
      this.paginatedCompanyList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
      this.paginatedCompanyList[index].isEdit = false;
      this.filteredCompanyList[index].isEdit = false;
    }
  }

  async getClientType(record) {
    this.loader.show();
    await this.sharedService.getTypes('Company')
      .subscribe(response => {
        if (response) {
          this.clientType = [];
          response.filter(x => {
            this.clientType.push({ label: x.ClientType, value: +x.ClientTypeID });
          });

          //if (record!=null && !record.ClientTypeID) {
          //  record.ClientTypeID = this.clientType[0].value;
          //  record.oldData.ClientTypeID = this.clientType[0].value;
          //}
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        console.log('error: ', error);
      });
  }

  async getCompanys() {
    await this.sharedService.getPortalObjects('Company', null)
      .subscribe(response => {
        if (response) {
          response.Companies.filter(x => {
            this.companysList.push({ label: x.ClientName, value: x.ClientID });
          });
          if (this.companysList.length <= 0)
            this.companysList.push({ label: 'Select Company', value: 0 });

        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  getStatuses(record) {
    if (record != null) {
      this.loader.show();
      this.statuses = [];
      this._service.getStatuses().pipe(
        takeUntil(this._ngUnsubscribe),
        finalize(() => this.loader.hide())
      ).subscribe(response => {
        this.statuses = [{ label: 'Select Status', value: '' }];
        response.forEach(status => {
          this.statuses.push({ label: status.status, value: status.status });
        });

        //if (record != null && !record.status) {
        //  record.status = this.statuses[0].value;
        //  record.oldData.status = this.statuses[0].value;
        //}
      }, error => {
        console.log('Error: ', error);
        throw error;
      });
    }
  }

  changeCompany(companyObject, record) {
    var companyObj = this.companysList.find((obj) => obj.value == companyObject.value);
    record.clientname = companyObj.label;
    this.getAddressListForEdit({ value: record.clientid, record: record }, "Client");
    this.getContactListForEdit({ value: record.clientid, record: record },"Client");
    record.address = null;
    record.addressID = null;
    record.AccountManager = null;
    record.AccountManagerID = null;
    record.firstname = null;
    record.lastname = null;
    record.contactid = null;
  }

  changeCompanyType(typeObject, record) {
   // this.validation('ClientTypeID', record);
    var typeObj = this.clientType.find((obj) => obj.value == typeObject.value);
    record.ClientType = typeObj.label;
  }
 
  async saveField(record, bulkEdit = false) {
    this.isValidate = true;
    if (bulkEdit == false) {
      if (!record.clientname || !record.ClientTypeID)
        this.isValidate = false;
    }
    if (this.isValidate) {
      const body: any = new URLSearchParams();
      body.set("ItemType", "Company");
      body.set("ItemID", record.clientid);
      body.set("Method", "Edit");
      for (const [key, value] of Object.entries(record)) {
        if (value != record.oldData[key]) {
          // Data change.
          if (key == 'contactid' || key == 'addressID' || key == 'AccountManagerID'
            || key == 'ClientTypeID' || key == 'status') {
            if (record[key] == 0 || record[key] == '0' || record[key] == null || record[key] == '')
              body.set(this.getInlineEditField(key, "Client").toString(), "!<ac>!");
            else {
              if (key == 'ClientTypeID')
                this.oldTypeUpdated = true;
              body.set(this.getInlineEditField(key, "Client").toString(), this.getEditValue(record[key]));
            }
            record.fieldChange = true;
          }
          else {
            if (this.getInlineEditField(key, "Client") != '') {
              record.fieldChange = true;
              body.set(this.getInlineEditField(key, "Client").toString(), this.getEditValue(record[key]));
            }
          }
        }
      }
      var index = this.paginatedCompanyList.findIndex((item) => item.clientid == record.clientid && item.isEdit == true);
     

      if (record.fieldChange) {
        if (bulkEdit == false) {
          this.loader.show();
        }

        const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();

        if (response) {
          if (response.Save && response.Save === true) {
            if (index != -1) {
              this.paginatedCompanyList[index] = JSON.parse(JSON.stringify(record));
              this.paginatedCompanyList[index].oldData = JSON.parse(JSON.stringify(record));
            }
            this.isAnyRecordSave = true;
            if (bulkEdit == false) {
              if (this.oldType != this.paginatedCompanyList[index].ClientTypeID) {
                const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
                this.sidebarService.getLeftMenu(Number(clientId), true);
              }
              this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
            }
            if (index != -1) {
              this.paginatedCompanyList[index].isEdit = false;
              this.filteredCompanyList[index].isEdit = false;
              this.paginatedCompanyList[index].checked = record.checked;
            }
          }
          else {
            if (index != -1) {
              this.paginatedCompanyList[index] = JSON.parse(JSON.stringify(record.oldData));
              this.paginatedCompanyList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
            }
            if (response.Message)
              this.toastr.error(response.Message, "", {
                enableHtml: true,
                timeOut: 3000
              });
            else
              this.toastr.error(this.translate.instant('langDataGridFieldEditFail'));
          }
          if (bulkEdit == false) {
            this.loader.hide();
          }
        }
        else {
          if (index != -1) {
            this.paginatedCompanyList[index] = JSON.parse(JSON.stringify(record.oldData));
            this.paginatedCompanyList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
          }
          if (response.Message)
            this.toastr.error(response.Message, "", {
              enableHtml: true,
              timeOut: 3000
            });
          else
            this.toastr.error(this.translate.instant('langDataGridFieldEditFail'));
          if (bulkEdit == false) {
            this.loader.hide();
          }
        }

        if (index != -1) 
        this.paginatedCompanyList[index].fieldChange = false;
      }
      else {
        this.cancelSaveShow = false;
        this.editShow = true;
          this.isDoAllEdit = true;
          if (index != -1) {
            this.paginatedCompanyList[index].isEdit = false;
            this.filteredCompanyList[index].isEdit = false;
          }
         if (bulkEdit == false) 
        this.toastr.error(this.translate.instant('langNothingToUpdate'));
      }
      if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedCompanyList.length - 1)) {
        this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
        this.cancelSaveShow = false;
        this.editShow = true;
        this.isDoAllEdit = true;
        this.isAnyRecordSave = false;
        if (this.oldTypeUpdated) {
          const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
          this.sidebarService.getLeftMenu(Number(clientId), true);
          this.oldTypeUpdated = false;
        }
      }
    }
    else {
      this.toastr.error(this.translate.instant('langPleaseFieldRequired'));
      this.loader.hide();
      return;
    }
  }

  doAllEdit() {
    this.cancelSaveShow = true;
    this.editShow = false;
    this.isDoAllEdit = false;
    if (Helpers.shouldDisplayEditAllPrompt()) {

      Swal.fire({
        icon: 'warning',
        html: this.translate.instant('langDoAllEditWarning'),
        confirmButtonText: 'Ok',
        showCancelButton: true,
      }).then(async (result) => {
        /* Read more about isConfirmed, isDenied below */
        if (result.isConfirmed) {

          if (this.clientType.length <= 0)
            this.getClientType(null);

          if (this.companysList.length <= 0)
            this.getCompanys();

          if (this.statuses.length <= 0)
            this.getStatuses(null);

          this.isDoAllEdit = true;
          this.paginatedCompanyList.forEach(async (record) => {
            await this.doEdit(record)
          });

          Helpers.setEditAllPromptLocalStorage();
        }
        else {
          this.cancelSaveShow = false;
          this.editShow = true;
          this.isDoAllEdit = true;
        }
      })
    }
    else {
      if (this.clientType.length <= 0)
        this.getClientType(null);

      if (this.companysList.length <= 0)
        this.getCompanys();

      if (this.statuses.length <= 0)
        this.getStatuses(null);

      this.isDoAllEdit = true;
      this.paginatedCompanyList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
    
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedCompanyList.forEach((obj) => {
      if (!obj.clientname || obj.contactid == '' || obj.AccountManagerID == '' || obj.ClientTypeID== '')
        this.isValidate = false;
    });
    if (this.isValidate) {
    this.editObjectCount = 0;
    this.loader.show();
      this.doSaveAllField();
    } else {
      this.toastr.error(this.translate.instant('langPleaseFieldRequired'));
      return;
    }

  }
  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedCompanyList.length) {
      var record = this.paginatedCompanyList[this.editObjectCount];
      await this.saveField(record, true);
      this.editObjectCount++;
      this.doSaveAllField();
    }
    else {
      this.loader.hide();
    }
  }

  doAllEditCancel() {
    this.cancelSaveShow = false;
    this.editShow = true;
    this.paginatedCompanyList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  addAddress(record?, val?, addressId?) {
    this.recordForAddressUpdates = record;
    var selectedRelationshipCompanyName = record.clientname ? record.clientname : '';
    this.addSiteAddressModal.show(val, addressId, record.clientid, selectedRelationshipCompanyName);
  }

  public deleteAddress(addressId: number, record) {
    const addressName = record.addressList.find(i => i.value === addressId).label;
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Address: ${addressName}?`;
    this.confirmationMessageHeader = 'Delete Address';
    this.confirmationId = addressId.toString();
    this.confirmationType = 'Address';
    this.recordForAddressUpdates = record;
  }

  private confirmDeleteAddress(id) {
    id = Number(id);
    this.loader.show();
    this.sharedService.deleteAddress(id).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {

      if (!response || response && response.Status !== 'success') this.toastr.error(response.Error, '', { enableHtml: true });
      if (response && response.Status === 'success') {
        this.toastr.success(this.translate.instant('langAddressDeletedSuccess'));
        this.recordForAddressUpdates.addressId = 0;
        var index = this.paginatedCompanyList.findIndex((obj) => obj.clientid == this.recordForAddressUpdates.clientid);
        this.paginatedCompanyList[index].address = '';
        this.paginatedCompanyList[index].addressID = 0;
        this.paginatedCompanyList[index].oldData.address = '';
        this.paginatedCompanyList[index].oldData.addressID = 0;
        this.getAddressListForEdit({ value: this.recordForAddressUpdates.clientid, record: this.recordForAddressUpdates }, "Site");
      }

      this.closeConfirmation();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeletingAddress'));
      throw error;
    });
  }

  updateAddress(address) {
    var index = this.paginatedCompanyList.findIndex((obj) => obj.clientid == this.recordForAddressUpdates.clientid);
    var checkAddressIsNew = this.recordForAddressUpdates.addressList.find((obj) => obj.value == address.value);
    if (checkAddressIsNew) {
      this.paginatedCompanyList[index].address = address.label;
      this.paginatedCompanyList[index].oldData.address = address.label;
    }
    this.getAddressListForEdit({ value: this.recordForAddressUpdates.clientid, record: this.recordForAddressUpdates }, "Site");
  }
  detail(event, record) {
    if (record.isEdit == false) {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (record.clientid)
          this.router.navigate(['app/companies/' + record.clientid ]);

        localStorage.removeItem('IsCompanyUrl');
      }
    }
  }
  onFilter(event, dt) {
    try {
      this.filteredCompanyList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.companyList);
      this.paginatedCompanyList = this.filteredCompanyList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredCompanyList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  doShowHideOutOfServiceObject() {
    if (this.showHideOutOfServiceObject == null || this.showHideOutOfServiceObject == true) {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = false;
      this.getCompanyList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getCompanyList();
    }
  }

  getSelectedColumns(ObjectType) {
    this.loader.show();
    this.sharedService.getSetting(ObjectType + '-All').subscribe(columnDataForAll => {
      this.selectedColumnForAll = columnDataForAll;
      this.sharedService.getSetting(ObjectType + '-' + this.typeListId).subscribe(columnData => {
        this.selectedColumnForType = columnData;
        if (this.selectedColumnForAll.length > 0 && this.selectedColumnForType.length > 0) {
          if (this.selectedColumnForAll[0].JSONData.Date >= this.selectedColumnForType[0].JSONData.Date)
            this.prepareColumn(this.selectedColumnForAll);
          else
            this.prepareColumn(this.selectedColumnForType);
        }
        else if (this.selectedColumnForAll.length <= 0 && this.selectedColumnForType.length > 0) {
          this.prepareColumn(this.selectedColumnForType);
        }
        else if (this.selectedColumnForAll.length > 0 && this.selectedColumnForType.length <= 0) {
          this.prepareColumn(this.selectedColumnForAll);
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        this.toastr.error(this.translate.instant('langErrorGettingColumns'));
        throw error;
      });
    });
  }

  prepareColumn(data) {
    if (data && data.length > 0 && data[0].JSONData && data[0].JSONData['defaultColumns']) {
      this.selectedColumns = data[0].JSONData['defaultColumns'].filter(c => c.selected === true);
      this.columns = data[0].JSONData['defaultColumns'];
      this.reorderColumns(this.selectedColumns);
    }
    else {
      this.prepareColumns();
    }
  }


  saveDefaultAllColumns(event) {
    this.saveColumns(ColumnTypesEnum.Company, event, true);
  }

  printOption() {
    var self = this;
    setTimeout(function () {
      self.reportOptionModal.show();
    }, 1000);
  }

  closeReport() {
    this.reportOptionModal.hide();
    this.isPrintReport = false;
  }
}

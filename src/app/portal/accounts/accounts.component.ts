import {
  Component,
  HostBinding,
  Output,
  EventEmitter,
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
import { User } from '../../login/login.model';
import { AccountsService } from './accounts.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AddEditAccountModal } from './add-edit-account/add-edit-account.component';
import { DetailsAccountModal } from './details-account/details-account.component';
import { Subscription } from 'rxjs/internal/Subscription';
import { Utilities } from './../../services/utilities';
import { KEYS } from './../../services/keys';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { AccessListModalComponent } from '../../shared/access-list/access-list.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { PrintListModalComponent } from '../../shared/print-list/print-list.component';
import { PasswordsService } from './../../view-points/passwords/passwords.service';
import 'bootstrap/dist/js/bootstrap.bundle';
import { DateFormatService } from '../../services/date-format.service';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../../app.config';
declare let moment: any;
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { AccountDatagridItem } from '../../shared/models/account-datagrid-item';
import { of, Subject } from 'rxjs';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { accountsColumns, ColumnTypesEnum } from '../utils/datagrid-columns';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
// import { isTypeSearch } from '../utils/type-search';
// import { LoaderService } from '../../components/loader/loader.service';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';

import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { ModalsService } from '../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../core/services/modals/default-priorities.enum';
import { DuoAuthComponent } from '../../shared/duo-auth/duo-auth.component';

import { isEmpty } from 'lodash';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';

@Component({
  selector: 'app-accounts',
  styleUrls: ['../portal.style.scss'],
  templateUrl: './accounts.template.html',
  encapsulation: ViewEncapsulation.None
})
export class AccountsComponent extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  moment = moment;
  @HostBinding('class') classes = 'account-page';
  @ViewChild('addEditAccountModal', { static: true }) addEditAccountModal: AddEditAccountModal;
  @ViewChild('detailsAccountModal') detailsAccountModal: DetailsAccountModal;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('printListModal', { static: true }) printListModal: PrintListModalComponent;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild(PrinterComponent) printer: PrinterComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('filter') filter: ElementRef;
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  user = new User();
  accountList: any;
  accountResponse: any;
  filteredAccountList: any;
  paginatedAccountList: any;
  AccountTypeID = 0;
  ClientID = 0;
  optionHTML = 'Manage';
  $navbar: any;
  rows: Array<any> = [];
  cols: any[];
  columns: Array<any> = accountsColumns;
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
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  isPrintLables: boolean = false;
  isPrintError: boolean = false;
  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;

  hideDescription: boolean = false;

  language: string = "en"

  moveToclients: any = [];
  accountTypes: any = [];
  siteList: any = [];
  moveSiteId: any = null;
  moveclientId: any = null;
  moveaccountTypeId: any = null;
  public isPrintReport: boolean = false;

  forceReloadGrid: boolean = false;
  isShowDeleted: boolean = false;
  datagridQueryParams: any;
  displayCredentialsInList: any;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  accountType: any = [];
  isAnyRecordSave: boolean = false;

  TwoFAcallBackType: string = "";
  sortData: any;
  dataGet: boolean = false;
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    public appConfig: AppConfig,
    el: ElementRef,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected accountsService: AccountsService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private passwordsService: PasswordsService,
    private _dateFormatService: DateFormatService,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    private sidebarService: SidebarService,
    public injector: Injector,
    private modals: ModalsService,
    private helpers: Helpers) {
    super(injector);
    this.getDateTimeFormat();
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.canShowHideOutServiceObjects(this.current_user);
    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    this.sharedService.setTitle('Account List')


    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.AccountTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.ACCOUNT_TYPE_ID, `${this.AccountTypeID}`)

      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }

      this.paramsSub = this.route.queryParams
        // tslint:disable-next-line: no-shadowed-variable
        .subscribe(params => {
          this.queryprms = "";
          //if (params.Search) {
          //  this.config.filtering.filterString = params.Search
          //}

          if (params.ClientID) {
            this.ClientID = Number(params.ClientID);
            this.currentCompanyService.setCurrentCompany(params.ClientID).subscribe(res => {
              this.sidebarService.getLeftMenu(this.ClientID);
            });
          }

          if (params.Deleted) {
           // this.queryprms = `${'&Deleted='}${params['Deleted']}`;
            this.isShowDeleted = true;
          }
          else {
            this.isShowDeleted = false;
          }

          if (params["O"] && params["O"] == "1") {
            this.showHideOutOfServiceObject = true;
          }

          // Update query string parameters
          this.queryprms += this.getQueryParamsString(this.route);
          this.datagridQueryParams = this.getDatagridQueryParams(this.router);

          // Remove clientid from query parameters string if it already exists
          if (this.ClientID) {
            this.queryprms = this.queryprms.replace(`&ClientID=${this.ClientID}`, '');
          }

          this.hideDescription = localStorage.getItem('hideHelp') ? true : false

          if (!this.forceReloadGrid)
            this.forceReloadGrid = true;

          this.getAccountList();
          this.orderChange = false;
        });

    });

    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }
    this.el = el;

    this.displayCredentialsInList = localStorage.getItem('current_user') ? JSON.parse(localStorage.getItem('current_user'))['DisplayCredentialsInList'] : '';
    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Accounts);
    this.prepareColumns();
   
    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.columnTypes = ColumnTypesEnum.Accounts;
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  getAccountList() {
    this.dataGet = false;
   this.hideCompayColumnIfClientID();
    if (this.dataTable && !this.advanceFilterLoad) {
      if (((!this.dataTable.sortField || this.forceReloadGrid) && isEmpty(this.dataTable.filters))) {
        this.loader.show();
        this._executedReportService.getReportIfExist().pipe(
          takeUntil(this._ngUnsubscribe),
          concatMap((executedReport) => {

            if (!(this.router.url.includes('reportName'))) {
              executedReport = null;
              this.reportName = '';
              this.selectedColumns = accountsColumns.filter(c => c.selected === true);;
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
                    this.selectedColumns = accountsColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = accountsColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              if (this.datagridQueryParams && this.datagridQueryParams.TypeIDs && this.datagridQueryParams.Type) {
                const { Type, TypeIDs } = this.datagridQueryParams;
                return this.sharedService.getFilteredList(Type, 'TypeIDs', TypeIDs);
              }
              else {
                return this.sharedService.getAccountList(this.AccountTypeID, this.ClientID, this.queryprms, this.showHideOutOfServiceObject);
              }
            }
          })
        ).subscribe(response => {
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

          if (response.length<=0 && (this.current_user.DisabledFeatures && this.current_user.DisabledFeatures.includes('Accounts'))) {
            this.toastr.error(this.translate.instant('langAccessDenied'),'', { enableHtml: true, timeOut: 5000,});
            this.loader.hide();
            return;
          }

          this.forceReloadGrid = false;
          this.accountResponse = response;
          this.accountList = response.dataGrid;
          this.accountList.map((col) => {
            col.login = col.userName && col.password ? 'True' : 'False';
            col.type = col.itemType ? col.itemType : '';
            col.optionHTML = this.optionHTML;
            col.inOut = col.inOut == null ? true : col.inOut;
            col.expireDate = col.expireDate ? new Date(col.expireDate) : undefined;
            col.isEdit = false;
            col.oldData = JSON.parse(JSON.stringify(col));
            col.Sites = [];
            col.devices = [];
            if (col.WebSite)
              col.accountURLs = col.WebSite.toString().split(",");
            col.fieldChange = false;
            if (col.PasswordExists || col.UserNameExists || col.LoginExists)
              col.LoginExists = 1;
            else
              col.LoginExists = 0;
          });
          
          this.accountList = this.sortDefault(this.selectedColumns, this.accountList);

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

          this.paginatedAccountList = this.accountList.slice(0, this.itemsPerPage);
          this.filteredAccountList = this.accountList;
          this.accountList.forEach((obj) => {
            if (this.accountTypes && this.accountTypes.length >= 0) {
              var isTypeExit = this.accountTypes.find((item) => item.label == obj.type)
              if (!isTypeExit)
                this.accountTypes.push({ label: obj.type, value: obj.type })

            } else {
              this.accountTypes.push({ label: obj.type, value: obj.type })
            }

          });
          this.length = parseInt(this.accountList.length);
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

          this.loader.hide();
          if (response && response.hasOwnProperty('DatagridSettings'))
            this.prepareColumn(response['DatagridSettings']);
            
          this.cdref.detectChanges();
          //this.refreshCompanyName.emit();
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
    const isUsernameField = this.selectedColumns.findIndex(cs => (cs.field === "Username" || cs.field === "userName"));
    if (isUsernameField != -1 && (this.current_user && this.current_user['EnableUsernameSearch'] == 0)) {
      this.selectedColumns.splice(isUsernameField, 1);
    }
    else if (isUsernameField == -1 && this.current_user && this.current_user['EnableUsernameSearch'] == 1) {
      const usernameField = accountsColumns.find(cs => (cs.field === "Username" || cs.field === "userName"));
      this.selectedColumns.push(usernameField);
    }
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'Account') {
      this.getAccountList();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }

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

    if (this.filteredAccountList)
      this.paginatedAccountList = this.filteredAccountList.slice(event.first, end);
     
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
    this.advanceFilterLoad = false;
    if (this.dataTable.sortField) {
      var sortField = this.dataTable.sortField;
      if (!this.sortData) {
        this.sortData = {};
      }
      if (this.dataTable.sortOrder === 1) {
          this.sortData['sortType'] = 'Asc';
          this.sortData['field'] = sortField;
        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Accounts, this.sortData);
        if (sortField == "expireDate") {
          this.filteredAccountList = Object.assign([], this.filteredAccountList.sort(this.compareExpireDateAsc));
        }
        else {
          this.filteredAccountList = Object.assign([], this.filteredAccountList.sort(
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
        }
      } else if (this.dataTable.sortOrder === -1) {
          this.sortData['sortType'] = 'DESC';
          this.sortData['field'] = sortField;
        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Accounts, this.sortData);
        if (sortField == "expireDate") {
          this.filteredAccountList = Object.assign([], this.filteredAccountList.sort(this.compareExpireDateDesc));
        }
        else {
          this.filteredAccountList = Object.assign([], this.filteredAccountList.sort(
            this.firstSortBy(function (v1, v2) {
              const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : (v1[sortField] ? v1[sortField].toString():'');
              const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : (v2[sortField] ? v2[sortField].toString() : '');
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
    }

    this.paginatedAccountList = this.filteredAccountList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredAccountList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;

    try {
      this.filteredAccountList = this.utilities.searchCombined(config, this.accountList);
      this.paginatedAccountList = this.filteredAccountList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredAccountList.length;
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Account);

        if (value == "All")
          self.itemsPerPage = self.accountList.length;
        else
          self.itemsPerPage = value;
        self.paginatedAccountList = self.filteredAccountList.slice(0, self.itemsPerPage);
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
  //  event.stopPropagation();

  //  if (data.clientID) {
  //    if (data.company) {
  //      this.currentCompanyService.setCurrentCompany(data.clientID, data.company);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.clientID).subscribe(() => {
  //      });
  //    }
  //  }
  //}

  onCellClick(record) {
    record['page'] = 'list';
    this.addEditAccountModal.show(record, this.paginationObj);
    // this.addEditAccountModal.show(record);
    // this.router.navigate(['app/accounts/1/2']);

  }

  visibility(field: string): boolean {
    const hasField = this.selectedColumns.filter(col => col.field === field);
    if (hasField.length > 0) {
      return true;
    }
    return false;
  }

  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);
   // this.saveColumns(ColumnTypesEnum.Accounts, columns);
    this.orderChange = true;
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Account.csv');
  }

  detail(event, record) {
    if (record.isEdit == false) {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (record.clientID) {
          if (record.company) {
            this.currentCompanyService.setCurrentCompany(record.clientID, record.company);
            this.router.navigate(['app/accounts/' + record.clientID + '/' + record.accountID]);
          } else {
            this.currentCompanyService.setCurrentCompany(record.clientID).subscribe(() => {
              this.router.navigate(['app/accounts/' + record.clientID + '/' + record.accountID]);
            });
          }
        }

        localStorage.removeItem('IsCompanyUrl');
      }
    }
  }

  deleteAccount(account) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete Account ' + account.item + '?';
    this.confirmationMessageHeader = 'Delete Account';
    this.confirmationId = account.accountID;
    this.confirmationType = 'Account';
    this.AccountID = account.accountID;
    this.ClientID = account.clientID;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Account': this.confirmDeleteAccount(val);
        break;
    }
  }

  confirmDeleteAccount(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.AccountID, this.ClientID, 'Account').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langAccountDeletedSucces'));
            this.accountList = this.accountList.filter(x => x.accountID != this.AccountID);
            this.paginatedAccountList = this.accountList.slice(0, this.itemsPerPage);
            this.filteredAccountList = this.accountList;
            this.length = parseInt(this.accountList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);
            this.sidebarService.manualUpdate.next(true);
            this.sidebarService.getLeftMenu(Number(GlobalConstants.clientId));
          } else {
            if(response.Error)
            {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langErrorWhileDeletingAccount'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('error: ', error);
        this.toastr.error(this.translate.instant('langErrorWhileDeletingAccount'));
        this.closeConfirmation();
      });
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

  toggleUser(record) {
    const val = {
      inOut: record.inOut,
      id: record.accountID,
      clientID: record.clientID
    };
    this.statusAccountId = record.accountID;
    var index = this.paginatedAccountList.findIndex((obj) => obj.accountID == record.accountID);
    this.paginatedAccountList[index].oldData.inOut = record.inOut;
    this.confirmStatusModal.show(val, 'Account');
  }

  updateStatus(val?) {
    this.inOutNotes = val.InOutNotes ? val.InOutNotes:'';
    if (this.ismarkoutConfirmation === true) {
      if (val) {
        this.markoutConfirmation();
      }
      else {
        this.loader.hide();
        this.ismarkoutConfirmation = false;
        this.confirmStatusModal.close();
      }
    }
    else {
      if (val) {
        this.paginatedAccountList.filter(x => {
          if (x.accountID == val.id)
            x.inOut = val.inOut;
        });
      } else {
        this.paginatedAccountList.filter(x => {
          if (x.accountID == this.statusAccountId)
            x.inOut = !x.inOut;
        });
      }
    }
  }

  addAccount() {
    this.router.navigate(['/app/add-account']);
  }

  massDelete() {
    this.isPrintLables = false;
    this.isMassDelete = !this.isMassDelete;
  }

  printLabels() {
    this.isMassDelete = false;
    this.isPrintLables = !this.isPrintLables;
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.filteredAccountList.filter(x => {
      if (x.checked) {
        ids.push(x.accountID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('Account', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorWhileDeletingAccount'));
            } else {
              this.isMassDelete = false;
              this.getAccountList();
              this.toastr.success(this.translate.instant('langAccountDeletedSucces'));
              this.sidebarService.manualUpdate.next(true);
              this.sidebarService.getLeftMenu(Number(GlobalConstants.clientId));
            }
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }
    this.loader.hide();
  }

  massIn() {
    this.loader.show();
    const ids = [];
    this.paginatedAccountList.filter(x => {
      if (x.checked) {
        ids.push(x.accountID);
        x.inOut = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Account', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getAccountList();
              this.toastr.success(this.translate.instant('langMassChangeSuccess'));
            }
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }
    this.loader.hide();
  }

  massOut() {
    this.ismarkoutConfirmation = true;
    const ids = [];
    this.paginatedAccountList.filter(x => {
      if (x.checked) {
        ids.push(x.accountID);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'Account', true);
  }

  printSelectedLables() {
    const type = 'ac';
    const ids = [];
    this.accountList.filter(x => {
      if (x.checked) {
        ids.push(x.accountID);
      }
    });
    if (ids.length > 0) {
      this.printListModal.show(ids.join('-'), type, this.ClientID);
    } else {
      this.toastr.clear();
      this.toastr.error(this.translate.instant('langPleaseSelectOneObject'));
    }
  }

  accessList() {
    const obj = {
      type: 'Account',
      itemID: null,
      clientID: this.ClientID
    };
    this.accessListModalComponent.show(obj);
  }

  showUserName(record) {
    this.passwordsService.getUsername(record.credentialID, record.credentialType, record.clientID)
      .subscribe(response => {
        if (!this.shouldRequestAccess(response)) {
          if (this.utilities.copyToClipboard(response.UserName))
            this.toastr.success(this.translate.instant('langUsernameCopied'));
          else
            this.toastr.error(this.translate.instant('langErrorWhileCopyUsername'));
        }
        else if (response.hasOwnProperty("DisplayRequestAccess")) {
          if (response.DisplayRequestAccess === false) {
            this.toastr.error(response.Message, null, {
              enableHtml: true
            });
          }
          else
            this.requestAccess(record.clientID, response);
        }
        else {
          this.toastr.error(response["Message"], null, {
            enableHtml: true
          });
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  showPassword(record) {
    this.promptCredentialAccessReason(record.accountID).then(
      (val) => {
        this.sharedService.getPassword(record.credentialID, record.credentialType, record.clientID)
          .subscribe(response => {
            if (response) {
              if (response.hasOwnProperty("2FARequired")) {
                if (response.Error) {
                  this.toastr.error(response.Error);
                  this.loader.hide();
                }
                else {
                  if (response["2FAType"] == "DOTP") {
                    this.TwoFAcallBackType = "showPassword";
                    this.duoAuthModal.show(record.credentialID, record.credentialType, record.clientID, response["2FAType"]);
                  }
                  else {
                    // Prompt for 2FA
                    this.prompt2FA(record.credentialID, record.credentialType, null, response["2FAType"]).then(
                      (responsePassword) => {
                        if (responsePassword) {
                          if (!this.shouldRequestAccess(responsePassword)) {
                            if (this.utilities.copyToClipboard(responsePassword["Password"]))
                              this.toastr.success(this.translate.instant('langPasswordCopied'));
                            else
                              this.toastr.error(this.translate.instant('langErrorWhileCopyPassword'));
                          }
                          else if (responsePassword.hasOwnProperty("DisplayRequestAccess")) {
                            if (responsePassword["DisplayRequestAccess"] === false) {
                              this.toastr.error(responsePassword["Message"], null, {
                                enableHtml: true
                              });
                            }
                            else
                              this.requestAccess(record.clientID, response);
                          }
                          else {
                            this.toastr.error(responsePassword["Message"], null, {
                              enableHtml: true
                            });
                          }

                          this.loader.hide();
                        }
                        else {
                          this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                          this.loader.hide();
                        }
                      }, (err) => {
                        if (err)
                          this.toastr.error(err);
                        this.loader.hide();
                      });
                  }

                }
              }
              else {
                if (!this.shouldRequestAccess(response)) {
                  if (this.utilities.copyToClipboard(response.Password))
                    this.toastr.success(this.translate.instant('langPasswordCopied'));
                  else
                    this.toastr.error(this.translate.instant('langErrorWhileCopyPassword'));
                }
                else if (response.hasOwnProperty("DisplayRequestAccess")) {
                  if (response.DisplayRequestAccess === false) {
                    this.toastr.error(response.Message, null, {
                      enableHtml: true
                    });
                  }
                  else
                    this.requestAccess(record.clientID, response);
                }
                else {
                  this.toastr.error(response["Message"], null, {
                    enableHtml: true
                  });
                }
                this.loader.hide();
              }
            }
          });
      },
      (err) => {
        if (err)
          this.toastr.error(err);

        this.loader.hide();
      }
    );
  }

  copy2faCode(record: any) {

    this.loader.show();

    var self = this;

    const id = record.accountID || record.AccountID;

    var dohandleResponse = function (response) {
      if (response.Success) {
        try {
          var message = response.Message;
          var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
          if (message.Error || message.ERROR)
            self.toastr.error(message.Error || message.ERROR);
          else {
            self.utilities.copyToClipboard(message.OTP);
            var copyCodeMessage = self.translate.instant('langCopy2faCodeSuccess') + ' ' + self.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + self.translate.instant('langSeconds');
            self.toastr.success(copyCodeMessage, null, {
              enableHtml: true
            });

            var interval = setInterval(function () {
              timeLeft = timeLeft - 1;
              if (timeLeft == 0)
                clearInterval(interval);
              $(".timeLeft").html(timeLeft.toString());
            }, 1000)
          }
        }
        catch (e) {
          console.error(e);
          self.toastr.error(self.translate.instant('langCopy2faCodeError'));
        }
      }
      else {
        var message = response.Message;
        if (message.Error || message.ERROR) {
          self.toastr.error(message.Error || message.ERROR, null, { enableHtml: true});
        }
        else if (typeof response.Message === 'string') {
          self.toastr.error(response.Message);
        }
        else {
          self.toastr.error(self.translate.instant('langCopy2faCodeError'));
        }
      }
    }

    this.sharedService.getOTP(record.clientID,"Account", id)
      .subscribe(response => {
        if (response) {
          this.loader.hide();
          if (response.hasOwnProperty("2FARequired")) {
            if (response.Error) {
              this.toastr.error(response.Error);
              this.loader.hide();
            }
            else {
              if (response["2FAType"] == "DOTP") {
                this.TwoFAcallBackType = "copy2faCode";
                this.duoAuthModal.show(id, "Account", record.clientID, response["2FAType"], true);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(id, "Account", null, response["2FAType"], true).then(
                  (responsePassword) => {
                    if (responsePassword) {
                      dohandleResponse(responsePassword);
                    }
                    else {
                      this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
                      this.loader.hide();
                    }
                  }, (err) => {
                    if (err)
                      this.toastr.error(err);
                    this.loader.hide();
                  });
              }

            }
          }
          else {
            dohandleResponse(response);
          }
        }
      });
  }

  hideHelp() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideDescription = true
            localStorage.setItem('hideHelp', 'true')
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
    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Accounts, this.columns);

    // Case for user has configured the credentials not to be shown
    if (this.displayCredentialsInList === false) {
      this.columns = this.columns.filter(c => c.field !== 'credentials');
    }
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  moveSelected() {
    const ids = [];
    this.accountList.filter(x => {
      if (x.checked) {
        ids.push(x.accountID);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("Account", ids, this.ClientID, GlobalConstants.companyName);
    else
      this.toastr.error(this.translate.instant('langSelectAccountToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getAccountList();

  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  public printReport(): void {
    this.isPrintReport = !this.isPrintReport;
  }

  public onPrintReport(shouldGetPasswords,type): void {
    this.loader.show();
    const selectedAccounts: AccountDatagridItem[] = this.filteredAccountList.filter(d => d.checked);
    const accountsForPrinting = selectedAccounts.map(a => ({ AccountID: a.accountID, ClientID: a.clientID }));

    this.accountsService.printPdf(accountsForPrinting, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhilePrintingAccount'));
      throw error;
    });
  }

  parseLink(url) {
    return Helpers.parseLink(url.trim());
  }

  refreshSelectedCompanyGlobally() {
    this.refreshCompanyName.emit();
    if (GlobalConstants.clientId) {
      this.ClientID = Number(GlobalConstants.clientId);
    }
    this.getAccountList();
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
  //  this.saveColumns(ColumnTypesEnum.Accounts, this.selectedColumns);
    this.orderChange = true;
    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  getSortField(field) {
    if (field == "credentials") {
      field = "credentialID";
    }

    return field;
  }

  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getAccountList();
  }


  promptCredentialAccessReason(accountId) {

    var self = this;
    var promise = new Promise((resolve, reject) => {
      if (this.current_user.Prompt == "1") {
        this.modals = new ModalsService();
        this.modals.enqueue({
          title: 'Specify why you need this password.',
          input: 'text',
          inputAttributes: {
            autocapitalize: 'off'
          },
          showCancelButton: false,
          confirmButtonText: 'Submit',
          showLoaderOnConfirm: true,
          preConfirm: (reason) => {
            return new Promise(function (resolve, reject) {
              if (reason) {
                self.sharedService.submitPasswordAccessReason(reason, accountId, 'Account')
                  .subscribe(response => {
                    if (response.Save == 'Success') {
                      resolve(true);
                    } else {
                      reject('Some error occurs while submit reason!');
                    }
                  }, error => {
                    reject(error);
                  });
              }
              else
                reject("Please input reason");
            }).catch(error => {
              Swal.showValidationMessage(error)
            });
          },
          allowOutsideClick: () => !Swal.isLoading()
        }, DefaultPriorities.ACCESS_PASSWORD_REASON).subscribe(({ result }) => {
          if (result.isConfirmed) {
            resolve(result.value);
          }
          else
            reject("");
        });
      }
      else
        resolve(true);
    })

    return promise;

  }

  async duoAuthCompleted(response) {
    if (this.TwoFAcallBackType == "showPassword") {
      if (response) {
        if (!this.shouldRequestAccess(response)) {
          if (this.utilities.copyToClipboard(response["Password"]))
            this.toastr.success(this.translate.instant('langPasswordCopied'));
          else
            this.toastr.error(this.translate.instant('langErrorWhileCopyPassword'));
        }
        else
          this.requestAccess(this.duoAuthModal.clientId, response);

        this.loader.hide();
      }
      else if (response.hasOwnProperty("DisplayRequestAccess") && response.DisplayRequestAccess === false) {
        this.toastr.error(response.Message, null, {
          enableHtml: true
        });
      }
      else {
        this.toastr.error(this.translate.instant('langErrorWhileGetPassword'));
      }
    }
    else if (this.TwoFAcallBackType == "copy2faCode") {
      if (response.Success) {
        try {
          var message = response.Message;
          var timeLeft = 30 - (parseInt(message.Counter) - parseInt(message.ExpireIn));
          if (message.Error || message.ERROR)
            this.toastr.error(message.Error || message.ERROR);
          else {
            this.utilities.copyToClipboard(message.OTP);
            var copyCodeMessage = this.translate.instant('langCopy2faCodeSuccess') + ' ' + this.translate.instant('langExpireIn').toLowerCase() + ' : ' + '<span class="timeLeft">' + timeLeft + '</span> ' + this.translate.instant('langSeconds');
            this.toastr.success(copyCodeMessage, null, {
              enableHtml: true
            });

            var interval = setInterval(function () {
              timeLeft = timeLeft - 1;
              if (timeLeft == 0)
                clearInterval(interval);
              $(".timeLeft").html(timeLeft.toString());
            }, 1000)
          }
        }
        catch (e) {
          console.error(e);
          this.toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      }
      else {
        var message = response.Message;
        if (message.Error || message.ERROR) {
          this.toastr.error(message.Error || message.ERROR);
        }
        else if (typeof response.Message === 'string') {
          this.toastr.error(response.Message);
        }
        else {
          this.toastr.error(this.translate.instant('langCopy2faCodeError'));
        }
      }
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

          if (this.accountType.length <= 0)
            await this.getAccountType();

          this.isDoAllEdit = true;
          this.paginatedAccountList.forEach(async (record) => {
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
    } else {

      if (this.accountType.length <= 0)
        this.getAccountType();

      this.isDoAllEdit = true;
      this.paginatedAccountList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedAccountList.forEach((obj) => {
      if (!obj.item) {
        this.isValidate = false;
        this.toastr.error(this.translate.instant('langPleaseprovideanaccountname'));
        return;
      }
    });
    if (this.isValidate) {
      this.editObjectCount = 0;
      this.loader.show();
      this.doSaveAllField();
    } else {
      this.toastr.error(this.translate.instant('langPleaseprovideanaccountname'));
      return;
    }
  }

  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedAccountList.length) {
      var record = this.paginatedAccountList[this.editObjectCount];
      await this.saveField(record, true);
      this.editObjectCount++;
      this.doSaveAllField();
    }
    else {
      this.loader.hide();
    }
  }

  doEditCancel(record) {
    const expireDate = record.oldData.expireDate;
    var index = this.paginatedAccountList.findIndex((obj) => obj.accountID == record.accountID);

    this.paginatedAccountList[index] = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedAccountList[index].expireDate = expireDate ? new Date(expireDate) : undefined;

    this.paginatedAccountList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedAccountList[index].isEdit = false;
    this.filteredAccountList[index].isEdit = false;
  }

  doAllEditCancel() {
    this.cancelSaveShow = false;
    this.editShow = true;
    this.paginatedAccountList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  async doEdit(record) {
    record.isEdit = true;
    this.oldType = record.itemTypeID;
    if (this.isDoAllEdit == false) {
      if (this.accountType.length <= 0)
        await this.getAccountType();

    }
    await this.getSiteListForEdit({ value: record.clientID, record: record }, "Account");
    await this.getDeviceList({ value: record.clientID, record: record });
  }

  async saveField(record, bulkEdit = false) {
    const expireDate = record.expireDate;
    const body: any = new URLSearchParams();
    body.set("ItemType", "Account");
    body.set("ItemID", record.accountID);
    body.set("Method", "Edit");
    for (const [key, value] of Object.entries(record)) {
      if (value != record.oldData[key]) {
        // Data change.
        if (key == 'item' && !record.item) {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langPleaseprovideanaccountname'));
          return;
        }
        if (key == 'expireDate') {
          var d1 = new Date(value as Date);
          var d2 = new Date(record.oldData[key]);
          var dif = d1.getTime() !== d2.getTime();

          if (dif) {
            record[key] = record[key] ? this.sharedService.convertDate(record[key]) : "!<ac>!";
            body.set(this.getInlineEditField(key, "Account").toString(), record[key]);
            record.fieldChange = true;
          }
        }
        else if (key == 'itemTypeID' || key == 'SiteID' || key == 'DeviceID') {
          if (record[key] == 0 || record[key] == '0')
            body.set(this.getInlineEditField(key, "Account").toString(), "!<ac>!");
          else {
            if (key == 'itemTypeID')
              this.oldTypeUpdated = true;

            body.set(this.getInlineEditField(key, "Account").toString   (), this.getEditValue(record[key]));
          }
          record.fieldChange = true;
        }
        else {
          if (this.getInlineEditField(key, "Account") != '') {
            body.set(this.getInlineEditField(key, "Account").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
        }
      }
    }
    var index = this.paginatedAccountList.findIndex((item) => item.accountID == record.accountID);

    if (record.fieldChange) {
      if (bulkEdit == false) {
        this.loader.show();
      }

      const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();


      if (response) {
        //this.paginatedAccountList[index].isEdit = false;
        if (response.Save && response.Save === true) {


          this.paginatedAccountList[index] = JSON.parse(JSON.stringify(record));
          this.paginatedAccountList[index].expireDate = expireDate ? new Date(expireDate) : undefined;
          //this.paginatedAccountList[index].SiteID = record.SiteID == 0 || record.SiteID == '0' ? '' : record.SiteID;
          //this.paginatedAccountList[index].itemTypeID = record.itemTypeID == 0 || record.itemTypeID == '0' ? '' : record.itemTypeID;
          this.paginatedAccountList[index].oldData = JSON.parse(JSON.stringify(this.paginatedAccountList[index]));
          this.isAnyRecordSave = true;
          if (bulkEdit == false) {
            if (this.oldType != this.paginatedAccountList[index].AccountTypeID) {
              const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
              this.sidebarService.getLeftMenu(Number(clientId), true);
            }
            this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
          }

          this.paginatedAccountList[index].isEdit = false;
          this.filteredAccountList[index].isEdit = false;
          this.paginatedAccountList[index].checked = record.checked;
          this.paginatedAccountList[index].checked = record.checked;
        }
        else {
          this.paginatedAccountList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedAccountList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedAccountList[index] = JSON.parse(JSON.stringify(record.oldData));
        this.paginatedAccountList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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

      this.paginatedAccountList[index].fieldChange = false;
    }
    else {
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.paginatedAccountList[index].isEdit = false;
      this.filteredAccountList[index].isEdit = false;
      if (bulkEdit == false)
        this.toastr.error(this.translate.instant('langNothingToUpdate'));
    }

    if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedAccountList.length - 1)) {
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

  async getAccountType() {
    this.loader.show();
    await this.sharedService.getTypes('Account')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.accountType.push({ label: x.AccountType, value: +x.AccountTypeID });
          });

        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        console.log('error: ', error);
      });
  }

  changeAccountType(accountObject, record) {
    var accountObj = this.accountType.find((obj) => obj.value == accountObject.value);
    record.type = accountObj.label;
  }

  checkValue(record) {
    var index = this.accountList.findIndex((item) => item.accountID == record.accountID);
    this.accountList[index].checked = record.checked;
  }


  compareExpireDateAsc(a, b) {
    // nulls sort after anything else
    if (a.expireDate == undefined || a.expireDate == null || a.expireDate === "") {
      return -1;
    }
    else if (b.expireDate == undefined || b.expireDate == null || b.expireDate === "") {
      return 1;
    }
    else
      return a.expireDate.getTime() - b.expireDate.getTime()
  }


  compareExpireDateDesc(a, b) {
    if (a.expireDate == undefined || a.expireDate == null || a.expireDate === "") {
      return 1;
    }
    else if (b.expireDate == undefined || b.expireDate == null || b.expireDate === "") {
      return -1;
    }
    else
      return b.expireDate.getTime() - a.expireDate.getTime()
  }

  onFilter(event, dt) {
    try {
      this.filteredAccountList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.accountList);
      this.paginatedAccountList = this.filteredAccountList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredAccountList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  getSelectedColumns(ObjectType,response) {
    this.loader.show()
    this.sharedService.getSetting(ObjectType + '-All').subscribe(columnDataForAll => {
      if (columnDataForAll && columnDataForAll.length > 0 && columnDataForAll[0].JSONData['defaultColumns']) {
        if (this.columns && (this.ClientID || GlobalConstants.clientId)) {
          var companyFieldIndex = columnDataForAll[0].JSONData['defaultColumns'].findIndex((field) => field.field == 'company');
          if (companyFieldIndex != -1)
            columnDataForAll[0].JSONData['defaultColumns'][companyFieldIndex].selected = false
        }
       }
      this.selectedColumnForAll = columnDataForAll;
      this.sharedService.getSetting(ObjectType + '-' + this.AccountTypeID).subscribe(columnData => {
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
        this.loader.hide()
      }, error => {
        this.loader.hide()
        this.toastr.error(this.translate.instant('langErrorGettingColumns'));
        throw error;
      });
    });

  }

  prepareColumn(data) {
    if (data && data.length > 0 && data[0].JSONData && data[0].JSONData['defaultColumns']) {
      this.selectedColumns = data[0].JSONData['defaultColumns'].filter(c => c.selected === true);;
      this.columns = data[0].JSONData['defaultColumns'];
      this.reorderColumns(this.selectedColumns);
    }
    else {
      this.prepareColumns();
    }
  }

  saveDefaultAllColumns(event) {
    this.saveColumns(ColumnTypesEnum.Accounts, event,true);
  }

  get2faRecoveryCodes(record: any) {
    this.loader.show();
    this.accountsService.getTwoFARecoveryCodes(record.accountID).subscribe(response => {
      if (response) {
        if (response.Success) {
          Swal.fire({
            icon: 'info',
            title: this.translate.instant('lang2faRecoveryCodes'),
            html: response.Message.replace(/(?:\r\n|\r|\n)/g, '<br>'),
            confirmButtonText: 'Ok',
            showCancelButton: false,
          });
          this.loader.hide();
        }
        else {
          this.toastr.error(response.Message);
          this.loader.hide();
        }
      }
    }, error => {
      console.log('Error: ', error);
      this.loader.hide();
    });
  }
  
  async getDeviceList(data) {
    this.loader.show();
    await this.sharedService.getLists('DeviceList', data.value)
      .subscribe(response => {
        if (response) {
          data.record.devices = [{ label: 'Select Device', value: 0 }];
          response.filter(x => {
            data.record.devices.push({ label: x.hostname, value: +x.deviceid });
          });
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  
  changeDevice($event, record) {
    var devicesObj = record.devices.find((obj) => obj.value == $event.value);
    if (devicesObj.value != '' && devicesObj.value != '0')
      record.DeviceName = devicesObj.label;
    else
      record.DeviceName = '';
  }

  onChangeAccountColumns(selectedColumns) {
    const isUsernameField = this.selectedColumns.findIndex(cs => (cs.field === "Username" || cs.field === "userName"));
    if (isUsernameField != -1 && (this.current_user && this.current_user['EnableUsernameSearch'] == 0)) {
      this.toastr.warning(this.translate.instant('langUsernameColumnDisplayPolicy'));
      this.selectedColumns.splice(isUsernameField, 1);
    }
    else {
      selectedColumns.filter(x => {
        if (!x.selected) x.selected = true;
      });
      //const columns = Object.assign([], selectedColumns);
      //this.saveColumns(ColumnTypesEnum.Accounts, columns);

      this.orderChange = true;
      this.reorderColumns(selectedColumns);
    }
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedAccountList.filter(x => {
      if (x.checked) {
        ids.push(x.accountID);
        x.inOut = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Account', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getAccountList();
              this.toastr.success(this.translate.instant('langMassChangeSuccess'));
            }
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }
    this.loader.hide();
  }

  doShowHideOutOfServiceObject() {
    if (this.showHideOutOfServiceObject == null || this.showHideOutOfServiceObject == true) {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = false;
      this.getAccountList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getAccountList();
    }
  }


  hideCompayColumnIfClientID() {
    if (this.columns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = this.columns.findIndex((field) => field.field == 'company');
      if (companyFieldIndex != -1) 
        this.columns[companyFieldIndex].selected=false
    }
    if (accountsColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = accountsColumns.findIndex((field) => field.field == 'company');
      if (companyFieldIndex != -1)
        accountsColumns[companyFieldIndex].selected = false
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



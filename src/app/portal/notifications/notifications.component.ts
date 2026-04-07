import { ChangeDetectorRef, Component, ElementRef, EventEmitter, HostBinding, Injector, OnInit, Output, ViewChild } from '@angular/core';
import { __core_private_testing_placeholder__ } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Subject, Subscription } from 'rxjs';
import { LoaderService } from '../../components/loader/loader.service';
import { AppConfig } from '../../app.config';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { CurrentCompanyService } from '../../services/current-company.service';
import { DateFormatService } from '../../services/date-format.service';
import { KEYS } from '../../services/keys';
import { Utilities } from '../../services/utilities';
import { SharedService } from '../../shared/shared.service';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { ColumnTypesEnum, notificationsColumns } from '../utils/datagrid-columns';
import { Helpers } from '../../core/helpers/customHelpers';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent extends PortalListingBase implements OnInit {

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  moment = moment;
  @HostBinding('class') classes = 'account-page';
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('filter') filter: ElementRef;
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();

  private paramsSub: Subscription;
  notificationList: any;
  notificationResponse: any;
  filteredNotificationList: any;
  paginatedNotificationList: any;
  AccountTypeID = 0;
  ClientID = 0;
  loading: boolean = false;
  optionHTML = 'Manage';
  $navbar: any;
  rows: Array<any> = [];
  columns: Array<any> = notificationsColumns;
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
  NotificationID: number;
  statusAccountId: number;
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  isPrintLables: boolean = false;
  isPrintError: boolean = false;
  canAddCredentialColumn: boolean = false;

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

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    public appConfig: AppConfig,
    el: ElementRef,
    private cdref: ChangeDetectorRef,
    private _toastr: ToastrService,
    protected utilities: Utilities,
    private _sharedService: SharedService,
    private _dateFormatService: DateFormatService,
    private currentCompanyService: CurrentCompanyService,
    private sidebarService: SidebarService,
    private _loader: LoaderService,
    injector: Injector,
  ) {
    super(injector);
    this.getDateTimeFormat();
    this.queryprms = '';

    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    this._sharedService.setTitle('Notification List')


    this.paramsSub = route.params.subscribe(params => {
      this.AccountTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.ACCOUNT_TYPE_ID, `${this.AccountTypeID}`)

      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
        this.columns = this.columns.filter(x => x.field != 'clientname');
      }

      this.paramsSub = this.route.queryParams
        // tslint:disable-next-line: no-shadowed-variable
        .subscribe(params => {
          this.queryprms = "";
          if (params.Search) {
            this.config.filtering.filterString = params.Search
          }

          if (params.ClientID) {
            this.ClientID = Number(params.ClientID);
            this.currentCompanyService.setCurrentCompany(params.ClientID).subscribe(res => {
              this.sidebarService.getLeftMenu(this.ClientID);
            });
          }


          if (Object.keys(params).length == 0) {
            this.queryprms = ""
          }
          if (params.Deleted) {
            this.queryprms = `${'&Deleted='}${params['Deleted']}`;
            this.isShowDeleted = true;
          }
          else {
            this.isShowDeleted = false;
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
          if (Number(params['ClassID'])) {
            this.queryprms += `&ClassID=${params['ClassID']}`;
          }
          this.hideDescription = localStorage.getItem('hideHelp') ? true : false
          this.getNotificationList();

          if (this.ClientID) {
            this.columns = this.columns.filter(x => x.field != 'company');
          }

        });

    });

    this.hidePortalObjectListOptionsColumn = this._sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }

    this.el = el;

    this.prepareColumns();

    this.itemsPerPage = _sharedService.itemsPerPage;

  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  getNotificationList() {
    this._loader.show();
    if (this.dataTable) {
      if (!this.dataTable.sortField) {
        this._sharedService.getNotifications().subscribe(notifications => {
          this._loader.hide();
          this.notificationList = notifications.slice(1, -1);
          this.paginatedNotificationList = this.notificationList.slice(0, this.itemsPerPage);
          this.filteredNotificationList = this.notificationList;
          this.length = parseInt(this.notificationList.length);
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          if (this.config.filtering.filterString) {
            this.filter.nativeElement.value = this.config.filtering.filterString;
            this.changeFilter(this.config);
          }

          this._loader.hide();
          this.cdref.detectChanges();
        });
      }
    }
  }

  ngOnInit(): void {
    this.selectedColumns = this.columns.filter(col => col.selected === true);
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'Account') {
      this.getNotificationList();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }

    this.cdref.detectChanges();
  }

  ngOnDestroy() {
    this.paramsSub.unsubscribe();
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  setColumns(col) {
    alert(col);
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedNotificationList = this.filteredNotificationList.slice(event.first, end);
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
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        this.filteredNotificationList = Object.assign([], this.filteredNotificationList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return -1;
            } else if (sortV1 > sortV2) {
              return 1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] ? v2['item'].toLowerCase() : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
        ));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredNotificationList = Object.assign([], this.filteredNotificationList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return 1;
            } else if (sortV1 > sortV2) {
              return -1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortKb1 = v1['item'] ? v1['item'].toLowerCase() : '';
              const sortKb2 = v2['item'] ? v2['item'].toLowerCase() : '';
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

    this.paginatedNotificationList = this.filteredNotificationList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredNotificationList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this._loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;

    try {
      this.filteredNotificationList = this.utilities.searchCombined(config, this.notificationList);
      this.paginatedNotificationList = this.filteredNotificationList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredNotificationList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedNotificationList = this.filteredNotificationList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  onCellClick(record) {
    record['page'] = 'list';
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

    const onlyInA = this.columns.filter(this.utilities.comparer(this.selectedColumns));
    const onlyInB = this.selectedColumns.filter(this.utilities.comparer(this.columns));

    const result = onlyInA.concat(onlyInB);
    result.filter(x => {
      if (x.selected) x.selected = false;
      columns.push(x);
    });
    localStorage.setItem('SelectedNotificationsColumns', JSON.stringify(columns));
    this.saveSelectedColumns(columns);
  }

  saveSelectedColumns(columns) {
    this._sharedService.setColumns('Notifications', columns)
      .subscribe(response => {
        if (response && response.status != "success") {
          this._toastr.error("Unable to save columns", "Something went wrong");
        }
      }, (error) => {
        console.log("Error: ", error)
      })
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Notifications.csv');
  }

  detail(event, record) {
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

  deleteNotification(notification) {
    console.log(notification);
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete this notification?';
    this.confirmationMessageHeader = 'Delete Account';
    this.confirmationId = notification.accountID;
    this.confirmationType = 'Notification';
    this.NotificationID = notification.accountID;
    this.ClientID = notification.clientID;
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  confirmationEvent(event: any) {
    console.log(event);
  }

  updateStatus(val?) {
    if (val) {
      this.paginatedNotificationList.filter(x => {
        if (x.accountID == val.id)
          x.inOut = val.inOut;
      });
    } else {
      this.paginatedNotificationList.filter(x => {
        if (x.accountID == this.statusAccountId)
          x.inOut = !x.inOut;
      });
    }
  }

  deleteSelected() {
    this._loader.show();
    const ids = [];
    this.filteredNotificationList.filter(x => {
      if (x.checked) {
        ids.push(x.accountID);
      }
    });

    if (ids.length > 0) {
      this._sharedService.massDelete('Account', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this._toastr.error('Error deleteing accounts');
            } else {
              this.isMassDelete = false;
              this.getNotificationList();
              this._toastr.success('Accounts deleted successfully');
              this.sidebarService.manualUpdate.next(true);
              this.sidebarService.getLeftMenu(Number(GlobalConstants.clientId));
            }
          }
          this._loader.hide();
        }, error => {
          console.log('error: ', error);
          this._loader.hide();
        });
    }
    this._loader.hide();
  }

  accessList() {
    const obj = {
      type: 'Account',
      itemID: null,
      clientID: this.ClientID
    };
  }

  hideHelp() {
    this._sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideDescription = true
            localStorage.setItem('hideHelp', 'true')
            this._toastr.clear();
            this._toastr.success('To enable the help click your name on the top right corner and select "Unhide Help"', '', {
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
    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Notifications, this.columns);

    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  refreshSelectedCompanyGlobally() {
    this.refreshCompanyName.emit();
    if (GlobalConstants.clientId) {
      this.ClientID = Number(GlobalConstants.clientId);
    }
    this.getNotificationList();
  }

  canAllowShowDeletedOption () {
    if (GlobalConstants.clientId != "0" && GlobalConstants.clientId != "" && GlobalConstants.clientId != null) {
      if (this.current_user.AccessLevel > 9)
        return true;
    }

    return false;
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
    this.saveColumns(ColumnTypesEnum.Notifications, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
  clearNotifi() {
    this.sharedService.clearNotifi()
      .subscribe(response => {
        if (response) {
          const responseData=response.replace(/<\/?[^>]+(>|$)/g, "");
          this.toastr.success(responseData);
          this.getNotificationList();
        }
      });
  }
}

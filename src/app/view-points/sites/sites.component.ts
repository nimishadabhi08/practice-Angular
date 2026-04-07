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
  AfterViewInit
} from '@angular/core';
import { SitesService } from './sites.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { of, Subject, Subscription } from 'rxjs';
import { User } from '../../login/login.model';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { AddEditSiteModal } from './add-edit-site/add-edit-site.component';
import { KEYS } from '../../services/keys';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { TranslateService } from '@ngx-translate/core';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { AppConfig } from '../../app.config';
import { MoveSiteComponent } from './move-site/move-site.component';
import { SiteDatagridItem } from '../../shared/models/site-datagrid-item';
import { concatMap, finalize, skip, takeUntil } from 'rxjs/operators';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../../portal/base-classes/portal-listing-base';
import { SiteReportModel } from './models/site-report.model';
import { ColumnTypesEnum, sitesColumns } from '../../portal/utils/datagrid-columns';
import { LoaderService } from '../../components/loader/loader.service';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';
import { AddAddressComponent } from '../../shared/add-address/add-address.component';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
declare const google: any;
import {isEmpty} from 'lodash';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';

@Component({
  selector: 'app-sites',
  templateUrl: './sites.component.html',
  styleUrls: ['./../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SitesComponent extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @HostBinding('class') classes = 'account-page';
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('addEditSiteModal', { static: true }) addEditSiteModal: AddEditSiteModal;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild('moveSiteModal', { static: true }) moveSiteModal: MoveSiteComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild('addSiteAddressModal', { static: true }) addSiteAddressModal: AddAddressComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  user = new User();
  siteList: any;
  siteResponse: any;
  filteredSiteList: any;
  paginatedSitesList: any;
  SiteTypeID = null;
  optionHTML = 'Manage';
  iconHTML = '<i class=\'fi flaticon-user\'></i> ';
  rows: Array<any> = [];
  columns: Array<any> = sitesColumns;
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
  ClientID: number = 0;
  queryprms: any;
  current_user: any;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  SiteID: any;
  isConfirmation: boolean = false;
  statusSiteId: number;
  el: ElementRef;
  isMassDelete: boolean = false;

  hideDescription: boolean = false;

  language: string = "en";
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  addressList: any = [];
  reportName: string = '';
  recordForAddressUpdates: any;
  address: any;
  isAnyRecordSave: boolean = false;
  sortData: any;

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected sitesService: SitesService,
    protected utilities: Utilities,
    el: ElementRef,
    private currentCompanyService: CurrentCompanyService,
    public appConfig: AppConfig,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    private sidebarService: SidebarService,
    public injector: Injector,
  ) {
    super(injector);
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }
    this.canShowHideOutServiceObjects(this.current_user);
    this.sharedService.setTitle('Site List');
    this.objectType = ColumnTypesEnum.Sites
    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.SiteTypeID = params['id'] ? params['id'] : 0;
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }
      this.paramsSub = this.route.queryParams
        // tslint:disable-next-line: no-shadowed-variable
        .subscribe(params => {
          this.queryprms = '';
          //if (params.Search) {
          //  this.config.filtering.filterString = params.Search
          //}
          if (params.ClientID) {
            this.ClientID = Number(params.ClientID);
            this.currentCompanyService.setCurrentCompany(params.ClientID).subscribe(res => {
              this.sidebarService.getLeftMenu(this.ClientID);
            });
          }
          
          if (Object.keys(params).length == 0) {
            this.queryprms = ""
          }
          if (params.Search) {
            this.queryprms = `${'&Search='}${params['Search']}`;
          }
          if (params.Expire) {
            this.queryprms = `${'&Expire='}${params['Expire']}`;
          }
          //if (params.O) {
          //  this.queryprms = `${'&O='}${params['O']}`;
          //}
          if (params["O"] && params["O"] == "1") {
            this.showHideOutOfServiceObject = true;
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
          if (params.History) {
            this.queryprms += `&History=${params['History']}`;
          }
          this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

          if (!this.forceReloadGrid)
            this.forceReloadGrid = true;

          this.getSiteList();
        });
    });

    this.el = el;

    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Sites);
    this.prepareColumns();
    this.itemsPerPage = this.sharedService.itemsPerPage;
    if (Helpers.getParameterByName('reportName') != null) {
      this.reportName = "- " + Helpers.getParameterByName('reportName');
    }
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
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

  getSiteList() {
    this.hideCompayColumnIfClientID();
    if (this.dataTable && !this.advanceFilterLoad) {
      
      if ((!this.dataTable.sortField || this.forceReloadGrid) && isEmpty(this.dataTable.filters)) {
        this.loader.show();

        this._executedReportService.getReportIfExist().pipe(
          takeUntil(this._ngUnsubscribe),
          concatMap((executedReport) => {


            if (!(this.router.url.includes('reportName'))) {
              executedReport = null;
              this.reportName = '';
              this.selectedColumns = sitesColumns.filter(c => c.selected === true);;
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
                    this.selectedColumns = sitesColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = sitesColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              return this.sharedService.getSiteList(this.SiteTypeID, this.ClientID, this.queryprms, this.showHideOutOfServiceObject);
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

          if (response.length <= 0 && (this.current_user.DisabledFeatures && this.current_user.DisabledFeatures.includes('Sites'))) {
            this.toastr.error(this.translate.instant('langAccessDenied'), '', { enableHtml: true, timeOut: 5000, });
            this.loader.hide();
            return;
          }


          this.forceReloadGrid = false;
          this.siteResponse = response;
          this.siteList = response.dataGrid;
          this.siteList.map((col) => {
            col.login = col.userName && col.password ? 'True' : 'False';
            col.type = this.iconHTML + ' ' + col.FirstName + ' ' + col.LastName;
            col.optionHTML = this.optionHTML;
            col.inout = col.inout == null ? true : col.inout;
            col.contactid = col.contactid == 0 ? null : col.contactid;
            col.isEdit = false;
            col.addressList = [];
            col.contactList = [];
            col.oldData = JSON.parse(JSON.stringify(col));
            col.fieldChange = false;
          });

          this.siteList = this.sortDefault(this.selectedColumns, this.siteList);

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

          this.paginatedSitesList = this.siteList.slice(0, this.itemsPerPage);
          this.filteredSiteList = this.siteList;
          this.length = parseInt(this.siteList.length);
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);

          // Load Maps

          // this.initMap();

          if (this.config.filtering.filterString) {
            this.filter.nativeElement.value = this.config.filtering.filterString;
            this.changeFilter(this.config);
          }



          if (this.sortData) {
            this.dataTable.sortField = this.sortData['field'];
            this.dataTable.sortOrder = this.sortData['sortType'] == 'Asc' ? 1 : -1;
            this.changeSort();
          }

          if (this.paginationObj) {
            this.itemsPerPage = Number(this.paginationObj.rows);
            this.paginator.changePage(this.paginationObj.page);
          }

          this.cdref.detectChanges();
          this.loader.hide();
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

  ngOnDestroy() {
    this.paramsSub.unsubscribe();
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
    this._executedReportService.setReport(null);
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'Site') {
      this.getSiteList();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }

    this.cdref.detectChanges();
  }

  public changePage(event, config) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);

    this.paginationObj = {
      first: event.first,
      page: event.page,
      pageCount: event.pageCount,
      rows: event.rows,
    }

    if (this.filteredSiteList)
       this.paginatedSitesList = this.filteredSiteList.slice(event.first, end);
  }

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

        this.filteredSiteList = Object.assign([], this.filteredSiteList.sort(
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

        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Accounts, this.sortData);
        this.filteredSiteList = Object.assign([], this.filteredSiteList.sort(
            this.firstSortBy(function (v1, v2) {
              const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : (v1[sortField] ? v1[sortField].toString() : '');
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

    this.paginatedSitesList = this.filteredSiteList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredSiteList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredSiteList = this.utilities.searchCombined(config, this.siteList);
      this.paginatedSitesList = this.filteredSiteList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredSiteList.length;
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

    // let filteredData = this.changeFilter(this.siteList, this.config);
    // let sortedData = this.changeSort(filteredData, this.config);
    // this.rows = page && config.paging ? this.changePage(page, sortedData) : sortedData;
    // this.length = sortedData.length;
  }

  onPageLengthChange(event) {
    var value = event.currentTarget.value;
    var self = this;

    var timerInterval = null;

    var doProcess = function () {
      self.loader.show();
      setTimeout(async function () {
        await self.saveDefaultItemsPerPage(value, ObjectType.Site);

        if (value == "All")
          self.itemsPerPage = self.siteList.length;
        else
          self.itemsPerPage = value;
        self.paginatedSitesList = self.filteredSiteList.slice(0, self.itemsPerPage);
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

  public onCellClick(data: any): any {
    const record = {
      siteID: data.siteid,
      clientID: data.clientid,
      page: 'list'
    };
    this.addEditSiteModal.show(record, this.paginationObj);
    // switch (data.column) {
    //   case "optionHTML":
    //     this.addEditAccountModal.show(data.row);
    //     break;
    //   case "item":
    //     this.detailsAccountModal.show(data.row, 2, false);
    //     break;
    //   case "company":
    //     localStorage.setItem("clientId", data.row.clientID);
    //     localStorage.setItem("company", data.row.company);
    //     window.location.reload();
    //     break;
    //   case "login":
    //     this.detailsAccountModal.show(data.row, 2, true);
    //     break;
    //   case "expireDate":
    //     this.detailsAccountModal.show(data.row, 5, false);
    //     break;
    //   default: break;
    // }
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
    this.saveColumns(ColumnTypesEnum.Sites, columns);
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Sites.csv');
  }

  contact(record, event) {
    this.stopPropagation(event);

    if (record.clientid) {
      if (record.clientname) {
        this.currentCompanyService.setCurrentCompany(record.clientid, record.clientname);
      } else {
        this.currentCompanyService.setCurrentCompany(record.clientid).subscribe(() => {
        });
      }
    }
  }

  detail(event, record) {
    if (record.isEdit == false) {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (record.clientid) {
          if (record.clientname) {
            this.currentCompanyService.setCurrentCompany(record.clientid, record.clientname);
            this.router.navigate(['app/sites/' + record.clientid + '/' + record.siteid]);
          } else {
            this.currentCompanyService.setCurrentCompany(record.clientid).subscribe(() => {
              this.router.navigate(['app/sites/' + record.clientid + '/' + record.siteid]);
            });
          }
        }
      }
    }
  }

  deleteSite(record) {
    this.confirmationMessage = 'Are you sure you want to delete ?';
    this.confirmationMessageHeader = 'Delete Site';
    this.confirmationId = record.siteid;
    this.confirmationType = 'Site';
    this.SiteID = record.siteid;
    this.ClientID = record.clientid;
    this.isConfirmation = true;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Site': this.confirmDeleteSite(val);
        break;
      case 'Address': this.confirmDeleteAddress(val); break;
    }
  }

  confirmDeleteSite(val: number) {
    if (val) {
      this.sitesService.deleteSite(this.SiteID, this.ClientID).subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langSiteDeleteSuccess'));
            this.siteList = this.siteList.filter(x => x.siteid != this.SiteID);
            this.paginatedSitesList = this.siteList.slice(0, this.itemsPerPage);
            this.filteredSiteList = this.siteList;
            this.length = parseInt(this.siteList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);

            this.sidebarService.manualUpdate.next(true);
            this.sidebarService.getLeftMenu(Number(GlobalConstants.clientId));
          }
          else if (response.Status == "ActionRequired") {
            this.moveSiteModal.show(this.SiteID, this.ClientID, response);
          }
          else {
            if (response.Message) {
              this.toastr.error(response.Message,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langSiteDeleteError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langSiteDeleteError'));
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
      inOut: record.inout,
      id: record.siteid,
      clientID: record.clientid
    };
    this.statusSiteId = record.siteid;
    var index = this.paginatedSitesList.findIndex((obj) => obj.siteid == record.siteid);
    this.paginatedSitesList[index].oldData.inout = record.inout;
    this.confirmStatusModal.show(val, 'site');
  }

  addSite() {
    this.router.navigate(['/app/add-site']);
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  async deleteSelected() {

    const ids = [];
    const clientIDs = [];
    this.filteredSiteList.filter(x => {
      if (x.checked) {
        ids.push(x.siteid);
        if (clientIDs.indexOf(x.clientid) < 0) {
          clientIDs.push(x.clientid);
        }
      }
    });


    var canSkipMove = true;
    var self = this;
    var doMassDelete = function (clientID = "") {
      self.loader.show();
      self.sharedService.massDelete('Site', ids.join('-'), canSkipMove, clientID)
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              self.toastr.error(self.translate.instant('langSiteDeleteError'));
            } else {
              if (canSkipMove == false) {
                if (response.Status == "ActionRequired") {
                  self.moveSiteModal.show(ids, clientID, response,true);
                }
                else if (response.Status == "Success") {
                  self.isMassDelete = false;
                  self.getSiteList();
                  self.toastr.success(self.translate.instant('langSiteDeleteSuccess'));
                  self.sidebarService.manualUpdate.next(true);
                  self.sidebarService.getLeftMenu(Number(GlobalConstants.clientId));
                }
                else {
                  self.toastr.error(self.translate.instant('langFailed'));
                }
              }
              else {
                if (response.Status == "Success") {
                  self.isMassDelete = false;
                  self.getSiteList();
                  self.toastr.success(self.translate.instant('langSiteDeleteSuccess'));
                  self.sidebarService.manualUpdate.next(true);
                  self.sidebarService.getLeftMenu(Number(GlobalConstants.clientId));
                }
                else {
                  self.toastr.error(self.translate.instant('langFailed'));
                }
              }
            }
          }
          self.loader.hide();
        }, error => {
          console.log('error: ', error);
          self.loader.hide();
        });
    }

    if (ids.length > 0) {

      if (clientIDs.length > 1) {
        // Multiple client found so move is not possible.
        const result = await Swal.fire({
          icon: 'warning',
          title: this.translate.instant('langWarning'),
          text: this.translate.instant('langMultipleClientSelected'),
          showCancelButton: true,
          showConfirmButton: true,
          backdrop: false,
          confirmButtonText: this.translate.instant('langOk'),
        });

        if (result.isConfirmed) {
          canSkipMove = true;
          doMassDelete("");
        }
      }
      else {
        const result = await Swal.fire({
          icon: 'warning',
          title: this.translate.instant('langWarning'),
          text: this.translate.instant('langPromptToMove'),
          showCancelButton: true,
          showConfirmButton: true,
          backdrop: false,
          cancelButtonText: this.translate.instant('langNo'),
          confirmButtonText: this.translate.instant('langYes'),
        });

        if (result.isConfirmed) {
          canSkipMove = false;
        }

        doMassDelete(clientIDs[0]);
      }
    }


  }

  massIn() {
    this.loader.show();
    const ids = [];
    this.paginatedSitesList.filter(x => {
      if (x.checked) {
        ids.push(x.siteid);
        x.inout = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Site', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getSiteList();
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
    this.paginatedSitesList.filter(x => {
      if (x.checked) {
        ids.push(x.siteid);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'Site', true);
   
  }

  updateStatus(val?) {
    this.inOutNotes = val.InOutNotes ? val.InOutNotes : '';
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
        this.paginatedSitesList.filter(x => {
          if (x.siteid == val.id)
            x.inout = val.inOut;
        });
      } else {
        this.paginatedSitesList.filter(x => {
          if (x.siteid == this.statusSiteId)
            x.inout = !x.inout;
        });
      }
    }
  }

  public removeAddress(siteId: number) {
    const site = this.paginatedSitesList.find(i => i.siteid === siteId);
    site.address = null;
    site.address2 = null;
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Sites, this.columns);
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  moveSelected() {
    const ids = [];
    this.siteList.filter(x => {
      if (x.checked) {
        ids.push(x.siteid);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("Site", ids);
    else
      this.toastr.error(this.translate.instant('langSelectSitesToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getSiteList();
  }

  deleteMultipleCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getSiteList();
  }

  moveSiteCompleted() {
    this.siteList = this.siteList.filter(x => x.siteid != this.SiteID);
    this.paginatedSitesList = this.siteList.slice(0, this.itemsPerPage);
    this.filteredSiteList = this.siteList;
    this.length = parseInt(this.siteList.length);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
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
    const selectedObjects: SiteDatagridItem[] = this.filteredSiteList.filter(d => d.checked);
    const printableObjects: SiteReportModel[] = selectedObjects.map(o => ({
      ID: o.siteid,
      ClientID: o.clientid
    }));
    this.sitesService.printReport(printableObjects, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingSitesError'));
      throw error;
    });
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
    this.saveColumns(ColumnTypesEnum.Sites, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getSiteList();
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

          this.isDoAllEdit = true;
          this.paginatedSitesList.forEach(async (record) => {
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
      this.isDoAllEdit = true;
      this.paginatedSitesList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedSitesList.forEach((obj) => {
      if (!obj.name)
        this.isValidate = false;
    });
    if (this.isValidate) {
      this.editObjectCount = 0;
      this.loader.show();
      this.doSaveAllField();
    } else {
      this.toastr.error(this.translate.instant('langProvideSiteName'));
      return;
    }
  }

  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedSitesList.length) {
      var record = this.paginatedSitesList[this.editObjectCount];
      await this.saveField(record, true);
      this.editObjectCount++;
      this.doSaveAllField();
    }
    else {
      this.loader.hide();
    }
  }

  doEditCancel(record) {
    var index = this.paginatedSitesList.findIndex((obj) => obj.siteid == record.siteid);

    this.paginatedSitesList[index] = JSON.parse(JSON.stringify(record.oldData));

    this.paginatedSitesList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedSitesList[index].isEdit = false;
    this.filteredSiteList[index].isEdit = false;
  }

  doEdit(record) {
    record.isEdit = true;
    this.getAddressListForEdit({ value: record.clientid, record: record }, "Site");
    this.getContactListForEdit({ value: record.clientid, record: record }, "Site");
  }

  async saveField(record, bulkEdit = false) {

    const body: any = new URLSearchParams();
    body.set("ItemType", "Site");
    body.set("ItemID", record.siteid);
    body.set("Method", "Edit");
    for (const [key, value] of Object.entries(record)) {
      if (value != record.oldData[key]) {
        // Data change.
        if (key == 'name' && !record.name) {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langProvideSiteName'));
          return;
        }
        if (key == 'addressID' || key == 'contactid') {
          if (record[key] == 0 || record[key] == '0' || record[key] == null || record[key] == '')
            body.set(this.getInlineEditField(key, "Site").toString(), "!<ac>!");
          else
            body.set(this.getInlineEditField(key, "Site").toString(), this.getEditValue(record[key]));
          record.fieldChange = true;
        }
        else {
          if (this.getInlineEditField(key, "Site") != '') {
            body.set(this.getInlineEditField(key, "Site").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
        }
      }
    }
    var index = this.paginatedSitesList.findIndex((item) => item.siteid == record.siteid);

    if (record.fieldChange) {
      if (bulkEdit == false) {
        this.loader.show();
      }
      const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();

      if (response) {
        //this.paginatedSitesList[index].isEdit = false;
        if (response.Save && response.Save === true) {
          this.paginatedSitesList[index] = JSON.parse(JSON.stringify(record));
          //this.paginatedSitesList[index].addressID = record.addressID == 0 || record.addressID == '0' ? '' : record.addressID;
          //this.paginatedSitesList[index].contactid = record.contactid == 0 || record.contactid == '0' ? '' : record.contactid;
          this.paginatedSitesList[index].oldData = JSON.parse(JSON.stringify(record));

          this.isAnyRecordSave = true;
          if (bulkEdit == false)
            this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));

          this.paginatedSitesList[index].isEdit = false;
          this.filteredSiteList[index].isEdit = false;
          this.paginatedSitesList[index].checked = record.checked;
        }
        else {
          this.paginatedSitesList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedSitesList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedSitesList[index] = JSON.parse(JSON.stringify(record.oldData));
        this.paginatedSitesList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
      this.paginatedSitesList[index].fieldChange = false;
    }
    else {
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.paginatedSitesList[index].isEdit = false;
      this.filteredSiteList[index].isEdit = false;
      if (bulkEdit == false)
        this.toastr.error(this.translate.instant('langNothingToUpdate'));
    }
    if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedSitesList.length - 1)) {
      this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.isAnyRecordSave = false;
    }
  }

  changeAddress(addressObject, record) {
    var addressObj = record.addressList.find((obj) => obj.value == addressObject.value);
    if (addressObj.value != '' && addressObj.value != '0')
      record.address = addressObj.label;
    else {
      record.address = '';
      record.address2 = '';
    }

  }

  onContactChange(contactObject, record) {
    var contactObj = record.contactList.find((obj) => obj.value == contactObject.value);
    if (contactObj.value != '' && contactObj.value != '0')
      record.FirstName = contactObj.label;
    else {
      record.FirstName = '';
      record.LastName = '';
    }
  }


  doAllEditCancel() {
    this.cancelSaveShow = false;
    this.editShow = true;
    this.paginatedSitesList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  checkValue(record) {
    var index = this.siteList.findIndex((item) => item.siteid == record.siteid);
    this.siteList[index].checked = record.checked;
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
        var index = this.paginatedSitesList.findIndex((obj) => obj.siteid == this.recordForAddressUpdates.siteid);
        this.paginatedSitesList[index].address = '';
        this.paginatedSitesList[index].addressID = 0;
        this.paginatedSitesList[index].oldData.address = '';
        this.paginatedSitesList[index].oldData.addressID = 0;
        this.getAddressListForEdit({ value: this.recordForAddressUpdates.clientid, record: this.recordForAddressUpdates }, "Site");
      }

      this.closeConfirmation();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeletingAddress'));
      throw error;
    });
  }

  updateAddress(address) {
    var index = this.paginatedSitesList.findIndex((obj) => obj.siteid == this.recordForAddressUpdates.siteid);
    var checkAddressIsNew = this.recordForAddressUpdates.addressList.find((obj) => obj.value == address.value);
    if (checkAddressIsNew) {
      this.paginatedSitesList[index].address = address.label;
      this.paginatedSitesList[index].oldData.address = address.label;
    }
    this.getAddressListForEdit({ value: this.recordForAddressUpdates.clientid, record: this.recordForAddressUpdates }, "Site");
  }

  onFilter(event, dt) {
    try {
      this.filteredSiteList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.siteList);
      this.paginatedSitesList = this.filteredSiteList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredSiteList.length;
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
      this.getSiteList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getSiteList();
    }
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedSitesList.filter(x => {
      if (x.checked) {
        ids.push(x.siteid);
        x.inout = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Site', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getSiteList();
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

  hideCompayColumnIfClientID() {
    if (this.columns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = this.columns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        this.columns[companyFieldIndex].selected = false
    }

    if (sitesColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = sitesColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        sitesColumns[companyFieldIndex].selected = false
    }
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

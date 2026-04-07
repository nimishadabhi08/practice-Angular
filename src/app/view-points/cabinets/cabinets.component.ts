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
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject, Subscription } from 'rxjs';
import { User } from '../../login/login.model';
import { CabinetsService } from './cabinets.service';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { AddEditcabinetModal } from './add-edit-cabinet/add-edit-cabinet.template';
import { KEYS } from './../../services/keys';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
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
import { cabinetsColumns, ColumnTypesEnum } from '../../portal/utils/datagrid-columns';
import { LoaderService } from '../../components/loader/loader.service';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';
import { AddAddressComponent } from '../../shared/add-address/add-address.component';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { isEmpty } from 'lodash';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';

@Component({
  selector: 'app-cabinets',
  templateUrl: './cabinets.component.html',
  styleUrls: ['./../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class CabinetsComponent extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @HostBinding('class') classes = 'account-page';
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('addEditcabinetModal', { static: true }) addEditcabinetModal: AddEditcabinetModal;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild('addSiteAddressModal', { static: true }) addSiteAddressModal: AddAddressComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  user = new User();
  cabinetResponse: any;
  cabinetList: any;
  CabinetTypeID = null;
  filteredCabinetList: any;
  paginatedCabinetsList: any;
  optionHTML = 'Manage';
  iconHTML = '<i class=\'fi flaticon-user\'></i> ';
  rows: Array<any> = [];
  columns: Array<any> = cabinetsColumns;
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
  el: ElementRef;
  cabinetId: number;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  isMassDelete: boolean = false;

  hideDescription: boolean = false;

  language: string = "en";
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  reportName: string = "";
  recordForAddressUpdates: any;
  isAnyRecordSave: boolean = false;
  sortData: any;

  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected cabinetsService: CabinetsService,
    el: ElementRef,
    protected utilities: Utilities,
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
    this.objectType = ColumnTypesEnum.Cabinets;
    this.sharedService.setTitle('Cabinet List');
    this.canShowHideOutServiceObjects(this.current_user);

    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.CabinetTypeID = params['id'] ? params['id'] : 0;
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }
    });
    this.paramsSub = this.route.queryParams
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

        // Update query string parameters
        this.queryprms += this.getQueryParamsString(this.route);

        this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

        if (!this.forceReloadGrid)
          this.forceReloadGrid = true;

        this.getCabinetList();
      });

    this.el = el;
    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Cabinets);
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

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'Cabinets') {
      this.getCabinetList();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }

    this.cdref.detectChanges();
  }

  getCabinetList() {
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
              this.selectedColumns = cabinetsColumns.filter(c => c.selected === true);;
            }

            if (executedReport) {
              const { result, response } = executedReport;
              // Set selected columns according to the response
              try {
                if (result && result.dataGrid && result.dataGrid.length > 0) {
                  result.dataGrid.forEach((obj) => obj['FacilityName'] = obj.CabinetFacilityName);
                 }
                if (response && response.ResultColumns && response.ResultColumns.length > 0) {
                  const resultColumns = JSON.parse(response.ResultColumns);
                  if (resultColumns && resultColumns.length > 0) {
                    this.selectedColumns = resultColumns;
                  }
                  else {
                    // Add default columns if empty array is provided
                    this.selectedColumns = cabinetsColumns.filter(c => c.selected === true);
                  }
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = cabinetsColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              return this.sharedService.getCabinetList(this.CabinetTypeID, this.ClientID, this.queryprms, this.showHideOutOfServiceObject);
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
          this.cabinetResponse = response;
          this.cabinetList = response.dataGrid;
          this.cabinetList.map((col) => {
            col.login = col.userName && col.password ? 'True' : 'False';
            col.type = this.iconHTML + ' ' + col.FirstName + ' ' + col.LastName;
            col.optionHTML = this.optionHTML;
            col.inout = col.inout == null ? true : col.inout;
            col.ContactID = col.ContactID == 0 ? null : col.ContactID;
            col.Facilities = [];
            col.Sites = [];
            col.addressList = [];
            col.isEdit = false;
            col.contactList = [];
            col.oldData = JSON.parse(JSON.stringify(col));
            col.fieldChange = false;
          });

          this.cabinetList = this.sortDefault(this.selectedColumns, this.cabinetList);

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

          this.paginatedCabinetsList = this.cabinetList.slice(0, this.itemsPerPage);
          this.filteredCabinetList = this.cabinetList;
          this.length = parseInt(this.cabinetList.length);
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

  public changePage(event, config) {
    // let start = (page.page - 1) * page.itemsPerPage;
    // let end = page.itemsPerPage > -1 ? (start + page.itemsPerPage) : data.length;
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);

    this.paginationObj = {
      first: event.first,
      page: event.page,
      pageCount: event.pageCount,
      rows: event.rows,
    }

    if (this.filteredCabinetList)
      this.paginatedCabinetsList = this.filteredCabinetList.slice(event.first, end);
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

        this.filteredCabinetList = Object.assign([], this.filteredCabinetList.sort(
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
        this.filteredCabinetList = Object.assign([], this.filteredCabinetList.sort(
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

    this.paginatedCabinetsList = this.filteredCabinetList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredCabinetList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredCabinetList = this.utilities.searchCombined(config, this.cabinetList);
      this.paginatedCabinetsList = this.filteredCabinetList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredCabinetList.length;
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

    // let filteredData = this.changeFilter(this.cabinetList, this.config);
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Cabinet);

        if (value == "All")
          self.itemsPerPage = self.cabinetList.length;
        else
          self.itemsPerPage = value;
        self.paginatedCabinetsList = self.filteredCabinetList.slice(0, self.itemsPerPage);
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

  //  if (data.ClientID) {
  //    if (data.company) {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID, data.company);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID).subscribe(() => {
  //      });
  //    }
  //  }
  //}

  public onCellClick(data: any): any {
    const obj = {
      clientID: data.ClientID,
      siteID: data.SiteID,
      page: 'list'
    };
    this.addEditcabinetModal.show(obj, this.paginationObj);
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
    this.saveColumns(ColumnTypesEnum.Cabinets, columns);
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Cabinets.csv');
  }

  contact(record, event) {
    this.stopPropagation(event);

    if (record.ClientID) {
      if (record.clientname) {
        this.currentCompanyService.setCurrentCompany(record.ClientID, record.clientname);
      } else {
        this.currentCompanyService.setCurrentCompany(record.ClientID).subscribe(() => {
        });
      }
    }
  }

  detail(event, record) {
    if (record.isEdit == false) {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (record.ClientID) {
          if (record.clientname) {
            this.currentCompanyService.setCurrentCompany(record.ClientID, record.clientname);
            this.router.navigate(['app/cabinets/' + record.ClientID + '/' + record.SiteID]);
          } else {
            this.currentCompanyService.setCurrentCompany(record.ClientID).subscribe(() => {
              this.router.navigate(['app/cabinets/' + record.ClientID + '/' + record.SiteID]);
            });
          }
        }
      }
    }
  }

  toggleUser(record) {
    const val = {
      inOut: record.inout,
      id: record.SiteID,
      clientID: record.ClientID
    };
    this.cabinetId = record.SiteID;
    var index = this.paginatedCabinetsList.findIndex((obj) => obj.SiteID == record.SiteID);
    this.paginatedCabinetsList[index].oldData.inout = record.inout;
    this.confirmStatusModal.show(val, 'Cabinet');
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
        this.paginatedCabinetsList.filter(x => {
          if (x.SiteID == val.id)
            x.inout = val.inOut;
        });
      } else {
        this.paginatedCabinetsList.filter(x => {
          if (x.SiteID == this.cabinetId)
            x.inout = !x.inOut;
        });
      }
    }
  }

  deleteCabinet(record) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete Cabinet?';
    this.confirmationMessageHeader = 'Delete Cabinet';
    this.confirmationId = record.SiteID;
    this.confirmationType = 'Cabinet';
    this.cabinetId = record.SiteID;
    this.ClientID = record.clientid;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Cabinet': this.confirmDeleteAccount(val);
        break;
      case 'Address': this.confirmDeleteAddress(val); break;
    }
  }

  confirmDeleteAccount(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.cabinetId, this.ClientID, 'Cabinet').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langCabinetDeleteSuccess'));
            this.cabinetList = this.cabinetList.filter(x => x.SiteID != this.cabinetId);
            this.paginatedCabinetsList = this.cabinetList.slice(0, this.itemsPerPage);
            this.filteredCabinetList = this.cabinetList;
            this.length = parseInt(this.cabinetList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);

            this.sidebarService.manualUpdate.next(true);
            this.sidebarService.getLeftMenu(Number(GlobalConstants.clientId));
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langCabinetDeleteFailed'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langCabinetDeleteFailed'));
        this.closeConfirmation();
      });
    } else {
      this.closeConfirmation();
    }
  }

  addCabinets() {
    this.router.navigate(['/app/add-cabinets']);
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.filteredCabinetList.filter(x => {
      if (x.checked) {
        ids.push(x.SiteID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('Cabinet', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langCabinetDeleteFailed'));
            } else {
              this.isMassDelete = false;
              this.getCabinetList();
              this.toastr.success(this.translate.instant('langCabinetDeleteSuccess'));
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
    this.paginatedCabinetsList.filter(x => {
      if (x.checked) {
        ids.push(x.SiteID);
        x.inout = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Cabinet', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getCabinetList();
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
    this.paginatedCabinetsList.filter(x => {
      if (x.checked) {
        ids.push(x.SiteID);
        x.inout = false;
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'Cabinet', true);

  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public removeAddress(siteId: number) {
    const cabinet = this.paginatedCabinetsList.find(i => i.SiteID === siteId);
    cabinet.address = null;
    cabinet.address2 = null;
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Cabinets, this.columns);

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

  moveSelected() {
    const ids = [];
    this.cabinetList.filter(x => {
      if (x.checked) {
        ids.push(x.SiteID);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("Cabinet", ids);
    else
      this.toastr.error(this.translate.instant('langKindlySelectCabinetToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getCabinetList();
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
    const selectedObjects: CabinetDatagridItem[] = this.filteredCabinetList.filter(d => d.checked);
    const objectsForPrinting = selectedObjects.map(o => ({ CabinetID: o.SiteID, ClientID: o.ClientID }))

    this.cabinetsService.printPdf(objectsForPrinting, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingCabinetError'));
      throw error;
    });
  }

  site(record, event: MouseEvent) {
    this.stopPropagation(event);
    console.log(record.ClientID);
    this.currentCompanyService.setCurrentCompany(record.CabinetSiteID, record.CabinetSiteName);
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
    this.saveColumns(ColumnTypesEnum.Cabinets, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getCabinetList();
  }

  doEdit(record) {
    record.isEdit = true;

    this.getSiteListForEdit({ value: record.ClientID, record: record }, "Cabinet");
    this.getFacilityListForEdit({ value: record.ClientID, record: record }, "Cabinet");
    this.getAddressListForEdit({ value: record.ClientID, record: record }, "Cabinet");
    this.getContactListForEdit({ value: record.ClientID, record: record }, "Cabinet");
  }

  doEditCancel(record) {
    var index = this.paginatedCabinetsList.findIndex((obj) => obj.ObjectID == record.ObjectID);

    this.paginatedCabinetsList[index] = JSON.parse(JSON.stringify(record.oldData));

    this.paginatedCabinetsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedCabinetsList[index].isEdit = false;
    this.filteredCabinetList[index].isEdit = false;
  }



  changeCabinetFacility($event, record) {
    var facilityObj = record.Facilities.find((obj) => obj.value == $event.value);
    if (facilityObj.value != '' && facilityObj.value != '0')
      record.FacilityName = facilityObj.label;
    else
      record.FacilityName = '';
  }
  changeCabinetSite($event, record) {
    var facilityObj = record.Sites.find((obj) => obj.value == $event.value);
    if (facilityObj.value != '' && facilityObj.value != '0')
      record.CabinetSiteName = facilityObj.label;
    else
      record.CabinetSiteName = '';
  }

  changeAddress($event, record) {
    var addressObj = record.addressList.find((obj) => obj.value == $event.value);
    if (addressObj.value != '' && addressObj.value != '0')
      record.address = addressObj.label;
    else {
      record.address = '';
      record.address2 = '';
    }
  }
  changeContacts($event, record) {
    var contactObj = record.contactList.find((obj) => obj.value == $event.value);
    if (contactObj.value != '' && contactObj.value != '0')
      record.FirstName = contactObj.label;
    else {
      record.FirstName = '';
      record.LastName = '';
    }
  }

  async saveField(record, bulkEdit = false) {
    this.isValidate = true;
    if (bulkEdit == false) {
      if (!record.Name || record.CabinetSiteID == '')
        this.isValidate = false;
    }
    if (this.isValidate) {
      const body: any = new URLSearchParams();
      body.set("ItemType", "Cabinet");
      body.set("ItemID", record.ObjectID);
      body.set("Method", "Edit");
      for (const [key, value] of Object.entries(record)) {
        if (value != record.oldData[key]) {
          // Data change.
          if (key == 'addressID' || key == 'CabinetFacilityID' || key == 'CabinetSiteID' || key == 'ContactID') {
            if (record[key] == 0 || record[key] == '0' || record[key] == null || record[key] == '')
              body.set(this.getInlineEditField(key, "Cabinet").toString(), "!<ac>!");
            else
              body.set(this.getInlineEditField(key, "Cabinet").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
          else {
            if (this.getInlineEditField(key, "Cabinet") != '') {
              body.set(this.getInlineEditField(key, "Cabinet").toString(), this.getEditValue(record[key]));
              record.fieldChange = true;
            }
          }
        }
      }
      var index = this.paginatedCabinetsList.findIndex((item) => item.ObjectID == record.ObjectID);

      if (record.fieldChange) {
        if (bulkEdit == false) {
          this.loader.show();
        }
        const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();

        if (response) {
          //this.paginatedCabinetsList[index].isEdit = false;
          if (response.Save && response.Save === true) {
            this.paginatedCabinetsList[index] = JSON.parse(JSON.stringify(record));
            //this.paginatedCabinetsList[index].KBCategoryID = record.CabinetFacilityID == 0 || record.CabinetFacilityID == '0' ? '' : record.CabinetFacilityID;
            //this.paginatedCabinetsList[index].CabinetSiteID = record.CabinetSiteID == 0 || record.CabinetSiteID == '0' ? '' : record.CabinetSiteID;
            //this.paginatedCabinetsList[index].addressID = record.addressID == 0 || record.addressID == '0' ? '' : record.addressID;
            //this.paginatedCabinetsList[index].ContactID = record.ContactID == 0 || record.ContactID == '0' ? '' : record.ContactID;
            this.paginatedCabinetsList[index].oldData = JSON.parse(JSON.stringify(record));

            this.isAnyRecordSave = true;
            if (bulkEdit == false)
              this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));

            this.paginatedCabinetsList[index].isEdit = false;
            this.filteredCabinetList[index].isEdit = false;
            this.paginatedCabinetsList[index].checked = record.checked;
          }
          else {
            this.paginatedCabinetsList[index] = JSON.parse(JSON.stringify(record.oldData));
            this.paginatedCabinetsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
          this.paginatedCabinetsList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedCabinetsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedCabinetsList[index].fieldChange = false;
      }
      else {
        this.cancelSaveShow = false;
        this.editShow = true;
        this.isDoAllEdit = true;
        this.paginatedCabinetsList[index].isEdit = false;
        this.filteredCabinetList[index].isEdit = false;
        if (bulkEdit == false)
          this.toastr.error(this.translate.instant('langNothingToUpdate'));
      }
      if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedCabinetsList.length - 1)) {
        this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
        this.cancelSaveShow = false;
        this.editShow = true;
        this.isDoAllEdit = true;
        this.isAnyRecordSave = false;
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

          this.isDoAllEdit = true;

          this.paginatedCabinetsList.forEach(async (record) => {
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

      this.paginatedCabinetsList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedCabinetsList.forEach((obj) => {
      if (!obj.Name || obj.CabinetSiteID == '')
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
    if (this.editObjectCount < this.paginatedCabinetsList.length) {
      var record = this.paginatedCabinetsList[this.editObjectCount];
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
    this.paginatedCabinetsList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  checkValue(record) {
    var index = this.cabinetList.findIndex((item) => item.ObjectID == record.ObjectID);
    this.cabinetList[index].checked = record.checked;
  }


  addAddress(record?, val?, addressId?) {
    this.recordForAddressUpdates = record;
    var selectedRelationshipCompanyName = record.clientname ? record.clientname : '';
    this.addSiteAddressModal.show(val, addressId, record.ClientID, selectedRelationshipCompanyName);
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
        var index = this.paginatedCabinetsList.findIndex((obj) => obj.ObjectID == this.recordForAddressUpdates.ObjectID);
        this.paginatedCabinetsList[index].address = '';
        this.paginatedCabinetsList[index].addressID = 0;
        this.paginatedCabinetsList[index].oldData.address = '';
        this.paginatedCabinetsList[index].oldData.addressID = 0;
        this.getAddressListForEdit({ value: this.recordForAddressUpdates.ClientID, record: this.recordForAddressUpdates }, "Site");
      }

      this.closeConfirmation();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeletingAddress'));
      throw error;
    });
  }

  updateAddress(address) {
    var index = this.paginatedCabinetsList.findIndex((obj) => obj.ObjectID == this.recordForAddressUpdates.ObjectID);
    var checkAddressIsNew = this.recordForAddressUpdates.addressList.find((obj) => obj.value == address.value);
    if (checkAddressIsNew) {
      this.paginatedCabinetsList[index].address = address.label;
      this.paginatedCabinetsList[index].oldData.address = address.label;
    }
    this.getAddressListForEdit({ value: this.recordForAddressUpdates.ClientID, record: this.recordForAddressUpdates }, "Site");
  }

  onFilter(event, dt) {
    try {
      this.filteredCabinetList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.cabinetList);
      this.paginatedCabinetsList = this.filteredCabinetList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredCabinetList.length;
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
      this.getCabinetList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getCabinetList();
    }
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedCabinetsList.filter(x => {
      if (x.checked) {
        ids.push(x.SiteID);
        x.InOut = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Cabinet', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getCabinetList();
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


    if (cabinetsColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = cabinetsColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        cabinetsColumns[companyFieldIndex].selected = false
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

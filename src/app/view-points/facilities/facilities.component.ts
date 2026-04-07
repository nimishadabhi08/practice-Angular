import {
  Component,
  OnInit,
  HostBinding,
  ViewEncapsulation,
  ViewChild,
  ChangeDetectorRef,
  OnDestroy,
  AfterViewChecked,
  ElementRef,
  Injector,
  AfterViewInit
} from '@angular/core';
import { FacilitiesService } from './facilities.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, Subject, Subscription } from 'rxjs';
import { User } from '../../login/login.model';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Utilities } from './../../services/utilities';
import { AddEditFacilitiesModal } from './add-edit-facilites/add-edit-facilities.template';
import { KEYS } from '../../services/keys';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { TranslateService } from '@ngx-translate/core';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { AppConfig } from '../../app.config';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { FacilityDatagridItem } from '../../shared/models/facility-datagrid-item';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../../portal/base-classes/portal-listing-base';
import { ColumnTypesEnum, facilitiesColumns } from '../../portal/utils/datagrid-columns';
import { LoaderService } from '../../components/loader/loader.service';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';
import { AddAddressComponent } from '../../shared/add-address/add-address.component';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { isEmpty } from 'lodash';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';

@Component({
  selector: 'app-facilities',
  templateUrl: './facilities.component.html',
  styleUrls: ['./../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class FacilitiesComponent extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @HostBinding('class') classes = 'account-page';
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('addEditFacilitiesModal', { static: true }) addEditFacilitiesModal: AddEditFacilitiesModal;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild('addSiteAddressModal', { static: true }) addSiteAddressModal: AddAddressComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  user = new User();
  facilityResponse: any;
  facilityList: any;
  filteredFacilityList: any;
  paginatedFacilitiesList: any;
  FacilityTypeID = null;
  optionHTML = 'Manage';
  iconHTML = '<i class=\'fi flaticon-user\'></i> ';
  rows: Array<any> = [];
  columns: Array<any> = facilitiesColumns;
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
  ClientID: number;
  selectedColumns: any = [];
  queryprms: any;
  current_user: any;
  facilityId: any;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  isConfirmation: boolean = false;
  statusFacilityId: number;
  isMassDelete: boolean = false;

  hideDescription: boolean = false;

  language: string = "en";
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  reportName: string = '';

  facilityTypes: any = [];
  recordForAddressUpdates: any;
  isAnyRecordSave: boolean = false;
  sortData: any;
  facilitesTypes: any = [];
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected facilitiesService: FacilitiesService,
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
    this.canShowHideOutServiceObjects(this.current_user);
    this.sharedService.setTitle('Facility List');
    this.objectType = ColumnTypesEnum.Facilities
    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.FacilityTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.FACILITY_TYPE_ID, `${this.FacilityTypeID}`)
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

        if (params["O"] && params["O"] == "1") {
          this.showHideOutOfServiceObject = true;
        }

        // Update query string parameters
        this.queryprms = this.getQueryParamsString(this.route);

        this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

        if (!this.forceReloadGrid)
          this.forceReloadGrid = true;

        this.getFacilityList();
      });

    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Facilities);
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

  getFacilityList() {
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
              this.selectedColumns = facilitiesColumns.filter(c => c.selected === true);;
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
                    this.selectedColumns = facilitiesColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = facilitiesColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              return this.sharedService.getFacilityList(this.FacilityTypeID, this.ClientID, this.queryprms, this.showHideOutOfServiceObject);
            }
          })
        ).subscribe(response => {
          if (response) {
            if (response.AccessDenied == true) {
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
            this.facilityResponse = response;
            this.facilityList = response.dataGrid;
            this.facilityList.map((col) => {
              col.login = col.userName && col.password ? 'True' : 'False';
              col.type = this.iconHTML + ' ' + col.FirstName + ' ' + col.LastName;
              col.optionHTML = this.optionHTML;
              col.inout = col.inout == null ? true : col.inout;
              col.ContactID = col.ContactID == 0 ? null : col.ContactID;
              col.isEdit = false;
              col.addressList = [];
              col.contactList = [];
              col.Sites = [];
              col.oldData = JSON.parse(JSON.stringify(col));
              col.fieldChange = false;
            });

            this.facilityList = this.sortDefault(this.selectedColumns, this.facilityList);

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

            this.paginatedFacilitiesList = this.facilityList.slice(0, this.itemsPerPage);
            this.filteredFacilityList = this.facilityList;
            this.facilityList.forEach((obj) => {
              if (this.facilitesTypes && this.facilitesTypes.length >= 0) {
                var isTypeExit = this.facilitesTypes.find((item) => item.label == obj.facilitytype)
                if (!isTypeExit)
                  this.facilitesTypes.push({ label: obj.facilitytype, value: obj.facilitytype })

              } else {
                this.facilitesTypes.push({ label: obj.facilitytype, value: obj.facilitytype })
              }

            });
            this.length = parseInt(this.facilityList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);

            if (this.config.filtering.filterString) {
              this.filter.nativeElement.value = this.config.filtering.filterString;
              this.changeFilter(this.config);
            }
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

    if (init && init == 'Facility') {
      this.getFacilityList();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }

    this.cdref.detectChanges();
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

    if (this.filteredFacilityList)
      this.paginatedFacilitiesList = this.filteredFacilityList.slice(event.first, end);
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

        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Facilities, this.sortData);
        this.filteredFacilityList = Object.assign([], this.filteredFacilityList.sort(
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
              const sortItem1 = v1['Name'] ? v1['Name'].toString().toLowerCase() : '';
              const sortItem2 = v2['Name'] ? v2['Name'].toString().toLowerCase() : '';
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

        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Facilities, this.sortData);
        this.filteredFacilityList = Object.assign([], this.filteredFacilityList.sort(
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
              const sortItem1 = v1['Name'] ? v1['Name'].toString().toLowerCase() : '';
              const sortItem2 = v2['Name'] ? v2['Name'].toString().toLowerCase() : '';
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

    this.paginatedFacilitiesList = this.filteredFacilityList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredFacilityList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }
  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredFacilityList = this.utilities.searchCombined(config, this.facilityList);
      this.paginatedFacilitiesList = this.filteredFacilityList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredFacilityList.length;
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

    // let filteredData = this.changeFilter(this.facilityList, this.config);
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Facility);

        if (value == "All")
          self.itemsPerPage = self.facilityList.length;
        else
          self.itemsPerPage = value;
        self.paginatedFacilitiesList = self.filteredFacilityList.slice(0, self.itemsPerPage);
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
  //    if (data.clientname) {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID, data.clientname);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID).subscribe(() => {
  //      });
  //    }
  //  }
  //}

  public onCellClick(data: any): any {
    const obj = {
      facilityID: data.FacilityID,
      clientID: data.ClientID,
      page: 'list'
    };
    this.addEditFacilitiesModal.show(obj, this.paginationObj);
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
    this.saveColumns(ColumnTypesEnum.Facilities, columns);
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Facilities.csv');
  }

  site(record, event) {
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
            this.router.navigate(['app/facilities/' + record.ClientID + '/' + record.FacilityID]);
          } else {
            this.currentCompanyService.setCurrentCompany(record.ClientID).subscribe(() => {
              this.router.navigate(['app/facilities/' + record.ClientID + '/' + record.FacilityID]);
            });
          }
        }
      }
    }
  }


  deleteFacility(record) {
    this.confirmationMessage = 'Are you sure you want to delete ?';
    this.confirmationMessageHeader = `Delete ${record.Name}`;
    this.confirmationId = record.FacilityID;
    this.confirmationType = 'Facility';
    this.facilityId = record.FacilityID;
    this.ClientID = record.ClientID;
    this.isConfirmation = true;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Facility': this.confirmDeleteNetwork(val);
        break;
      case 'Address': this.confirmDeleteAddress(val); break;
    }
  }

  confirmDeleteNetwork(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.facilityId, this.ClientID, 'Facility').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langFacilityDeletedSuccess'));
            this.facilityList = this.facilityList.filter(x => x.FacilityID != this.facilityId);
            this.paginatedFacilitiesList = this.facilityList.slice(0, this.itemsPerPage);
            this.filteredFacilityList = this.facilityList;
            this.length = parseInt(this.facilityList.length);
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
              this.toastr.error(this.translate.instant('langFacilityDeleteError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langFacilityDeleteError'));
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
      id: record.FacilityID,
      clientID: record.ClientID
    };
    this.statusFacilityId = record.FacilityID;
    var index = this.paginatedFacilitiesList.findIndex((obj) => obj.FacilityID == record.FacilityID);
    this.paginatedFacilitiesList[index].oldData.inout = record.inout;
    this.confirmStatusModal.show(val, 'Facility');
  }

  addFacility() {
    this.router.navigate(['/app/add-facility']);
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.filteredFacilityList.filter(x => {
      if (x.checked) {
        ids.push(x.FacilityID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('Facility', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langFacilityDeleteError'));
            } else {
              this.isMassDelete = false;
              this.getFacilityList();
              this.toastr.success(this.translate.instant('langFacilityDeletedSuccess'));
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
    this.paginatedFacilitiesList.filter(x => {
      if (x.checked) {
        ids.push(x.FacilityID);
        x.inout = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Facility', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getFacilityList();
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
    this.paginatedFacilitiesList.filter(x => {
      if (x.checked) {
        ids.push(x.FacilityID);
        x.inout = false;
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'Facility', true);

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
        this.paginatedFacilitiesList.filter(x => {
          if (x.FacilityID == val.id)
            x.inout = val.inOut;
        });
      } else {
        this.paginatedFacilitiesList.filter(x => {
          if (x.FacilityID == this.statusFacilityId)
            x.inout = !x.inOut;
        });
      }
    }
  }

  public removeAddress(facilityId: number) {
    const facility = this.paginatedFacilitiesList.find(i => i.FacilityID === facilityId);
    facility.address = null;
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Facilities, this.columns);
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  moveSelected() {
    const ids = [];
    this.facilityList.filter(x => {
      if (x.checked) {
        ids.push(x.FacilityID);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("Facility", ids, this.ClientID, GlobalConstants.companyName);
    else
      this.toastr.error(this.translate.instant('langSelectFacilityToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getFacilityList();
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
    const selectedObjects: FacilityDatagridItem[] = this.filteredFacilityList.filter(d => d.checked);
    const facilitiesForPrinting = selectedObjects.map(o => ({ FacilityID: o.FacilityID, ClientID: o.ClientID.toString() }));

    this.facilitiesService.printPdf(facilitiesForPrinting, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingFacilityError'));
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
    this.saveColumns(ColumnTypesEnum.Facilities, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getFacilityList();
  }

  doEdit(record) {
    record.isEdit = true;

    if (this.isDoAllEdit == false && this.facilityTypes.length <= 0)
      this.getFacilitiesType();

    this.getAddressListForEdit({ value: record.ClientID, record: record }, "Facility");
    this.getContactListForEdit({ value: record.ClientID, record: record }, "Facility");
    this.getSiteListForEdit({ value: record.ClientID, record: record }, "Facility");
  }

  doEditCancel(record) {
    var index = this.paginatedFacilitiesList.findIndex((obj) => obj.FacilityID == record.FacilityID);

    this.paginatedFacilitiesList[index] = JSON.parse(JSON.stringify(record.oldData));

    this.paginatedFacilitiesList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedFacilitiesList[index].isEdit = false;
    this.filteredFacilityList[index].isEdit = false;
  }

  async getFacilitiesType() {
    this.loader.show();
    await this.sharedService.getTypes('Facility')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.facilityTypes.push({ label: x.FacilityType, value: +x.FacilityTypeID });
          });
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        console.log('error: ', error);
      });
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
  changeFacilityType($event, record) {
    var facilityTypesObj = this.facilityTypes.find((obj) => obj.value == $event.value);
    if (facilityTypesObj.value != '' && facilityTypesObj.value != '0')
      record.facilitytype = facilityTypesObj.label;
    else
      record.facilitytype = '';
  }

  changeContacts($event, record) {
    var contactObj = record.contactList.find((obj) => obj.value == $event.value);
    if (contactObj.value != '' && contactObj.value != '0')
      record.FirstName = contactObj.label;
    else {
      record.FirstName = '';
      record.MiddleInitial = '';
      record.LastName = '';
    }
  }
  changeSite($event, record) {
    var siteObj = record.Sites.find((obj) => obj.value == $event.value);
    if (siteObj.value != '' && siteObj.value != '0')
      record.sitename = siteObj.label;
    else
      record.sitename = '';
  }
  async saveField(record, bulkEdit = false) {

    const body: any = new URLSearchParams();
    body.set("ItemType", "Facility");
    body.set("ItemID", record.FacilityID);
    body.set("Method", "Edit");
    for (const [key, value] of Object.entries(record)) {
      if (value != record.oldData[key]) {
        // Data change.
        if (key == 'Name' && !record.Name) {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langProvideFacilityName'));
          return;
        }
        if (key == 'AddressID' || key == 'FacilityTypeID' || key == 'ContactID' || key == 'siteid') {
          if (record[key] == 0 || record[key] == '0' || record[key] == null || record[key] == '')
            body.set(this.getInlineEditField(key, "Facility").toString(), "!<ac>!");
          else
            body.set(this.getInlineEditField(key, "Facility").toString(), this.getEditValue(record[key]));
          record.fieldChange = true;
        }
        else {
          if (this.getInlineEditField(key, "Facility") != '') {
            body.set(this.getInlineEditField(key, "Facility").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
        }
      }
    }
    var index = this.paginatedFacilitiesList.findIndex((item) => item.FacilityID == record.FacilityID);

    if (record.fieldChange) {
      if (bulkEdit == false) {
        this.loader.show();
      }
      const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();

      if (response) {
        //this.paginatedFacilitiesList[index].isEdit = false;
        if (response.Save && response.Save === true) {
          this.paginatedFacilitiesList[index] = JSON.parse(JSON.stringify(record));
          //this.paginatedFacilitiesList[index].AddressID = record.AddressID == 0 || record.AddressID == '0' ? '' : record.AddressID;
          //this.paginatedFacilitiesList[index].ContactID = record.ContactID == 0 || record.ContactID == '0' ? '' : record.ContactID;
          //this.paginatedFacilitiesList[index].FacilityTypeID = record.FacilityTypeID == 0 || record.FacilityTypeID == '0' ? '' : record.FacilityTypeID;
          this.paginatedFacilitiesList[index].oldData = JSON.parse(JSON.stringify(record));


          this.isAnyRecordSave = true;
          if (bulkEdit == false)
            this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));


          this.paginatedFacilitiesList[index].isEdit = false;
          this.filteredFacilityList[index].isEdit = false;
          this.paginatedFacilitiesList[index].checked = record.checked;
        }
        else {
          this.paginatedFacilitiesList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedFacilitiesList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedFacilitiesList[index] = JSON.parse(JSON.stringify(record.oldData));
        this.paginatedFacilitiesList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
      this.paginatedFacilitiesList[index].fieldChange = false;
    }
    else {
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.paginatedFacilitiesList[index].isEdit = false;
      this.filteredFacilityList[index].isEdit = false;
      if (bulkEdit == false)
        this.toastr.error(this.translate.instant('langNothingToUpdate'));
    }

    if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedFacilitiesList.length - 1)) {
      this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.isAnyRecordSave = false;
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

          if (this.facilityTypes.length <= 0)
            this.getFacilitiesType();

          this.isDoAllEdit = true;
          this.paginatedFacilitiesList.forEach(async (record) => {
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

      if (this.facilityTypes.length <= 0)
        this.getFacilitiesType();

      this.isDoAllEdit = true;
      this.paginatedFacilitiesList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedFacilitiesList.forEach((obj) => {
      if (!obj.Name)
        this.isValidate = false;
    });
    if (this.isValidate) {
      this.editObjectCount = 0;
      this.loader.show();
      this.doSaveAllField();
    } else {
      this.toastr.error(this.translate.instant('langProvideFacilityName'));
      return;
    }
  }

  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedFacilitiesList.length) {
      var record = this.paginatedFacilitiesList[this.editObjectCount];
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
    this.paginatedFacilitiesList.forEach((record) => {
      this.doEditCancel(record);
    });
  }
  checkValue(record) {
    var index = this.facilityList.findIndex((item) => item.FacilityID == record.FacilityID);
    this.facilityList[index].checked = record.checked;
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
        var index = this.paginatedFacilitiesList.findIndex((obj) => obj.FacilityID == this.recordForAddressUpdates.FacilityID);
        this.paginatedFacilitiesList[index].address = '';
        this.paginatedFacilitiesList[index].AddressID = 0;
        this.paginatedFacilitiesList[index].oldData.address = '';
        this.paginatedFacilitiesList[index].oldData.AddressID = 0;
        this.getAddressListForEdit({ value: this.recordForAddressUpdates.ClientID, record: this.recordForAddressUpdates }, "Site");
      }

      this.closeConfirmation();
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDeletingAddress'));
      throw error;
    });
  }

  updateAddress(address) {
    var index = this.paginatedFacilitiesList.findIndex((obj) => obj.FacilityID == this.recordForAddressUpdates.FacilityID);
    var checkAddressIsNew = this.recordForAddressUpdates.addressList.find((obj) => obj.value == address.value);
    if (checkAddressIsNew) {
      this.paginatedFacilitiesList[index].address = address.label;
      this.paginatedFacilitiesList[index].oldData.address = address.label;
    }
    this.getAddressListForEdit({ value: this.recordForAddressUpdates.ClientID, record: this.recordForAddressUpdates }, "Site");
  }


  onFilter(event, dt) {
    try {
      this.filteredFacilityList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.facilityList);
      this.paginatedFacilitiesList = this.filteredFacilityList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredFacilityList.length;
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
      this.getFacilityList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getFacilityList();
    }
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedFacilitiesList.filter(x => {
      if (x.checked) {
        ids.push(x.FacilityID);
        x.InOut = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Facility', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getFacilityList();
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

    if (facilitiesColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = facilitiesColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        facilitiesColumns[companyFieldIndex].selected = false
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

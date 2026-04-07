import {
  Component,
  HostBinding,
  OnInit,
  ViewEncapsulation,
  ViewChild,
  ChangeDetectorRef,
  AfterViewChecked,
  OnDestroy,
  ElementRef,
  Injector,
  AfterViewInit
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { DevicesService } from './devices.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { AddEditDeviceModal } from './add-edit-device/add-edit-device.component';
import { DetailsDeviceModal } from './details-device/details-device.component';
import { of, Subject, Subscription } from 'rxjs';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { AccessListModalComponent } from '../../shared/access-list/access-list.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { PrintListModalComponent } from '../../shared/print-list/print-list.component';
import { PasswordsService } from './../../view-points/passwords/passwords.service';
import { DateFormatService } from '../../services/date-format.service';
import { TranslateService } from '@ngx-translate/core';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { AppConfig } from '../../app.config';
import { DomSanitizer } from '@angular/platform-browser';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { DeviceDatagridItem } from '../../shared/models/device-datagrid-item';
import { concatMap, finalize, takeUntil, timeInterval } from 'rxjs/operators';
import { Helpers } from '../../core/helpers/customHelpers';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { ColumnTypesEnum, devicesColumns } from '../utils/datagrid-columns';
import { Store } from '@ngrx/store';
import { clearActiveDeviceType, setActiveDeviceType } from '../../core/store/actions/devices.actions';
import { ObjectType } from '../../shared/models/enums/object-type.enum';

declare let moment: any;
import { isEmpty } from 'lodash';
import Swal from 'sweetalert2';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { AccountsService } from '../accounts/accounts.service';
import { ModalsService } from '../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../core/services/modals/default-priorities.enum';
import { DuoAuthComponent } from '../../shared/duo-auth/duo-auth.component';
import { forEach } from 'lodash';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';

@Component({
  selector: 'app-devices',
  styleUrls: ['../portal.style.scss'],
  templateUrl: './devices.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DevicesComponent extends PortalListingBase implements OnInit, AfterViewChecked, OnDestroy, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  moment = moment;
  @HostBinding('class') classes = 'login-page app';
  @ViewChild('addEditDeviceModal', { static: true }) addEditDeviceModal: AddEditDeviceModal;
  @ViewChild('detailsDeviceModal') detailsDeviceModal: DetailsDeviceModal;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @ViewChild('printListModal', { static: true }) printListModal: PrintListModalComponent;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild(PrinterComponent) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  private readonly baseURL = this.appConfig.config.rootURL;
  DeviceTypeID = 0;
  filteredDevicesList: any;
  paginatedDevicesList: any;
  Domain = null;
  ClientId = 0;
  user = new User();
  deviceList: any;
  deviceResponse: any;
  devicesClientId: number = 0;
  // optionHTML = "<a href='#' class='btn btn-primary btn-fab btn-sm'> <i class='fas fa-edit'></i></a> \
  // <a href='#' class='btn btn-danger btn-fab btn-sm'> <i class='fas fa-trash-alt'></i></a>";
  optionHTML = 'Manage';
  rows: Array<any> = [];
  columns: Array<any> = devicesColumns;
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
    className: ['device-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any = [];
  queryprms: any;
  deviceId: number;
  current_user: any;
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  isPrintLables: boolean = false;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  DeviceID: any;
  canAddCredentialColumn: boolean = false;

  hideDescription: boolean = false;

  language: string = "en"

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  isShowDeleted: boolean = false;
  datagridQueryParams: any;
  displayCredentialsInList: any;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  public massEdit: boolean = false;
  deviceTypes: any[] = [];
  siteList: any[] = [];
  contactTypes: any[] = [];
  facilityTypes: any[] = [];
  domainList: any[] = [];
  OSList: any[] = [];
  makeList: any[] = [];
  modelList: any[] = [];
  memoryTypeList: any[] = [{ label: 'MiB', value: 'MB' }, { label: 'GiB', value: 'GB' }, { label: 'TiB', value: 'TB' }];

  isAnyRecordSave: boolean = false;

  TwoFAcallBackType: string = "";
  sortData: any;
  devicesType: any = [];
  constructor(
    private translate: TranslateService,
    private sanitizer: DomSanitizer,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected devicesService: DevicesService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private passwordsService: PasswordsService,
    private _dateFormatService: DateFormatService,
    public appConfig: AppConfig,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    private sidebarService: SidebarService,
    public injector: Injector,
    private store: Store,
    protected accountsService: AccountsService,
    private modals: ModalsService,
    private helpers: Helpers
  ) {
    super(injector);
    this.objectType = ColumnTypesEnum.Devices;
    this.getDateTimeFormat();
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.canAddCredentialColumn = this.current_user.DisplayCredentialsInList;

    this.sharedService.setTitle('Device List')
    this.canShowHideOutServiceObjects(this.current_user);
    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.DeviceTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.DEVICE_TYPE_ID, `${this.DeviceTypeID}`);

      if (this.DeviceTypeID) {
        this.store.dispatch(setActiveDeviceType({ activeDevice: this.DeviceTypeID }));
      }
      else {
        this.store.dispatch(clearActiveDeviceType());
      }

      this.Domain = params['domain'];
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.devicesClientId = +clientId;
      }

      this.paramsSub = this.route.queryParams
        .subscribe(params => {
          this.queryprms = "";
          //if (params.Search) {
          //  this.config.filtering.filterString = params.Search;
          //}
          if (params.ClientID) {
            this.devicesClientId = Number(params.ClientID);
            // delete params.ClientID;
            this.currentCompanyService.setCurrentCompany(params.ClientID).subscribe(res => {
              this.sidebarService.getLeftMenu(this.devicesClientId);
            });
          }
          if (params.Deleted) {
           // this.queryprms = `${'&Deleted='}${params['Deleted']}`;
            this.isShowDeleted = true;
            //delete params.Deleted;
          }
          else {
            this.isShowDeleted = false;
          }

          if (params["O"] && params["O"] == "1") {
            this.showHideOutOfServiceObject = true;
          }

          // Update query string parameters
          this.queryprms += this.getQueryParamsString(route);
          this.datagridQueryParams = this.getDatagridQueryParams(this.router);

          this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

          if (!this.forceReloadGrid)
            this.forceReloadGrid = true;

          this.getDevicesList();
          this.orderChange = false;
        });

    });

    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }

    this.displayCredentialsInList = localStorage.getItem('current_user') ? JSON.parse(localStorage.getItem('current_user'))['DisplayCredentialsInList'] : '';

    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Devices);
    this.prepareColumns();

    
    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.columnTypes = ColumnTypesEnum.Devices;
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  iconHTML = (icon = 'fi flaticon-server') => '<i class=\'fa ' + icon + '\'></i>  &nbsp;';
  ipICON = (icon = 'fa fa-link') => '<i class=\'fa rotate-90 ' + icon + '\'></i> ';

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

  getDevicesList() {
    this.hideCompayColumnIfClientID();
    if (!this.forceReloadGrid && !this.dataTable.sortField)
      this.forceReloadGrid = true;

    if (this.dataTable && !this.advanceFilterLoad) {
      
      if ((!this.dataTable.sortField || this.forceReloadGrid) && isEmpty(this.dataTable.filters)) {
        this.loader.show();

        this.route.data.subscribe(res => {
          const isService = res['service'] || false;

          this._executedReportService.getReportIfExist().pipe(
            takeUntil(this._ngUnsubscribe),
            concatMap((executedReport) => {
              if (!(this.router.url.includes('reportName'))) {
                executedReport = null;
                this.reportName = '';
                this.selectedColumns = devicesColumns.filter(c => c.selected === true);;
              }
              if (executedReport) {
                const { result, response } = executedReport;
                // Set selected columns according to the response
                try {
                  if (result && result.dataGrid && result.dataGrid.length>0) {
                    result.dataGrid.forEach((obj) => obj['Memory'] = obj.memory);
                  }

                  if (response && response.ResultColumns && response.ResultColumns.length > 0) {
                    const resultColumns = JSON.parse(response.ResultColumns);
                    if (resultColumns && resultColumns.length > 0) {
                      this.selectedColumns = resultColumns;
                    }
                    else {
                      // Add default columns if empty array is provided
                      this.selectedColumns = devicesColumns.filter(c => c.selected === true);
                    }
                    this.columns = this.selectedColumns;
                  }
                }
                catch (err) {
                  console.warn('Invalid structure received for selected columns: ' + err);
                  console.warn('Providing default columns for report.');
                  // Add default columns if empty array is provided
                  this.selectedColumns = devicesColumns.filter(c => c.selected === true);
                }

                return of(result);
              } else {
                if (this.datagridQueryParams && this.datagridQueryParams.TypeIDs && this.datagridQueryParams.Type) {
                  const { Type, TypeIDs } = this.datagridQueryParams;
                  return this.sharedService.getFilteredList(Type, 'TypeIDs', TypeIDs);
                }
                else {
                  return this.sharedService.getDevicesList(this.DeviceTypeID, this.Domain, this.devicesClientId, this.queryprms, isService, this.showHideOutOfServiceObject);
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

            if (response.length <= 0 && (this.current_user.DisabledFeatures && this.current_user.DisabledFeatures.includes('Devices'))) {
              this.toastr.error(this.translate.instant('langAccessDenied'), '', { enableHtml: true, timeOut: 5000, });
              this.loader.hide();
              return;
            }

            this.forceReloadGrid = false;
            this.deviceResponse = response;
            this.deviceList = response.dataGrid;
            this.deviceList.map((col) => {
              if (col.PrefferedAccess == null)
                col.PrefferedAccess = "";
              col.ipOriginal = col.ip || "";
              col.ip = (col.ip) ? (this.ipICON() + col.ip) : '';
              col.optionHTML = this.optionHTML;
              col.type = this.iconHTML(col.img) + (col.deviceType ? col.deviceType : '');
              col.inout = col.inout == null ? true : col.inout;
              col.isEdit = false;
              col.Sites = [];
              col.Facilities = [];
              col.AssignedContacts = [];
              col.Cabinets = [];
              col.ModelList = [];
              col.OSVersions = [];
              col.domainList=[]
              col.installDate = col.installDate ? new Date(col.installDate) : undefined;
              col.leaseEndDate = col.leaseEndDate ? new Date(col.leaseEndDate) : undefined;
              col.retireDate = col.retireDate ? new Date(col.retireDate) : undefined;
              col.PurchaseDate = col.PurchaseDate ? new Date(col.PurchaseDate) : undefined;
              col.WarrantyExpires = col.WarrantyExpires ? new Date(col.WarrantyExpires) : undefined;
              col.oldData = JSON.parse(JSON.stringify(col));
              col.fieldChange = false;
              col.MemoryWithType = Helpers.formatMB(col.Memory, 0, false,false,false,true);
              Helpers.getPreferredAccessNew(this.baseURL, col);
              col.Model = col.Model ? (col.Model.toString()) : col.Model;
              if (col.Memory == 0 || col.Memory == null || col.Memory == 'null' || col.Memory == "0") {
                col.memoryType = ' ';
              } else {
                col.memoryType = Helpers.formatMB(col.Memory, 2, false, true);
              }

              col.Memory = Helpers.formatMB(col.Memory, 2, true, false);
              //col.Memory = col.Memory == 0 ? '' : col.Memory;

              if (col.deviceType == null || col.deviceType == undefined)
                col.deviceType = "";
              else
                col.deviceType = col.deviceType.toString();

              this.getMemoryData(col);
            });

            //this.deviceList = this.deviceList.sort((a, b) => a.deviceType > b.deviceType);

            if (this.deviceList.length > 0) {
              this.deviceList = this.deviceList.sort(function (a, b) {
                if (a.deviceType)
                  return a.deviceType.toString().localeCompare(b.deviceType.toString());
              });

              this.deviceList = this.sortDefault(this.selectedColumns, this.deviceList);
            }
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

            this.paginatedDevicesList = this.deviceList.slice(0, this.itemsPerPage);
            this.filteredDevicesList = this.deviceList;
            this.deviceList.forEach((obj) => {
              if (this.devicesType && this.devicesType.length >= 0) {
                var isTypeExit = this.devicesType.find((item) => item.label == obj.deviceType)
                if (!isTypeExit)
                  this.devicesType.push({ label: obj.deviceType, value: obj.deviceType })

              } else {
                this.devicesType.push({ label: obj.deviceType, value: obj.deviceType })
              }

            });
            this.length = parseInt(this.deviceList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);

            if (this.config.filtering.filterString) {
              this.filter.nativeElement.value = this.config.filtering.filterString;
              this.changeFilter(this.config);
            }



            if(this.sortData) {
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
          }, error => {
            this.forceReloadGrid = false;
            this.loader.hide();
            throw error;
          });
        });

      }
    }
  }

  ngOnInit(): void {
    // this.selectedColumns = this.columns.filter(col => col.selected === true);
    const isUsernameField = this.selectedColumns.findIndex(cs => (cs.field === "Username" || cs.field === "userName"));
    if (isUsernameField != -1 && (this.current_user && this.current_user['EnableUsernameSearch'] == 0)) {
      this.selectedColumns.splice(isUsernameField, 1);
    }
    else if (isUsernameField == -1 && this.current_user && this.current_user['EnableUsernameSearch'] == 1) {
      const usernameField = devicesColumns.find(cs => (cs.field === "Username" || cs.field === "userName"));
      this.selectedColumns.push(usernameField);
    }
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'Device') {
      this.getDevicesList();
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


    if (this.filteredDevicesList)
      this.paginatedDevicesList = this.filteredDevicesList.slice(event.first, end);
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

        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Devices, this.sortData);
        if (sortField == "PrefferedAccessDisplay") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareIPAddressesAsc));
        }
        else if (sortField == "version") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareVersionAsc));
        }
        else if (sortField == "leaseEndDate") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareLeaseDateAsc));
        }
        else if (sortField == "retireDate") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareRetireDateAsc));
        }
        else if (sortField == "PurchaseDate") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.comparePurchaseDateAsc));
        }
        else if (sortField == "WarrantyExpires") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareWarantyExpiresDateAsc));
        }
        else if (sortField == "installDate") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareInstallDateAsc));
        }
        else {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(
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
        }
      } else if (this.dataTable.sortOrder === -1) {
          this.sortData['sortType'] = 'DESC';
          this.sortData['field'] = sortField;

        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Devices, this.sortData);
        if (sortField == "PrefferedAccessDisplay") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareIPAddressesDesc));
        }
        else if (sortField == "version") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareVersionDesc));
        }
        else if (sortField == "leaseEndDate") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareLeaseDateDesc));
        }
        else if (sortField == "retireDate") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareRetireDateDesc));
        }
        else if (sortField == "PurchaseDate") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.comparePurchaseDateDesc));
        }
        else if (sortField == "WarrantyExpires") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareWarantyExpiresDateDesc));
        }
        else if (sortField == "installDate") {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(this.compareInstallDateDesc));
        }
        else {
          this.filteredDevicesList = Object.assign([], this.filteredDevicesList.sort(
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
    }

    this.paginatedDevicesList = this.filteredDevicesList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredDevicesList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();

  }
  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredDevicesList = this.utilities.searchCombined(config, this.deviceList);
      this.paginatedDevicesList = this.filteredDevicesList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredDevicesList.length;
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

    // let filteredData = this.changeFilter(this.deviceList, this.config);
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Device);

        if (value == "All")
          self.itemsPerPage = self.deviceList.length;
        else
          self.itemsPerPage = value;
        self.paginatedDevicesList = self.filteredDevicesList.slice(0, self.itemsPerPage);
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

  onCellClick(record) {
    const obj = {
      clientID: record.ClientID,
      deviceID: record.DeviceID,
      page: 'list'
    };
    this.addEditDeviceModal.show(obj, this.paginationObj);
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
   // this.saveColumns(ColumnTypesEnum.Devices, columns);
    this.orderChange = true;
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Devices.csv');
  }

  detail(event, record) {
    if (record.isEdit == false) {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (record.clientname) {
          this.currentCompanyService.setCurrentCompany(record.ClientID, record.clientname);
          this.router.navigate(['app/devices/' + record.ClientID + '/' + record.DeviceID]);
        } else {
          this.currentCompanyService.setCurrentCompany(record.ClientID).subscribe(() => {
            this.router.navigate(['app/devices/' + record.ClientID + '/' + record.DeviceID]);
          });
        }
      }
    }
  }

  toggleUser(record) {
    const val = {
      inOut: record.inout,
      id: record.DeviceID,
      clientID: record.ClientID
    };
    this.deviceId = record.DeviceID;
    var index = this.paginatedDevicesList.findIndex((obj) => obj.DeviceID == record.DeviceID);
    this.paginatedDevicesList[index].oldData.inout = record.inout;
    this.confirmStatusModal.show(val, 'Device');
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
        this.paginatedDevicesList.filter(x => {
          if (x.DeviceID == val.id)
            x.inout = val.inOut;
        });
      } else {
        this.paginatedDevicesList.filter(x => {
          if (x.DeviceID == this.deviceId)
            x.inout = !x.inout;
        });
      }
    }
  }

  addDevice() {
    this.router.navigate(['/app/add-device']);
  }

  massDelete() {
    this.isPrintLables = false;
    this.isMassDelete = !this.isMassDelete;
  }

  printLabels() {
    this.isMassDelete = false;
    this.isPrintLables = !this.isPrintLables;
  }

  selectAll(val?) {
    this.filteredDevicesList.filter(x => {
      x.checked = val ? true : false;
    });
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.filteredDevicesList.filter(x => {
      if (x.checked) {
        ids.push(x.DeviceID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('Device', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langDeleteDeviceError'));
            } else {
              this.isMassDelete = false;
              this.getDevicesList();
              this.toastr.success(this.translate.instant('langDeleteDeviceSuccess'));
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
    this.paginatedDevicesList.filter(x => {
      if (x.checked) {
        ids.push(x.DeviceID);
        x.inout = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Device', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getDevicesList();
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
    this.paginatedDevicesList.filter(x => {
      if (x.checked) {
        ids.push(x.DeviceID);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'Device', true);
   
  }

  printSelectedLables() {
    const type = 'dv';
    const ids = [];
    this.deviceList.filter(x => {
      if (x.checked) {
        ids.push(x.DeviceID);
      }
    });
    if (ids.length > 0) {
      this.printListModal.show(ids.join('-'), type, this.ClientId);
    } else {
      this.toastr.clear();
      this.toastr.error(this.translate.instant('langPleaseSelectOneObject'));
    }
  }

  accessList() {
    const obj = {
      type: 'Device',
      itemID: null,
      clientID: this.devicesClientId
    };
    this.accessListModalComponent.show(obj);
  }

  deleteDevice(device) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + device.name + '?';
    this.confirmationMessageHeader = 'Delete Device';
    this.confirmationId = device.DeviceID;
    this.confirmationType = 'Device';
    this.DeviceID = device.DeviceID;
    this.ClientId = device.ClientID;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Device': this.confirmDeleteDevice(val);
        break;
    }
  }

  confirmDeleteDevice(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.DeviceID, this.ClientId, 'Device').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langDeleteDeviceSuccess'));
            this.deviceList = this.deviceList.filter(x => x.DeviceID != this.DeviceID); // TODO check x.DeviceID
            this.paginatedDevicesList = this.deviceList.slice(0, this.itemsPerPage);
            this.filteredDevicesList = this.deviceList;
            this.length = parseInt(this.deviceList.length);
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
              this.toastr.error(this.translate.instant('langDeleteDeviceError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langDeleteDeviceError'));
        this.closeConfirmation();
      }); 0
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

  getPreferredAccess(device) {
    return Helpers.getPreferredAccess(this.baseURL, device);
  }

  showUserName(record) {
    this.passwordsService.getUsername(record.credentialID, record.credentialType, record.ClientID)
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
            this.requestAccess(record.ClientID, response);
        }
        else {
          this.toastr.error(response.Message, null, {
            enableHtml: true
          });
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  showPassword(record) {
    this.promptCredentialAccessReason(record.DeviceID).then(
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
                            this.toastr.error(response.Message, null, {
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
                  this.toastr.error(response.Message, null, {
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

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  sanitizeUrl(url: string) {
    return this.sanitizer.bypassSecurityTrustUrl(url);
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Devices, this.columns);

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

    // Case for user has configured the credentials not to be shown
    this.columns = this.columns.map(c => {
      if (c.field === 'credentials') {
        return { ...c, selected: this.displayCredentialsInList };
      }
      else {
        return c;
      }
    });
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  moveSelected() {
    const ids = [];
    this.deviceList.filter(x => {
      if (x.checked) {
        ids.push(x.DeviceID);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("Device", ids, this.ClientId, GlobalConstants.companyName);
    else
      this.toastr.error(this.translate.instant('langKindlySelectDevicesToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getDevicesList();
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  getIcon(record) {
    let icon = record.itemImage || record.img;
    if (icon) {
      if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
        return this.getIconFAS(icon);
      } else {
        return "fas " + this.getIconFAS(icon);
      }
    }
    else
      return "";
  }

  getIconFAS(icon) {
    return icon.replace('fa ', 'fas ');
  }

  public printReport(): void {
    this.isPrintReport = !this.isPrintReport;
  }

  public onPrintReport(shouldGetPasswords, type): void {
    this.displayPasswordsUnmasked.close();
    this.loader.show();
    const selectedDevices: DeviceDatagridItem[] = this.filteredDevicesList.filter(d => d.checked);
    const clientId = GlobalConstants.clientId;
    const devicesForPrinting = selectedDevices.map(d => ({ DeviceID: d.DeviceID, ClientID: parseInt(clientId) }));

    this.devicesService.printPdf(devicesForPrinting, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingDeviceError'));
      throw error;
    });
  }

  checkIPHref(device) {
    console.log(device);
    if (device.IPLink && !device.PreferredAccessDisplay) {
      let tempIPHref = device.IPLink;
      tempIPHref = device.PreferredAccessDisplay ? tempIPHref.replace(device.PreferredAccessDisplay.toLowerCase() + '://', '') : '';
      tempIPHref = tempIPHref.replace(':' + device.Port, '');

      if (tempIPHref.length !== 0 && device.PreferredAccessDisplay)
        return true;
      else
        return false;
    } else
      return false;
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
          queryParams: {Deleted: null },
          queryParamsHandling: 'merge'
        });
    }
    else {
      this.isShowDeleted = true;
      this.router.navigate(
        [this.router.url.split('?')[0]],
        {
          relativeTo: this.route,
          queryParams: {Deleted: 1 },
          queryParamsHandling: 'merge'
        });
    }
  }

  public getFormattedDisplayName(device: any) {
    if (device.PrefferedAccessDisplay && device.PrefferedAccessDisplay.length > 0) {
      return device.PrefferedAccessDisplay;
    }
    else {
      if ((device.IPLink && device.IPLink.startsWith('COM') || device.PrefferedAccess.startsWith('COM'))) {
        return device.name;
      }
      else {
        return device.IPLink;
      }
    }
  }

  public isUrl(url: string) {
    const test = Helpers.isUrl(url);
    return test;
  }

  compareIPAddressesAsc(a, b) {
    // nulls sort after anything else
    if (a.ipOriginal === "") {
      return 1;
    }
    else if (b.ipOriginal === "") {
      return -1;
    }

    if (a.ipOriginal.toString().split('.').length < 3) {
      return 1;
    }
    else if (b.ipOriginal.toString().split('.').length < 3) {
      return -1;
    }

    if (a.PrefferedAccessDisplay != null || a.PrefferedAccessDisplay != "") {
      if (a.PrefferedAccessDisplay.toString().indexOf(a.ipOriginal) < 0)
        return 1;
    }
    else if (b.PrefferedAccessDisplay != null || b.PrefferedAccessDisplay != "") {
      if (b.PrefferedAccessDisplay.toString().indexOf(b.ipOriginal) < 0)
        return -1;
    }

    const numA = Number(
      a.ipOriginal.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );
    const numB = Number(
      b.ipOriginal.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );

    if (Number.isNaN(numA))
      return 1;
    else if (Number.isNaN(numB))
      return -1;

    return numA - numB;
  }


  compareIPAddressesDesc(a, b) {
    // nulls sort after anything else
    if (a.ipOriginal === "") {
      return 1;
    }
    else if (b.ipOriginal === "") {
      return -1;
    }

    if (a.ipOriginal.toString().split('.').length < 3) {
      return 1;
    }
    else if (b.ipOriginal.toString().split('.').length < 3) {
      return -1;
    }

    if (a.PrefferedAccessDisplay != null || a.PrefferedAccessDisplay != "") {
      if (a.PrefferedAccessDisplay.toString().indexOf(a.ipOriginal) < 0)
        return 1;
    }
    else if (b.PrefferedAccessDisplay != null || b.PrefferedAccessDisplay != "") {
      if (b.PrefferedAccessDisplay.toString().indexOf(b.ipOriginal) < 0)
        return -1;
    }

    const numA = Number(
      a.ipOriginal.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );
    const numB = Number(
      b.ipOriginal.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );

    if (Number.isNaN(numA))
      return 1;
    else if (Number.isNaN(numB))
      return -1;

    return numB - numA;
  }

  compareVersionAsc(a, b) {
    // nulls sort after anything else
    if (a.version === "" || a.version == null) {
      return 1;
    }
    else if (b.version === "" || b.version == null) {
      return -1;
    }

    const numA = Number(
      a.version.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );
    const numB = Number(
      b.version.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );

    if (Number.isNaN(numA))
      return 1;
    else if (Number.isNaN(numB))
      return -1;

    return numA - numB;
  }


  compareVersionDesc(a, b) {
    // nulls sort after anything else
    if (a.version === "" || a.version == null) {
      return 1;
    }
    else if (b.version === "" || b.version == null) {
      return -1;
    }

    const numA = Number(
      a.version.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );
    const numB = Number(
      b.version.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );

    if (Number.isNaN(numA))
      return 1;
    else if (Number.isNaN(numB))
      return -1;

    return numB - numA;
  }

  public getFormattedUrl(url: string) {
    if (url.includes('http')) {
      return url;
    }
    else {
      return 'http://' + url;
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
   // this.saveColumns(ColumnTypesEnum.Devices, this.selectedColumns);
    this.orderChange = true;
    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getDevicesList();
  }

  copy2faCode(record) {


    this.loader.show();
    var itemType = "";
    var itemID = 0;

    if (record.AccountID) {
      itemType = "Account";
      itemID = record.AccountID;
    }
    else {
      itemType = "Device";
      itemID = record.DeviceID
    }

    var self = this;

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
          self.toastr.error(message.Error || message.ERROR);
        }
        else if (typeof response.Message === 'string') {
          self.toastr.error(response.Message);
        }
        else {
          self.toastr.error(self.translate.instant('langCopy2faCodeError'));
        }
      }
    }

    this.sharedService.getOTP(record.ClientID,itemType, itemID)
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
                this.duoAuthModal.show(itemID, itemType, record.clientID, response["2FAType"], true);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(itemID, itemType, null, response["2FAType"], true).then(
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

  promptCredentialAccessReason(deviceID) {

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
                self.sharedService.submitPasswordAccessReason(reason, deviceID, 'Device')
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

  doEdit(record) {
    record.isEdit = true;
    this.oldType = record.DeviceTypeID;

    

    if (record.Make)
      this.getModel(record.Make, record);

    this.getDomain(record);
    this.getOSVersionList(record);
    this.getSiteListForEdit({ value: record.ClientID, record: record }, "Device");
    this.getFacilityListBySiteForEdit({ ClientID: record.ClientID, SiteID: record.SiteID, record: record });
    this.getFacilityCabinets(record.FacilityID, record.ClientID, record);
    this.getAssignedContactsForEdit({ value: record.ClientID, record: record }, "Device");

  }

  doEditCancel(record) {
    const installDate = record.oldData.installDate;
    const leaseEndDate = record.oldData.leaseEndDate;
    const retireDate = record.oldData.retireDate;
    const PurchaseDate = record.oldData.PurchaseDate;
    const WarrantyExpires = record.oldData.WarrantyExpires;
    var index = this.paginatedDevicesList.findIndex((obj) => obj.DeviceID == record.DeviceID);

    this.paginatedDevicesList[index] = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedDevicesList[index].installDate = installDate ? new Date(installDate) : undefined;
    this.paginatedDevicesList[index].leaseEndDate = leaseEndDate ? new Date(leaseEndDate) : undefined;
    this.paginatedDevicesList[index].retireDate = retireDate ? new Date(retireDate) : undefined;
    this.paginatedDevicesList[index].PurchaseDate = PurchaseDate ? new Date(PurchaseDate) : undefined;
    this.paginatedDevicesList[index].WarrantyExpires = WarrantyExpires ? new Date(WarrantyExpires) : undefined;
    this.paginatedDevicesList[index].Memory = record.MemoryDisplay;
    this.paginatedDevicesList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedDevicesList[index].isEdit = false;
    this.filteredDevicesList[index].isEdit = false;
    this.getMemoryData(this.paginatedDevicesList[index]);
    this.paginatedDevicesList[index].memoryType = record.memoryType;
    this.paginatedDevicesList[index].Memory = record.Memory;
  }

  changeDevice(deviceObject, data) {
    var deviceIndex = this.deviceList.findIndex((obj) => obj.DeviceID == data.DeviceID);
    var deviceObj = this.deviceTypes.find((obj) => obj.value == deviceObject.value);
    this.deviceList[deviceIndex].deviceType = deviceObj.label;
  }

  async getDomain(record) {
    await this.sharedService.getPortalCustomOption('DeviceDomain','', record.ClientID)
      .subscribe(response => {
        record.domainList = [];
        if (response && response.DeviceDomains.length > 0) {
          response.DeviceDomains.filter(x => {
            record.domainList.push({ label: x.DomainName, value: x.DomainID });
          });
        } else {
          record.domainList.push({ label: 'Select Domain', value: 0 });
        }

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }


  async getOs() {
   await this.sharedService.getPortalCustomOption('DeviceOS')
      .subscribe(response => {
        if (response && response.DeviceOSs.length > 0) {
          response.DeviceOSs.filter(x => {
            this.OSList.push({ label: x.OS, value: x.OSID });
          });
        }
        else {
          this.OSList.push({ label: 'Select OS', value: 0 });
        }

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  async getMake() {
    await this.sharedService.getPortalCustomOption('DeviceManufacturer')
      .subscribe(response => {
        if (response && response.DeviceManufacturers.length > 0) {
          response.DeviceManufacturers.filter(x => {
            this.makeList.push({ label: x.MakeName, value: x.MakeID });
          });
        }
        else {
          this.makeList.push({ label: 'Select Make', value: 0 });
        }

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  async getModel(make, record) {
    await this.sharedService.getPortalCustomOption('DeviceModel', make)
      .subscribe(response => {
        record.ModelList = [];
        if (response && response.DeviceModels.length > 0) {
          response.DeviceModels.filter(x => {
            record.ModelList.push({ label: x.Model, value: x.ModelID });
          });
        }
        else {
          record.ModelList.push({ label: 'Select Model', value: 0 });
        }

        if (!record.Model)
          record.Model = record.ModelList[0].value;

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  async getDeviceTypes() {
    this.loader.show();
    await this.sharedService.getTypes('Device')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.deviceTypes.push({ label: x.DeviceType, value: +x.DeviceTypeID });
          });
          if (this.deviceTypes.length <= 0)
            this.deviceTypes.push({ label: 'Select Device', value: 0 });

        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        console.log('error: ', error);
      });
  }

  changeMake(companyObject, record, field) {
    this.getModel(companyObject.value, record);
    record.Model = 0;
  }

  onChangeType($event, record) {
    var deviceObj = this.deviceTypes.find((obj) => obj.value == $event.value);
    record.deviceType = deviceObj.label;
  }

  async saveField(record, bulkEdit = false) {
    this.isValidate = true;
    var index = this.paginatedDevicesList.findIndex((item) => item.DeviceID == record.DeviceID);
    if (bulkEdit == false) {
      if (!record.hostname || !record.name || record.SiteID == '')
        this.isValidate = false;
    }
    if (this.isValidate) {
      const installDate = record.installDate;
      const leaseEndDate = record.leaseEndDate;
      const retireDate = record.retireDate;
      const PurchaseDate = record.PurchaseDate;
      const WarrantyExpires = record.WarrantyExpires;
      const body: any = new URLSearchParams();
      body.set("ItemType", "Device");
      body.set("ItemID", record.DeviceID);
      body.set("Method", "Edit");
      for (const [key, value] of Object.entries(record)) {
        if (value != record.oldData[key] && key != "memoryType") {
          // Data change.
          if (key == 'Memory' || key == 'memoryType') {
            if (record.Memory != 0) {
              const memoryValue = Number(record.Memory);
              let memoryValueInMB;
              if (record.memoryType == 'TB') {
                memoryValueInMB = memoryValue * 1024 * 1024;
              }
              else if (record.memoryType == 'GB') {
                memoryValueInMB = memoryValue * 1024;
              }
              else {
                memoryValueInMB = memoryValue;
              }
              memoryValueInMB = (memoryValueInMB == null || memoryValueInMB == 'null') ? null : memoryValueInMB;
              body.set(this.getInlineEditField('Memory', "Device").toString(), memoryValueInMB);
              record.fieldChange = true;
            }
            else
              body.set(this.getInlineEditField('Memory', "Device").toString(), "!<ac>!");
          }
          else if (key == 'installDate' || key == 'leaseEndDate' || key == 'retireDate'
            || key == 'PurchaseDate' || key == 'WarrantyExpires') {
            var d1 = new Date(value as Date);
            var d2 = new Date(record.oldData[key]);
            var dif = d1.getTime() !== d2.getTime();

            if (dif) {
              record[key] = record[key] ? this.sharedService.convertDate(record[key]) : "!<ac>!";
              body.set(this.getInlineEditField(key, "Device").toString(), record[key]);
              record.fieldChange = true;
            }
          }
          else if (key == 'DeviceTypeID' || key == 'SiteID' || key == 'ACContactID' || key == 'FacilityID' || key == 'CabinetID') {
            if (record[key] == 0 || record[key] == '0')
              body.set(this.getInlineEditField(key, "Device").toString(), "!<ac>!");
            else {
              if (key == 'DeviceTypeID')
                this.oldTypeUpdated = true;
              body.set(this.getInlineEditField(key, "Device").toString(), record[key]);

              record.fieldChange = true;
            }
          }
          else if (key == 'Make' || key == 'Model' || key == 'os' || key == 'domain' || key =='version') {
            if (record[key] == 0 || record[key] == '0' || record[key] == null)
              body.set(this.getInlineEditField(key, "Device").toString(), "!<ac>!");
            else
              body.set(this.getInlineEditField(key, "Device").toString(), record[key]);

            record.fieldChange = true;
          }
          else {
            if (this.getInlineEditField(key, "Device") != '') {
              body.set(this.getInlineEditField(key, "Device").toString(), this.getEditValue(record[key]));
              record.fieldChange = true;
            }
          }
        }
      }
      if (record.fieldChange) {
        if (bulkEdit == false) {
          this.loader.show();
        }
        const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();

        var index = this.paginatedDevicesList.findIndex((item) => item.DeviceID == record.DeviceID);
        if (response) {
          //this.paginatedDevicesList[index].isEdit = false;
          if (response.Save && response.Save === true) {
            this.paginatedDevicesList[index] = JSON.parse(JSON.stringify(record));
            this.paginatedDevicesList[index].installDate = installDate ? new Date(installDate) : undefined;
            this.paginatedDevicesList[index].leaseEndDate = leaseEndDate ? new Date(leaseEndDate) : undefined;
            this.paginatedDevicesList[index].retireDate = retireDate ? new Date(retireDate) : undefined;
            this.paginatedDevicesList[index].PurchaseDate = PurchaseDate ? new Date(PurchaseDate) : undefined;
            this.paginatedDevicesList[index].WarrantyExpires = WarrantyExpires ? new Date(WarrantyExpires) : undefined;
            //this.paginatedDevicesList[index].Make = record.Make == 0 || record.Make == '0' ? '' : record.Make;
            //this.paginatedDevicesList[index].Model = record.Model == 0 || record.Model == '0' ? '' : record.Model;
            //this.paginatedDevicesList[index].domain = record.domain == 0 || record.domain == '0' ? '' : record.domain;
            //this.paginatedDevicesList[index].os = record.os == 0 || record.os == '0' ? '' : record.os;
            //this.paginatedDevicesList[index].ACContactID = record.ACContactID == 0 || record.ACContactID == '0' ? '' : record.ACContactID;
            //this.paginatedDevicesList[index].FacilityID = record.FacilityID == 0 || record.FacilityID == '0' ? '' : record.FacilityID;
            //this.paginatedDevicesList[index].CabinetID = record.CabinetID == 0 || record.CabinetID == '0' ? '' : record.CabinetID;
            //this.paginatedDevicesList[index].SiteID = record.SiteID == 0 || record.SiteID == '0' ? '' : record.SiteID;
            this.paginatedDevicesList[index].oldData = JSON.parse(JSON.stringify(this.paginatedDevicesList[index]));
            this.isAnyRecordSave = true;

            if (bulkEdit == false) {
              if (this.oldType != this.paginatedDevicesList[index].DeviceTypeID) {
                const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
                this.sidebarService.getLeftMenu(Number(clientId), true);
              }
              this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
            }

            this.paginatedDevicesList[index].isEdit = false;
            this.filteredDevicesList[index].isEdit = false;

            this.paginatedDevicesList[index].checked = record.checked;
          }
          else {
            this.paginatedDevicesList[index] = JSON.parse(JSON.stringify(record.oldData));
            this.paginatedDevicesList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
          this.paginatedDevicesList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedDevicesList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedDevicesList[index].fieldChange = false;
      }
      else {
        this.cancelSaveShow = false;
        this.editShow = true;
        this.isDoAllEdit = true;
        this.paginatedDevicesList[index].isEdit = false;
        this.filteredDevicesList[index].isEdit = false;
        if (bulkEdit == false)
          this.toastr.error(this.translate.instant('langNothingToUpdate'));
      }
      if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedDevicesList.length - 1)) {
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

    console.log(this.paginatedDevicesList);
    console.log(this.filteredDevicesList);
  }


  doAllEdit() {
    this.cancelSaveShow = true;
    this.editShow = false;
    this.isDoAllEdit = false;
    Swal.fire({
      icon: 'warning',
      html: this.translate.instant('langDoAllEditWarning'),
      confirmButtonText: 'Ok',
      showCancelButton: true,
    }).then(async (result) => {
      /* Read more about isConfirmed, isDenied below */
      if (result.isConfirmed) {
          this.getDeviceTypes();
          this.getOs();
          this.getMake();

        this.isDoAllEdit = true;
        this.paginatedDevicesList.forEach(async (record) => {
          await this.doEdit(record)
        });
      }
      else {
        this.cancelSaveShow = false;
        this.editShow = true;
        this.isDoAllEdit = true;
      }
    })
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedDevicesList.forEach((obj) => {
      if (!obj.hostname || !obj.name || obj.SiteID == '')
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
    if (this.editObjectCount < this.paginatedDevicesList.length) {
      var record = this.paginatedDevicesList[this.editObjectCount];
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
    this.paginatedDevicesList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  getMemoryData(col) {
    col.MemoryDisplay = col.Memory;
    if (col.Memory == 0 || col.Memory == null || col.Memory == 'null') {
      col.memoryType = 'GB';
    } else {
      col.memoryType = Helpers.formatMB(col.Memory, 2, false, true);
    }
  }

  checkValue(record) {
    var index = this.deviceList.findIndex((item) => item.DeviceID == record.DeviceID);
    this.deviceList[index].checked = record.checked;
  }

  compareInstallDateAsc(a, b) {
    // nulls sort after anything else
    if (a.installDate == undefined || a.installDate == null || a.installDate === "") {
      return -1;
    }
    else if (b.installDate == undefined || b.installDate == null || b.installDate === "") {
      return 1;
    }
    else
      return a.installDate.getTime() - b.installDate.getTime()
  }


  compareInstallDateDesc(a, b) {
    if (a.installDate == undefined || a.installDate == null || a.installDate === "") {
      return 1;
    }
    else if (b.installDate == undefined || b.installDate == null || b.installDate === "") {
      return -1;
    }
    else
      return b.installDate.getTime() - a.installDate.getTime()
  }

  compareLeaseDateAsc(a, b) {
    // nulls sort after anything else
    if (a.leaseEndDate == undefined || a.leaseEndDate == null || a.leaseEndDate === "") {
      return -1;
    }
    else if (b.leaseEndDate == undefined || b.leaseEndDate == null || b.leaseEndDate === "") {
      return 1;
    }
    else
      return a.leaseEndDate.getTime() - b.leaseEndDate.getTime()
  }


  compareLeaseDateDesc(a, b) {
    if (a.leaseEndDate == undefined || a.leaseEndDate == null || a.leaseEndDate === "") {
      return 1;
    }
    else if (b.leaseEndDate == undefined || b.leaseEndDate == null || b.leaseEndDate === "") {
      return -1;
    }
    else
      return b.leaseEndDate.getTime() - a.leaseEndDate.getTime()
  }

  compareRetireDateAsc(a, b) {
    // nulls sort after anything else
    if (a.retireDate == undefined || a.retireDate == null || a.retireDate === "") {
      return -1;
    }
    else if (b.retireDate == undefined || b.retireDate == null || b.retireDate === "") {
      return 1;
    }
    else
      return a.retireDate.getTime() - b.retireDate.getTime()
  }


  compareRetireDateDesc(a, b) {
    if (a.retireDate == undefined || a.retireDate == null || a.retireDate === "") {
      return 1;
    }
    else if (b.retireDate == undefined || b.retireDate == null || b.retireDate === "") {
      return -1;
    }
    else
      return b.retireDate.getTime() - a.retireDate.getTime()
  }

  comparePurchaseDateAsc(a, b) {
    // nulls sort after anything else
    if (a.PurchaseDate == undefined || a.PurchaseDate == null || a.PurchaseDate === "") {
      return -1;
    }
    else if (b.PurchaseDate == undefined || b.PurchaseDate == null || b.PurchaseDate === "") {
      return 1;
    }
    else
      return a.PurchaseDate.getTime() - b.PurchaseDate.getTime()
  }


  comparePurchaseDateDesc(a, b) {
    if (a.PurchaseDate == undefined || a.PurchaseDate == null || a.PurchaseDate === "") {
      return 1;
    }
    else if (b.PurchaseDate == undefined || b.PurchaseDate == null || b.PurchaseDate === "") {
      return -1;
    }
    else
      return b.PurchaseDate.getTime() - a.PurchaseDate.getTime()
  }

  compareWarantyExpiresDateAsc(a, b) {
    // nulls sort after anything else
    if (a.WarrantyExpires == undefined || a.WarrantyExpires == null || a.WarrantyExpires === "") {
      return -1;
    }
    else if (b.WarrantyExpires == undefined || b.WarrantyExpires == null || b.WarrantyExpires === "") {
      return 1;
    }
    else
      return a.WarrantyExpires.getTime() - b.WarrantyExpires.getTime()
  }


  compareWarantyExpiresDateDesc(a, b) {
    if (a.WarrantyExpires == undefined || a.WarrantyExpires == null || a.WarrantyExpires === "") {
      return 1;
    }
    else if (b.WarrantyExpires == undefined || b.WarrantyExpires == null || b.WarrantyExpires === "") {
      return -1;
    }
    else
      return b.WarrantyExpires.getTime() - a.WarrantyExpires.getTime()
  }

  async getOSVersionList(record) {
    await this.sharedService.getOSVersionListWithBlank(record.os ? record.os : "").subscribe(response => {
      if (response) {
        record.OSVersions = [];
        response.DeviceOSVersionByOSs.filter(y => {
          record.OSVersions.push({ label: y.VersionName, value: y.Version });
        });
      }
    }, error => {
      console.log('error', error);
    });
  }

  onOSchange(event,record) {
    record.version = '';
    this.getOSVersionList(record);
  }

  onSiteChangeDevice($event, record, arrayField, field) {
    this.onRecoredChange($event, record, arrayField, field);
    this.getFacilityListBySiteForEdit({ ClientID: record.ClientID, SiteID: record.SiteID, record: record });
    record.FacilityID = '';
    record.Facility = '';
    record.CabinetID = '';
    record.Cabinet = '';
    record.Cabinets = [{ label: 'Select Cabinet', value: 0 }];
  }

  onFilter(event, dt) {
    try {
      this.filteredDevicesList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.deviceList);
      this.paginatedDevicesList = this.filteredDevicesList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredDevicesList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  getSelectedColumns(ObjectType) {
    this.loader.show();
    this.sharedService.getSetting(ObjectType + '-All').subscribe(columnDataForAll => {
      if (columnDataForAll && columnDataForAll.length>0 && columnDataForAll[0].JSONData['defaultColumns']) {
        if (this.columns && (this.devicesClientId || GlobalConstants.clientId)) {
          var companyFieldIndex = columnDataForAll[0].JSONData['defaultColumns'].findIndex((field) => field.field == 'clientname');
          if (companyFieldIndex != -1)
            columnDataForAll[0].JSONData['defaultColumns'][companyFieldIndex].selected = false
        }
      }
      this.selectedColumnForAll = columnDataForAll;
      this.sharedService.getSetting(ObjectType + '-' + this.DeviceTypeID).subscribe(columnData => {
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

      var preferredAccessIndex = this.selectedColumns.findIndex((column) => column.header == 'langpreferredAccess');
      var preferredAccessColumnIndex = this.columns.findIndex((column) => column.header == 'langpreferredAccess');

      if (preferredAccessIndex != -1) {
        this.selectedColumns[preferredAccessIndex].header = 'Preferred Access';
        this.selectedColumns[preferredAccessIndex].langKey = 'langPreferredAccess';
      }

      if (preferredAccessColumnIndex != -1) {
        this.columns[preferredAccessColumnIndex].header = 'Preferred Access';
        this.columns[preferredAccessColumnIndex].langKey = 'langPreferredAccess';
      }
      this.reorderColumns(this.selectedColumns);
    }
    else {
      this.prepareColumns();
    }
  }


  saveDefaultAllColumns(event) {
    this.saveColumns(ColumnTypesEnum.Devices, event, true);
  }

  get2faRecoveryCodes(record: any) {
    this.loader.show();

    var itemType = "";
    var itemID = 0;

    if (record.AccountID) {
      itemType = "Account";
      itemID = record.AccountID;
    }
    else {
      itemType = "Device";
      itemID = record.DeviceID
    }

    this.sharedService.getTwoFARecoveryCodes(itemID, itemType).subscribe(response => {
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

  onChangeDeviceColumns(selectedColumns, objectType) {
    const isUsernameField = this.selectedColumns.findIndex(cs => (cs.field === "Username" || cs.field === "userName"));
    if (isUsernameField != -1 && (this.current_user && this.current_user['EnableUsernameSearch'] == 0)) {
      this.toastr.warning(this.translate.instant('langUsernameColumnDisplayPolicy'));
      this.selectedColumns.splice(isUsernameField, 1);
    }
    else 
      this.onChangeColumns(selectedColumns, objectType);

    this.orderChange = true;
  }

  getSortField(field) {
    if (field == "credentials") {
      field = "credentialID";
    }

    return field;
  }


  doShowHideOutOfServiceObject() {
    if (this.showHideOutOfServiceObject == null || this.showHideOutOfServiceObject == true) {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = false;
      this.getDevicesList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getDevicesList();
    }
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedDevicesList.filter(x => {
      if (x.checked) {
        ids.push(x.DeviceID);
        x.inout = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Device', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getDevicesList();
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
    if (this.columns && (this.devicesClientId || GlobalConstants.clientId)) {
      var companyFieldIndex = this.columns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        this.columns[companyFieldIndex].selected = false
    }

    if (devicesColumns && (this.devicesClientId || GlobalConstants.clientId)) {
      var companyFieldIndex = devicesColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        devicesColumns[companyFieldIndex].selected = false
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

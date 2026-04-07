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
import { of, Subject, Subscription } from 'rxjs';
import { User } from '../../login/login.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { ActivatedRoute, Router } from '@angular/router';
import { IpNetworksService } from './ip-networks.service';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { AddEditIpNetworkModal } from './edit-ip-netwrok/add-edit-ip-network.template';
import { KEYS } from '../../services/keys';
import { CurrentCompanyService } from '../../services/current-company.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { AppConfig } from '../../app.config';
import { TranslateService } from '@ngx-translate/core';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { IPNetworkDatagridItem } from '../../shared/models/ip-network-datagrid-item';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../../portal/base-classes/portal-listing-base';
import { ColumnTypesEnum, ipNetworksColumns } from '../../portal/utils/datagrid-columns';
import { LoaderService } from '../../components/loader/loader.service';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';
import { isEmpty } from 'lodash';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';
@Component({
  selector: 'app-ip-networks',
  templateUrl: './ip-networks.component.html',
  styleUrls: ['./../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class IpNetworksComponent extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @HostBinding('class') classes = 'account-page';
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('addEditIpNetworkModal', { static: true }) addEditIpNetworkModal: AddEditIpNetworkModal;
  @ViewChild('unMappedIPAddressModal', { static: true }) public unMappedIPAddressModal: ModalDirective;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('filter', { static: false }) filter: ElementRef;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  user = new User();
  ipnetworkResponse: any;
  ipnetworkList: any;
  filteredIpnetworkList: any;
  paginatedIpNetworkList: any;
  IpnetworkTypeID = null;
  optionHTML = 'Manage';
  iconHTML = '<i class=\'fi flaticon-user\'></i> ';
  rows: Array<any> = [];
  columns: Array<any> = ipNetworksColumns;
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
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  IpNetworkId: any;
  isConfirmation: boolean = false;
  isMassDelete: boolean = false;

  hideDescription: boolean = false;

  unMappedIPAddressesList = [];
  language: string = "en";
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  reportName: string = '';
  isAnyRecordSave: boolean = false;
  sortData: any;
  statusIPNetworkId: number;
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected ipNetworksService: IpNetworksService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    public appConfig: AppConfig,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    private sidebarService: SidebarService,
    public injector: Injector
  ) {
    super(injector);
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.canShowHideOutServiceObjects(this.current_user);
    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }
    this.objectType = ColumnTypesEnum.IPNetworks
    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.IpnetworkTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.IP_NETWORK_TYPE_ID, `${this.IpnetworkTypeID}`)
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }

    });

    this.sharedService.setTitle('IP Network List');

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
        this.queryprms += this.getQueryParamsString(this.route);

        this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
        if (!this.forceReloadGrid)
          this.forceReloadGrid = true;

        this.getIpnetworkList();
      });

    this.sortData = this.restoreSortColumn(ColumnTypesEnum.IPNetworks);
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

  getIpnetworkList() {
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
              this.selectedColumns = ipNetworksColumns.filter(c => c.selected === true);;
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
                    this.selectedColumns = ipNetworksColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = ipNetworksColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              return this.sharedService.getIpnetworkList(this.IpnetworkTypeID, this.ClientID, this.queryprms, this.showHideOutOfServiceObject);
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
          this.forceReloadGrid = false;
          this.ipnetworkResponse = response;
          this.ipnetworkList = response.dataGrid;
          this.ipnetworkList.map((col) => {
            col.login = col.userName && col.password ? 'True' : 'False';
            col.optionHTML = this.optionHTML;
            col.siteid = col.siteid == 0 ? null : col.siteid;
            col.Sites = [];
            col.isEdit = false;
            col.oldData = JSON.parse(JSON.stringify(col));
            col.fieldChange = false;
            col.Inout = col.Inout == null ? true : col.Inout;
          });

          this.ipnetworkList = this.sortDefault(this.selectedColumns, this.ipnetworkList);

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

          this.paginatedIpNetworkList = this.ipnetworkList.slice(0, this.itemsPerPage);
          this.filteredIpnetworkList = this.ipnetworkList;
          this.length = parseInt(this.ipnetworkList.length);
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


          if (this.config.filtering.filterString) {
            this.filter.nativeElement.value = this.config.filtering.filterString;
            this.changeFilter(this.config);
          }

          if (this.paginationObj) {
            this.itemsPerPage = Number(this.paginationObj.rows);
            this.paginator.changePage(this.paginationObj.page);
          }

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

    if (init && init == 'IP Network') {
      this.getIpnetworkList();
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

    if (this.filteredIpnetworkList)
      this.paginatedIpNetworkList = this.filteredIpnetworkList.slice(event.first, end);
  }

  public changeSort(event?): any {
    this.advanceFilterLoad = false;
    if (this.dataTable.sortField) {
      if (!this.sortData) {
        this.sortData = {};
      }
      if (this.dataTable.sortOrder === 1) {
          this.sortData['sortType'] = 'Asc';
          this.sortData['field'] = this.dataTable.sortField;

        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.IPNetworks, this.sortData);
        this.filteredIpnetworkList = Object.assign([], this.filteredIpnetworkList.sort((previous: any, current: any) => {
          if (this.dataTable.sortField === 'network') {
            const prevInt = this.ipToInteger(previous[this.dataTable.sortField]);
            const currInt = this.ipToInteger(current[this.dataTable.sortField]);
            if (prevInt < currInt) return -1;
            if (prevInt > currInt) return 1;
            return 0;
          }
          if (previous[this.dataTable.sortField] == null && current[this.dataTable.sortField] == null) {
            return 0;
          } else if (previous[this.dataTable.sortField] == null) {
            return 1;
          } else if (current[this.dataTable.sortField] == null) {
            return -1;
          }
          else if (previous[this.dataTable.sortField] < current[this.dataTable.sortField] && this.dataTable.sortField!='network') {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField] && this.dataTable.sortField != 'network') {
            return 1;
          }
          else
            return 0;
          
        }));
      } else if (this.dataTable.sortOrder === -1) {
          this.sortData['sortType'] = 'DESC';
          this.sortData['field'] = this.dataTable.sortField;

        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.IPNetworks, this.sortData);
        this.filteredIpnetworkList = Object.assign([], this.filteredIpnetworkList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] == null && current[this.dataTable.sortField] == null) {
            return 0;
          } else if (previous[this.dataTable.sortField] == null) {
            return -1;
          } else if (current[this.dataTable.sortField] == null) {
            return 1;
          }
          else if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedIpNetworkList = this.filteredIpnetworkList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredIpnetworkList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredIpnetworkList = this.utilities.searchCombined(config, this.ipnetworkList);
      this.paginatedIpNetworkList = this.filteredIpnetworkList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredIpnetworkList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage) : (Math.floor((this.length / this.itemsPerPage)) + 1);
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

    // let filteredData = this.changeFilter(this.ipnetworkList, this.config);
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Subnet);

        if (value == "All")
          self.itemsPerPage = self.ipnetworkList.length;
        else
          self.itemsPerPage = value;
        self.paginatedIpNetworkList = self.filteredIpnetworkList.slice(0, self.itemsPerPage);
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
    const obj = {
      clientID: data.clientid,
      subnetID: data.SubnetID,
      page: 'list'
    };
    this.addEditIpNetworkModal.show(obj, this.paginationObj);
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
    this.saveColumns(ColumnTypesEnum.IPNetworks, columns);
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('IpNetworks.csv');
  }

  site(record, event) {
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
            this.router.navigate(['app/ipnetworks/' + record.clientid + '/' + record.SubnetID]);
          } else {
            this.currentCompanyService.setCurrentCompany(record.clientid).subscribe(() => {
              this.router.navigate(['app/ipnetworks/' + record.clientid + '/' + record.SubnetID]);
            });
          }
        }
      }
    }
  }

  deleteIpNetwork(record) {
    this.confirmationMessage = 'Are you sure you want to delete ?';
    this.confirmationMessageHeader = `Delete ${record.subnetName}`;
    this.confirmationId = record.SubnetID;
    this.confirmationType = 'Ip';
    this.IpNetworkId = record.SubnetID;
    this.ClientID = record.clientid;
    this.isConfirmation = true;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Ip': this.confirmDeleteNetwork(val);
        break;
    }
  }

  confirmDeleteNetwork(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.IpNetworkId, this.ClientID, 'IPNetwork').subscribe(response => {
        if (response.Status == 'Success') {
          this.toastr.success(this.translate.instant('langIPDeleteSuccess'));
          this.ipnetworkList = this.ipnetworkList.filter(x => x.SubnetID != this.IpNetworkId);
          this.paginatedIpNetworkList = this.ipnetworkList.slice(0, this.itemsPerPage);
          this.filteredIpnetworkList = this.ipnetworkList;
          this.length = parseInt(this.ipnetworkList.length);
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
            this.toastr.error(this.translate.instant('langIPDeleteError'));
        }
        this.closeConfirmation();
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langIPDeleteError'));
        this.closeConfirmation();
      });
    } else {
      this.closeConfirmation();
    }
  }

  addIp() {
    this.router.navigate(['/app/add-ip-network']);
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.filteredIpnetworkList.filter(x => {
      if (x.checked) {
        ids.push(x.SubnetID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('IPNetwork', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langIPDeleteError'));
            } else {
              this.isMassDelete = false;
              this.getIpnetworkList();
              this.toastr.success(this.translate.instant('langIPDeleteSuccess'));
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
    this.paginatedIpNetworkList.filter(x => {
      if (x.checked) {
        ids.push(x.SubnetID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('IPNetwork', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getIpnetworkList();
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
    this.paginatedIpNetworkList.filter(x => {
      if (x.checked) {
        ids.push(x.SubnetID);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'IPNetwork', true);
  
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  openUnMappedIPAddresssModal() {
    this.unMappedIPAddressesList = [];
    this.loader.show();
    this.ipNetworksService.getUnMappedIpnetworkList(this.ClientID)
      .subscribe(response => {
        this.unMappedIPAddressesList = response.dataGrid;
        this.unMappedIPAddressModal.show();
        this.cdref.detectChanges();
        this.loader.hide();
      }, error => {
        this.loader.hide();
        throw error;
      });


  }

  close() {
    this.unMappedIPAddressesList = [];
    this.unMappedIPAddressModal.hide();
  }

  moveToIPNetwork() {
    this.loader.show();
    this.ipNetworksService.moveToIPNetwork(this.ClientID).subscribe(response => {
      if (response.Success == true) {
        this.toastr.success(response.Moved + this.translate.instant('langIPsMovedToanIPNetwrok') + "<br>" + response.UnMoved + " IP(s) could not find a matching IP Network", "", {
          enableHtml: true,
          timeOut: 4000
        }
        );
        this.getIpnetworkList();
      } else {
        this.loader.show();
        this.toastr.error(this.translate.instant('langMoveMatchingIPNetworkError'));
      }

      this.close();
    }, error => {
      this.loader.show();
      this.toastr.error(this.translate.instant('langMoveMatchingIPNetworkError'));
      this.close();
      throw error;
    });
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.IPNetworks, this.columns);
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }


  moveSelected() {
    const ids = [];
    this.ipnetworkList.filter(x => {
      if (x.checked) {
        ids.push(x.SubnetID);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("IPNetwork", ids, this.ClientID, GlobalConstants.companyName);
    else
      this.toastr.error(this.translate.instant('langSelectIPNetworkToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getIpnetworkList();
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  public printReport(): void {
    this.isPrintReport = !this.isPrintReport;
  }

  public onPrintReport(type): void {
    this.loader.show();
    const selectedObjects: IPNetworkDatagridItem[] = this.filteredIpnetworkList.filter(d => d.checked);
    const objectsForPrinting = selectedObjects.map(o => ({ SubnetID: o.SubnetID, ClientID: o.clientid }));

    this.ipNetworksService.printPdf(objectsForPrinting).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingIPNetworkError'));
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
    this.saveColumns(ColumnTypesEnum.IPNetworks, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  getColumnWidth(column: any) {
    let width = '';

    switch (column.field) {
      case 'Devices':
        width = '10%';
        break;
      case 'IPAdresses':
        width = '6%';
        break;
      case 'vlanid':
        width = '8%';
        break;
      default: 'auto';
    }

    return width;
  }
  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getIpnetworkList();
  }

  doEdit(record) {
    record.isEdit = true;

    this.getSiteListForEdit({ value: record.clientid, record: record }, "IPNetwork");
  }

  doEditCancel(record) {
    var index = this.paginatedIpNetworkList.findIndex((obj) => obj.ObjectID == record.ObjectID);

    this.paginatedIpNetworkList[index] = JSON.parse(JSON.stringify(record.oldData));

    this.paginatedIpNetworkList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedIpNetworkList[index].isEdit = false;
    this.filteredIpnetworkList[index].isEdit = false;
  }

  changeSite($event, record) {
    var siteObj = record.Sites.find((obj) => obj.value == $event.value);
    if (siteObj.value != '' && siteObj.value != '0')
      record.name = siteObj.label;
    else
      record.name = '';

  }

  async saveField(record, bulkEdit = false) {
    this.isValidate = true;
    if (bulkEdit == false) {
      if (!record.subnetName || !record.network)
        this.isValidate = false;
    }
    if (this.isValidate) {
      const body: any = new URLSearchParams();
      body.set("ItemType", "IPNetwork");
      body.set("ItemID", record.ObjectID);
      body.set("Method", "Edit");
      for (const [key, value] of Object.entries(record)) {
        if (value != record.oldData[key]) {
          // Data change.
          if (key == 'siteid') {
            if (record[key] == 0 || record[key] == '0' || record[key] == null || record[key] == '')
              body.set(this.getInlineEditField(key, "IPNetwork").toString(), "!<ac>!");
            else
              body.set(this.getInlineEditField(key, "IPNetwork").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
          else {
            if (this.getInlineEditField(key, "IPNetwork") != '') {
              body.set(this.getInlineEditField(key, "IPNetwork").toString(), this.getEditValue(record[key]));
              record.fieldChange = true;
            }
          }
        }
      }
      var index = this.paginatedIpNetworkList.findIndex((item) => item.SubnetID == record.SubnetID);

      if (record.fieldChange) {
        if (bulkEdit == false) {
          this.loader.show();
        }
        const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();

        if (response) {
          //  this.paginatedIpNetworkList[index].isEdit = false;
          if (response.Save && response.Save === true) {
            this.paginatedIpNetworkList[index] = JSON.parse(JSON.stringify(record));
            //this.paginatedIpNetworkList[index].siteid = record.siteid == 0 || record.siteid == '0' ? '' : record.siteid;
            this.paginatedIpNetworkList[index].oldData = JSON.parse(JSON.stringify(record));

            this.isAnyRecordSave = true;
            if (bulkEdit == false)
              this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));

            this.paginatedIpNetworkList[index].isEdit = false;
            this.filteredIpnetworkList[index].isEdit = false;
            this.paginatedIpNetworkList[index].checked = record.checked;
          }
          else {
            this.paginatedIpNetworkList[index] = JSON.parse(JSON.stringify(record.oldData));
            this.paginatedIpNetworkList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
          this.paginatedIpNetworkList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedIpNetworkList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedIpNetworkList[index].fieldChange = false;
      }
      else {
        this.cancelSaveShow = false;
        this.editShow = true;
        this.isDoAllEdit = true;
        this.paginatedIpNetworkList[index].isEdit = false;
        this.filteredIpnetworkList[index].isEdit = false;
        if (bulkEdit == false)
          this.toastr.error(this.translate.instant('langNothingToUpdate'));
      }
      if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedIpNetworkList.length - 1)) {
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
          this.paginatedIpNetworkList.forEach(async (record) => {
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
      this.paginatedIpNetworkList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.editObjectCount = 0;
    this.loader.show();
    this.doSaveAllField();
  }

  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedIpNetworkList.length) {
      var record = this.paginatedIpNetworkList[this.editObjectCount];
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
    this.paginatedIpNetworkList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  checkValue(record) {
    var index = this.ipnetworkList.findIndex((item) => item.SubnetID == record.SubnetID);
    this.ipnetworkList[index].checked = record.checked;
  }

  onFilter(event, dt) {
    try {
      this.filteredIpnetworkList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.ipnetworkList,'IPNetwork');
      this.paginatedIpNetworkList = this.filteredIpnetworkList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredIpnetworkList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  toggleUser(record) {
    const val = {
      inOut: record.Inout,
      id: record.ObjectID,
      clientID: record.clientID
    };
    this.statusIPNetworkId = record.ObjectID;
    var index = this.paginatedIpNetworkList.findIndex((obj) => obj.ObjectID == record.ObjectID);
    this.paginatedIpNetworkList[index].oldData.Inout = record.Inout;
    this.confirmStatusModal.show(val, 'IPNetwork');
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
        this.paginatedIpNetworkList.filter(x => {
          if (x.ObjectID == val.id)
            x.Inout = val.inOut;
        });
      } else {
        this.paginatedIpNetworkList.filter(x => {
          if (x.ObjectID == this.statusIPNetworkId)
            x.Inout = !x.inOut;
        });
      }
    }
  }

  doShowHideOutOfServiceObject() {
    if (this.showHideOutOfServiceObject == null || this.showHideOutOfServiceObject == true) {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = false;
      this.getIpnetworkList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getIpnetworkList();
    }
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedIpNetworkList.filter(x => {
      if (x.checked) {
        ids.push(x.SubnetID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('IPNetwork', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getIpnetworkList();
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


    if (ipNetworksColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = ipNetworksColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        ipNetworksColumns[companyFieldIndex].selected = false
    }
  }

  ipToInteger(ip: string): number {
    if (ip) 
     return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet, 10), 0);
  }

  printOption() {
      this.reportOptionModal.show();
  }

  closeReport() {
    this.reportOptionModal.hide();
    this.isPrintReport = false;
  }

 
}

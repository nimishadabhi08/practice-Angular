import {
  Component,
  OnInit,
  ViewEncapsulation,
  ElementRef,
  ViewChild,
  ChangeDetectorRef,
  AfterViewChecked,
  OnDestroy,
  Injector,
  AfterViewInit
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { ConfigsService } from './configs.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { AddEditConfigModal } from './add-edit-config/add-edit-config.component';
import { DetailsConfigModal } from './details-config/details-config.component';
import { of, Subject, Subscription } from 'rxjs';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { AppConfig } from '../../app.config';
import { TranslateService } from '@ngx-translate/core';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { ConfigDatagridItem } from '../../shared/models/config-datagrid-item';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { ColumnTypesEnum, configsColumns } from '../utils/datagrid-columns';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { isEmpty } from 'lodash';
import { PasswordsService } from '../../view-points/passwords/passwords.service';
import { DuoAuthComponent } from '../../shared/duo-auth/duo-auth.component';
import { ModalsService } from '../../core/services/modals/modals.service';
import { DefaultPriorities } from '../../core/services/modals/default-priorities.enum';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';

@Component({
  selector: 'app-configs',
  styleUrls: ['../portal.style.scss'],
  templateUrl: './configs.template.html',
  encapsulation: ViewEncapsulation.None
})
export class ConfigsComponent extends PortalListingBase implements OnInit, AfterViewChecked, OnDestroy, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild('addEditConfigModal', { static: true }) addEditConfigModal: AddEditConfigModal;
  @ViewChild('detailsConfigModal') detailsConfigModal: DetailsConfigModal;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild(PrinterComponent) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('duoAuthModal', { static: true }) duoAuthModal: DuoAuthComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  ConfigObjectTypeID = 0;
  configResponse: any;
  filteredConfigList: any;
  paginatedConfigsList: any;
  user = new User();
  el: any;
  $edit: any;
  $delete: any;
  configList: any;
  optionHTML = 'Manage';
  rows: Array<any> = [];
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  confirmationWithoutCancel: boolean;
  isError: boolean = false;
  errorMessage: string;
  ConfigID = 0;
  columns: Array<any> = configsColumns;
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
    className: ['config-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any = [];
  ClientID: number = 0;
  queryprms: any;
  current_user: any;
  configId: number;
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean;

  hideDescription: boolean = false;
  language: string = "en";
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  isShowDeleted: boolean = false;
  datagridQueryParams: any;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;
  configTypes: any = [];
  isAnyRecordSave: boolean = false;
  sortData: any;
  configsTypes: any = [];
  TwoFAcallBackType: string = "";
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    el: ElementRef,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected configsService: ConfigsService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    public appConfig: AppConfig,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    private sidebarService: SidebarService,
    private passwordsService: PasswordsService,
    private modals: ModalsService,
    public injector: Injector) {
    super(injector);
    this.sharedService.setTitle('Configuration List')
    this.queryprms = '';
    this.el = jQuery(el.nativeElement);
    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.ConfigObjectTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.CONFIG_TYPE_ID, `${this.ConfigObjectTypeID}`)
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }
      this.objectType = ColumnTypesEnum.Configs;
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      if (this.current_user && this.current_user.Language) {
        this.language = this.current_user.Language.toLowerCase();
      }

      this.canShowHideOutServiceObjects(this.current_user);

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
          if (Object.keys(params).length == 0) {
            this.queryprms = ""
          }
          if (params.Deleted) {
            //this.queryprms = `${'&Deleted='}${params['Deleted']}`;
            this.isShowDeleted = true;
          }
          else {
            this.isShowDeleted = false;
          }

          if (params["O"] && params["O"] == "1") {
            this.showHideOutOfServiceObject = true;
          }

          this.queryprms = this.getQueryParamsString(route);
          this.datagridQueryParams = this.getDatagridQueryParams(this.router);

          this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

          if (!this.forceReloadGrid)
            this.forceReloadGrid = true;

          this.getConfigsList();
          this.orderChange = false;
        });
    });

    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }

   
    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Configs);
	  this.prepareColumns();

    

    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.columnTypes = ColumnTypesEnum.Configs;
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }


  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';
  deviceICON = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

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


  getConfigsList() {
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
              this.selectedColumns = configsColumns.filter(c => c.selected === true);;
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
                    this.selectedColumns = configsColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = configsColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              if (this.datagridQueryParams && this.datagridQueryParams.TypeIDs && this.datagridQueryParams.Type) {
                const { Type, TypeIDs } = this.datagridQueryParams;
                return this.sharedService.getFilteredList('ConfigList', 'TypeIDs', TypeIDs);
              }
              else {
                return this.sharedService.getConfigsList(this.ConfigObjectTypeID, this.ClientID, this.queryprms, this.showHideOutOfServiceObject);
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

          if (response.length <= 0 && (this.current_user.DisabledFeatures && this.current_user.DisabledFeatures.includes('ConfigItems'))) {
            this.toastr.error(this.translate.instant('langAccessDenied'), '', { enableHtml: true, timeOut: 5000, });
            this.loader.hide();
            return;
          }

          this.forceReloadGrid = false;
          this.configResponse = response;
          this.configList = response.dataGrid;
          this.configList.map((col) => {
            col.optionHTML = this.optionHTML;
            col.type = this.iconHTML(col.ConfigObjectIMG) + (col.itemType ? col.itemType : '');
            col.hostnames = this.deviceICON(col.DeviceIMG) + (col.hostname ? col.hostname : '');
            col.InOut = col.InOut == null ? true : col.InOut;
            col.isEdit = false;
            col.oldData = JSON.parse(JSON.stringify(col));
            col.devices = [];
            col.Sites = [];
            col.fieldChange = false;
            col.AssignedContacts = [];
          });

          this.configList = this.sortDefault(this.selectedColumns, this.configList);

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

          this.paginatedConfigsList = this.configList.slice(0, this.itemsPerPage);
          this.filteredConfigList = this.configList;
          this.configList.forEach((obj) => {
            if (this.configsTypes && this.configsTypes.length >= 0) {
              var isTypeExit = this.configsTypes.find((item) => item.label == obj.itemType)
              if (!isTypeExit)
                this.configsTypes.push({ label: obj.itemType, value: obj.itemType })

            } else {
              this.configsTypes.push({ label: obj.itemType, value: obj.itemType })
            }

          });
          this.length = parseInt(this.configList.length);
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
          if (response && response.hasOwnProperty('DatagridSettings'))
            this.prepareColumn(response['DatagridSettings']);

          if (this.paginationObj) {
            this.itemsPerPage = Number(this.paginationObj.rows);
            this.paginator.changePage(this.paginationObj.page);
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

    setTimeout(() => {
      const $widget = this.el.find('.widget-body');
      this.$edit = $widget.find('.btn-edit');
      this.$delete = $widget.find('.btn-delete');

      // $widget.find('button').on('click', (e) => {
      //   e.preventDefault();
      // });
      this.$edit.on('button#52', () => {
        alert(1);
      });
      this.$delete.on('click', () => {
        alert(2);
      });
      $(document).on('click', 'button#52', function (data: any) {
        alert(3);
      });

    }, 10);

    this.selectedColumns = this.columns.filter(col => col.selected === true);
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'Configuration') {
      this.getConfigsList();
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

    if (this.filteredConfigList)
      this.paginatedConfigsList = this.filteredConfigList.slice(event.first, end);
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

        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Configs, this.sortData);
        this.filteredConfigList = Object.assign([], this.filteredConfigList.sort(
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
              const sortItem1 = v1['item'] ? v1['item'].toString().toLowerCase() : '';
              const sortItem2 = v2['item'] ? v2['item'].toString().toLowerCase() : '';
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

        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Configs, this.sortData);
        this.filteredConfigList = Object.assign([], this.filteredConfigList.sort(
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
              const sortItem1 = v1['item'] ? v1['item'].toString().toLowerCase() : '';
              const sortItem2 = v2['item'] ? v2['item'].toString().toLowerCase() : '';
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

    this.paginatedConfigsList = this.filteredConfigList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredConfigList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }
  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredConfigList = this.utilities.searchCombined(config, this.configList);
      this.paginatedConfigsList = this.filteredConfigList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredConfigList.length;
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

    // let filteredData = this.changeFilter(this.configList, this.config);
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
        await self.saveDefaultItemsPerPage(value, ObjectType.ConfigObject);

        if (value == "All")
          self.itemsPerPage = self.configList.length;
        else
          self.itemsPerPage = value;
        self.paginatedConfigsList = self.filteredConfigList.slice(0, self.itemsPerPage);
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

  //  if (data.ClientID) {
  //    if (data.company) {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID, data.company);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.ClientID).subscribe(() => {
  //      });
  //    }
  //  }
  //}

  onCellClick(record) {
    record.configID = record.ConfigObjectID;
    record['page'] = 'list';
    this.addEditConfigModal.show(record, this.paginationObj);
  }

  deleteConfig(configObject) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + configObject.item + '?';
    this.confirmationMessageHeader = 'Delete Config';
    this.confirmationId = configObject.ConfigObjectID;
    this.confirmationType = 'ConfigObject';
    this.confirmationWithoutCancel = false;
    this.ConfigID = configObject.ConfigObjectID;
    this.ClientID = configObject.clientID;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'ConfigObject': this.confirmDeleteAccount(val);
        break;
    }
  }

  confirmDeleteAccount(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.ConfigID, this.ClientID, 'ConfigObject').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langConfigDeletedSuccess'));
            this.configList = this.configList.filter(x => x.ConfigObjectID != this.ConfigID);
            this.paginatedConfigsList = this.configList.slice(0, this.itemsPerPage);
            this.filteredConfigList = this.configList;
            this.length = parseInt(this.configList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);
            this.isError = true;
            this.errorMessage = this.translate.instant('langConfigDeletedSuccess');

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
              this.toastr.error(this.translate.instant('langdeletingConfigError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langdeletingConfigError'));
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
   // this.saveColumns(ColumnTypesEnum.Configs, columns);
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Configurations.csv');
  }

  detail(event, record) {
    if (record.isEdit == false) {
      if (record.ClientID) {
        if (record.clientname) {
          this.currentCompanyService.setCurrentCompany(record.ClientID, record.clientname);
          this.router.navigate(['app/configurations/' + record.ClientID + '/' + record.ConfigObjectID]);
        } else {
          this.currentCompanyService.setCurrentCompany(record.ClientID).subscribe(() => {
            this.router.navigate(['app/configurations/' + record.ClientID + '/' + record.ConfigObjectID]);
          });
        }
      }
    }
  }

  toggleUser(record) {
    const val = {
      inOut: record.InOut,
      id: record.ConfigObjectID,
      clientID: record.ClientID
    };
    this.configId = record.ConfigObjectID;
    var index = this.paginatedConfigsList.findIndex((obj) => obj.ConfigObjectID == record.ConfigObjectID);
    this.paginatedConfigsList[index].oldData.InOut = record.InOut;
    this.confirmStatusModal.show(val, 'ConfigObject');

  }

  addConfig() {
    this.router.navigate(['/app/add-configuration']);
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.configList.filter(x => {
      if (x.checked) {
        ids.push(x.ConfigObjectID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('ConfigObject', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langdeletingConfigError'));
            } else {
              this.isMassDelete = false;
              this.getConfigsList();
              this.toastr.success(this.translate.instant('langConfigDeletedSuccess'));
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
    this.paginatedConfigsList.filter(x => {
      if (x.checked) {
        ids.push(x.ConfigObjectID);
        x.InOut = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('ConfigObject', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getConfigsList();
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
    this.paginatedConfigsList.filter(x => {
      if (x.checked) {
        ids.push(x.ConfigObjectID);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'ConfigObject', true);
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
        this.paginatedConfigsList.filter(x => {
          if (x.ConfigObjectID == val.id)
            x.InOut = val.inOut;
        });
      } else {
        this.paginatedConfigsList.filter(x => {
          if (x.ConfigObjectID == this.configId)
            x.InOut = !x.InOut;
        });
      }
    }
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Configs, this.columns);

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
    this.configList.filter(x => {
      if (x.checked) {
        ids.push(x.ConfigObjectID);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("Configuration", ids);
    else
      this.toastr.error(this.translate.instant('langSelectConfigToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getConfigsList();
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
    const selectedConfigs: ConfigDatagridItem[] = this.filteredConfigList.filter(d => d.checked);
    const configsForPrinting = selectedConfigs.map(c => ({ ConfigID: c.ConfigObjectID, ClientID: c.ClientID }));

    this.configsService.printPdf(configsForPrinting, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingConfigError'));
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
    //this.saveColumns(ColumnTypesEnum.Configs, this.selectedColumns);
    this.orderChange = true;
    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getConfigsList();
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
          this.paginatedConfigsList.forEach(async (record) => {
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
      this.isDoAllEdit = true;
      this.paginatedConfigsList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedConfigsList.forEach((obj) => {
      if (!obj.item )
        this.isValidate = false;
    });
    if (this.isValidate) {
      this.editObjectCount = 0;
      this.loader.show();
      this.doSaveAllField();
    } else {
      this.toastr.error(this.translate.instant('langProvideConfiguration'));
      return;
    }

  }

  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedConfigsList.length) {
      var record = this.paginatedConfigsList[this.editObjectCount];
      await this.saveField(record, true);
      this.editObjectCount++;
      this.doSaveAllField();
    }
    else {
      this.loader.hide();
    }
  }


  doEditCancel(record) {
    var index = this.paginatedConfigsList.findIndex((obj) => obj.ConfigObjectID == record.ConfigObjectID);
    this.paginatedConfigsList[index] = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedConfigsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedConfigsList[index].isEdit = false;
    this.filteredConfigList[index].isEdit = false;
  }

  doEdit(record) {
    record.isEdit = true;
    this.oldType = record.ConfigObjectTypeID;

    if (this.configTypes.length <= 0)
      this.getConfigTypes(record);

    this.getSiteListForEdit({ value: record.ClientID, record: record }, "Config");
    this.getDeviceList({ value: record.ClientID, record: record });
    this.getAssignedContactsForEdit({ value: record.ClientID, record: record },'Config');
  }

  async saveField(record, bulkEdit = false) {

    const body: any = new URLSearchParams();
    body.set("ItemType", "ConfigObject");
    body.set("ItemID", record.ConfigObjectID);
    body.set("Method", "Edit");
    for (const [key, value] of Object.entries(record)) {
      if (value != record.oldData[key]) {
        // Data change.
        if (key == 'item' && !record.item) {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langProvideConfiguration'));
          return;
        }
        if (key == 'ConfigObjectTypeID' || key == 'DeviceID' || key == 'SiteID' || key == 'AssignedContactID' ) {
          if (record[key] == 0 || record[key] == '0' || record[key] == null || record[key] == '')
            body.set(this.getInlineEditField(key, "Configuration").toString(), "!<ac>!");
          else {
            if (key == 'ConfigObjectTypeID')
              this.oldTypeUpdated = true;

            body.set(this.getInlineEditField(key, "Configuration").toString(), this.getEditValue(record[key]));

          }
          record.fieldChange = true;
        }
        else {
          if (this.getInlineEditField(key, "Configuration") != '') {
            body.set(this.getInlineEditField(key, "Configuration").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
        }
      }
    }
    var index = this.paginatedConfigsList.findIndex((item) => item.ConfigObjectID == record.ConfigObjectID);

    if (record.fieldChange) {
      if (bulkEdit == false) {
        this.loader.show();
      }
      const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();

      if (response) {
        //this.paginatedConfigsList[index].isEdit = false;
        if (response.Save && response.Save === true) {
          this.paginatedConfigsList[index] = JSON.parse(JSON.stringify(record));
          this.paginatedConfigsList[index].oldData = JSON.parse(JSON.stringify(record));
          this.isAnyRecordSave = true;
          if (bulkEdit == false) {
            if (this.oldType != this.paginatedConfigsList[index].ConfigObjectTypeID) {
              const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
              this.sidebarService.getLeftMenu(Number(clientId), true);
            }
            this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
          }

          this.paginatedConfigsList[index].isEdit = false;
          this.filteredConfigList[index].isEdit = false;
          this.paginatedConfigsList[index].checked = record.checked;
        }
        else {
          this.paginatedConfigsList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedConfigsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedConfigsList[index] = JSON.parse(JSON.stringify(record.oldData));
        this.paginatedConfigsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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

      this.paginatedConfigsList[index].fieldChange = false;
    }
    else {
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.paginatedConfigsList[index].isEdit = false;
      this.filteredConfigList[index].isEdit = false;
      if (bulkEdit == false)
        this.toastr.error(this.translate.instant('langNothingToUpdate'));
    }
    if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedConfigsList.length - 1)) {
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

  async getConfigTypes(record) {
    this.loader.show();
    await this.sharedService.getTypes('ConfigObject')
      .subscribe(response => {
        if (response) {
          this.configTypes = [{ label: 'Select config', value: 0 }];
          response.filter(x => {
            this.configTypes.push({ label: x.ConfigObjectType, value: +x.ConfigObjectTypeID });
          });
          //if (!record.ConfigObjectTypeID) {
          //  record.ConfigObjectTypeID = this.configTypes[0].value;
          //  record.oldData.ConfigObjectTypeID = this.configTypes[0].value;
          //}
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        console.log('error: ', error);
      });
  }

  changeItemType(itemTypeObject, record) {
    var itemObj = this.configTypes.find((obj) => obj.value == itemTypeObject.value);
    if (itemObj.value != '' && itemObj.value != '0')
      record.itemType = itemObj.label;
    else
      record.itemType = '';
  }

  doAllEditCancel() {
    this.cancelSaveShow = false;
    this.editShow = true;
    this.paginatedConfigsList.forEach((record) => {
      this.doEditCancel(record);
    });
  }
  async getDeviceList(data) {
    await this.sharedService.getPortalObjects('Device', data.value)
      .subscribe(response => {
        data.record.devices = [{ label: 'Select Device', value: 0 }];
        if (response && response.Devices.length > 0) {
          response.Devices.filter(x => {
            data.record.devices.push({ label: x.Name, value: x.DeviceID });
          });
        }

        //if (!data.record.DeviceID) {
        //  data.record.DeviceID = data.record.devices[0].value
        //  data.record.oldData.DeviceID = data.record.devices[0].value
        //}

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  changeDevice($event, record) {
    var devicesObj = record.devices.find((obj) => obj.value == $event.value);
    if (devicesObj.value != '' && devicesObj.value != '0')
      record.hostname = devicesObj.label;
    else
      record.hostname = '';
  }

  checkValue(record) {
    var index = this.configList.findIndex((item) => item.ConfigObjectID == record.ConfigObjectID);
    this.configList[index].checked = record.checked;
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
      return ""
  }

  getIconFAS(icon) {
    return icon.replace('fa ', 'fas ');
  }
  onFilter(event, dt) {
    try {
      this.filteredConfigList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.configList);
      this.paginatedConfigsList = this.filteredConfigList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredConfigList.length;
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
      if (columnDataForAll && columnDataForAll.length > 0 && columnDataForAll[0].JSONData['defaultColumns']) {
        if (this.columns && (this.ClientID || GlobalConstants.clientId)) {
          var companyFieldIndex = columnDataForAll[0].JSONData['defaultColumns'].findIndex((field) => field.field == 'clientname');
          if (companyFieldIndex != -1)
            columnDataForAll[0].JSONData['defaultColumns'][companyFieldIndex].selected = false
        }
      }
      this.selectedColumnForAll = columnDataForAll;
      this.sharedService.getSetting(ObjectType + '-' + this.ConfigObjectTypeID).subscribe(columnData => {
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
    this.saveColumns(ColumnTypesEnum.Configs, event, true);
  }

  doShowHideOutOfServiceObject() {
    if (this.showHideOutOfServiceObject == null || this.showHideOutOfServiceObject == true) {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = false;
      this.getConfigsList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getConfigsList();
    }
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedConfigsList.filter(x => {
      if (x.checked) {
        ids.push(x.ConfigObjectID);
        x.InOut = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('ConfigObject', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getConfigsList();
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
    this.promptCredentialAccessReason(record.ConfigObjectID).then(
      (val) => {
        this.sharedService.getPassword(record.credentialID, record.credentialType, record.ClientID)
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
                    this.duoAuthModal.show(record.credentialID, record.credentialType, record.ClientID, response["2FAType"]);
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
                              this.requestAccess(record.ClientID, response);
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
                    this.requestAccess(record.ClientID, response);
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

    const id = record.ConfigObjectID || record.ConfigObjectID;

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
          self.toastr.error(message.Error || message.ERROR, null, { enableHtml: true });
        }
        else if (typeof response.Message === 'string') {
          self.toastr.error(response.Message);
        }
        else {
          self.toastr.error(self.translate.instant('langCopy2faCodeError'));
        }
      }
    }

    this.sharedService.getOTP(record.ClientID, "ConfigObject", id)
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
                this.duoAuthModal.show(id, "ConfigObject", record.ClientID, response["2FAType"], true);
              }
              else {
                // Prompt for 2FA
                this.prompt2FA(id, "ConfigObject", null, response["2FAType"], true).then(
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
  get2faRecoveryCodes(record: any) {
    this.loader.show();
    this.configsService.getTwoFARecoveryCodes(record.ConfigObjectID).subscribe(response => {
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


  promptCredentialAccessReason(ConfigObjectID) {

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
                self.sharedService.submitPasswordAccessReason(reason, ConfigObjectID, 'ConfigObject')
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


  hideCompayColumnIfClientID() {
    if (this.columns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = this.columns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        this.columns[companyFieldIndex].selected = false
    }

    if (configsColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = configsColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        configsColumns[companyFieldIndex].selected = false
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

import {
  Component,
  HostBinding,
  OnInit,
  ViewEncapsulation,
  ViewChild,
  ChangeDetectorRef,
  ElementRef,
  OnDestroy,
  AfterViewChecked,
  AfterViewInit,
  Injector
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { AgreementsService } from './agreements.service';
import { AddEditAgreementModal } from './add-edit-agreement/add-edit-agreement.component';
import { of, Subject, Subscription } from 'rxjs';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { AccessListModalComponent } from '../../shared/access-list/access-list.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { DateFormatService } from '../../services/date-format.service';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { AppConfig } from '../../app.config';
import { TranslateService } from '@ngx-translate/core';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { AgreementDatagridItem } from '../../shared/models/agreement-datagrid-item';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { agreementsColumns, ColumnTypesEnum } from '../utils/datagrid-columns';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
declare let moment: any;
import { isEmpty } from 'lodash';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';
@Component({
  selector: 'app-agreements',
  styleUrls: ['../portal.style.scss'],
  templateUrl: './agreements.template.html',
  encapsulation: ViewEncapsulation.None,

})
export class AgreementsComponent extends PortalListingBase implements OnInit, OnDestroy, AfterViewChecked, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  moment = moment;
  @HostBinding('class') classes = 'agreements-page';
  @ViewChild('addEditAgreementModal', { static: true }) addEditAgreementModal: AddEditAgreementModal;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator') paginator: Paginator;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild(PrinterComponent) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  AgreementTypeID = 0;
  filteredAgreementList: any;
  paginatedAgreementsList: any;
  user = new User();
  configResponse: any;
  configList: any;
  optionHTML = 'Manage';
  rows: Array<any> = [];
  columns: Array<any> = agreementsColumns;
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
    className: ['agreements-table', 'table-striped', 'table-bordered']
  };
  multiSortMeta = [];
  startPage: number = 0;
  selectedColumns: any[];
  ClientID: number = 0;
  queryprms: any;
  current_user: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  AggrementID: number;
  statusAgreementId: number;
  el: ElementRef;
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  isShowCost: boolean = false;
  groupedAgreements: any[] = [];
  grandTotalCost: any;
  grandTotalSum: any;
  grandTotal: any;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;

  hideDescription: boolean = false;
  language: string = "en";
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  isShowDeleted: boolean = false;
  datagridQueryParams: any;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;


  agreementsTypes: any[] = [];
  agreementsSubTypes: any[] = [];
  vendorList: any[] = [];
  isAnyRecordSave: boolean = false;
  costError: boolean = false;
  unusedError: boolean = false;
  consumedError: boolean = false;
  sortData: any;
  agreementTypes: any = [];
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected agreementsService: AgreementsService,
    protected utilities: Utilities,
    el: ElementRef,
    private currentCompanyService: CurrentCompanyService,
    private _dateFormatService: DateFormatService,
    public appConfig: AppConfig,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    public sidebarService: SidebarService,
    public injector: Injector) {
    super(injector);
    this.getDateTimeFormat();
    this.queryprms = '';
    this.objectType = ColumnTypesEnum.Agreements;
    this.sharedService.setTitle('Agreement List');
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.canShowHideOutServiceObjects(this.current_user);
    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }


    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.AgreementTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.AGREEMENT_TYPE_ID, `${this.AgreementTypeID}`)
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }
      this.paramsSub = this.route.queryParams
        // tslint:disable-next-line: no-shadowed-variable
        .subscribe(params => {
          this.queryprms = "";
          if (params.Deleted) {
            //this.queryprms = `${'&Deleted='}${params['Deleted']}`;
            this.isShowDeleted = true;
          }
          else {
            this.isShowDeleted = false;
          }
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
          this.datagridQueryParams = this.getDatagridQueryParams(this.router);

          this.hideDescription = localStorage.getItem('hideHelp') ? true : false
          this.orderChange = false;

          if (!this.forceReloadGrid)
            this.forceReloadGrid = true;

          this.getAgreementsList();
        });
    });

    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }

    this.el = el;
    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Agreements);
    this.prepareColumns();

    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.columnTypes = ColumnTypesEnum.Agreements;
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  titleCaseWord(word: string) {
    if (!word) return word;
    return word[0].toUpperCase() + word.substr(1).toLowerCase();
  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  getAgreementsList() {
    this.isShowCost = false;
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
              this.selectedColumns = agreementsColumns.filter(c => c.selected === true);;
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
                    this.selectedColumns = agreementsColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = agreementsColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              if (this.datagridQueryParams && this.datagridQueryParams.TypeIDs && this.datagridQueryParams.Type) {
                const { Type, TypeIDs } = this.datagridQueryParams;
                return this.sharedService.getFilteredList(Type, 'TypeIDs', TypeIDs);
              }
              else {
                return this.sharedService.getAgreementsList(this.AgreementTypeID, this.ClientID, this.queryprms, this.showHideOutOfServiceObject);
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


          if (response.length <= 0 && (this.current_user.DisabledFeatures && this.current_user.DisabledFeatures.includes('Agreements'))) {
            this.toastr.error(this.translate.instant('langAccessDenied'), '', { enableHtml: true, timeOut: 5000, });
            this.loader.hide();
            return;
          }

          this.forceReloadGrid = false;
          this.configResponse = response;
          this.configList = response.dataGrid;
          this.configList.map((col) => {
            col.optionHTML = this.optionHTML;
            col.type = this.iconHTML(col.itemImage) + (col.itemType ? col.itemType : '');
            col.inout = col.inout == null ? true : col.inout;
            col.Sites = [];
            col.vendorList = [];
            col.agreementsSubTypes = [];
            col.IssueDate = col.IssueDate ? new Date(col.IssueDate) : undefined;
            col.ExpireDate = col.ExpireDate ? new Date(col.ExpireDate) : undefined;
            col.isEdit = false;
            col.oldData = JSON.parse(JSON.stringify(col));
            col.fieldChange = false;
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

          this.paginatedAgreementsList = this.configList.slice(0, this.itemsPerPage);
          this.filteredAgreementList = this.sortDefault(this.selectedColumns, this.configList);
          this.configList.forEach((obj) => {
            if (this.agreementTypes && this.agreementTypes.length >= 0) {
              var isTypeExit = this.agreementTypes.find((item) => item.label == obj.itemType)
              if (!isTypeExit)
                this.agreementTypes.push({ label: obj.itemType, value: obj.itemType })

            } else {
              this.agreementTypes.push({ label: obj.itemType, value: obj.itemType })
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

          // Execute sort 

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

    if (init && init == 'Agreement') {
      this.getAgreementsList();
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

    if (this.filteredAgreementList)
     this.paginatedAgreementsList = this.filteredAgreementList.slice(event.first, end);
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
        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Agreements, this.sortData);
        if (sortField == "ExpireDate") {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(this.compareExpireDateAsc));
        }
        else if (sortField == "IssueDate") {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(this.compareIssueDateAsc));
        }
        else if (sortField == 'cost' || sortField == 'UnUsed' || sortField == 'Consumed') {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(
            this.firstSortBy(function (a, b) {
              const sortV1 = a.cost ? a.cost.toString() : '';
              const sortV2 = b.cost ? b.cost.toString() : '';

              return sortV2 - sortV1
            })
              .thenSortBy(function (a, b) {
                const sortV1 = a.cost ? a.cost.toString() : '';
                const sortV2 = b.cost ? b.cost.toString() : '';
                return sortV1 - sortV2
              })
          ));
        }
        else if (sortField == 'Number') {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] ? v1[sortField] : '';
            const sortV2 = v2[sortField] ? v2[sortField] : '';
            if (sortV1 < sortV2) {
              return -1;
            } else if (sortV1 > sortV2) {
              return 1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] ? v1['item'] : '';
              const sortItem2 = v2['item'] ? v2['item'] : '';
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            })
          ));
        }
        else {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(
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
        }
      } else if (this.dataTable.sortOrder === -1) {
          this.sortData['sortType'] = 'DESC';
          this.sortData['field'] = sortField;
        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Agreements, this.sortData);
        if (sortField == "ExpireDate") {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(this.compareExpireDateDesc));
        }
        else if (sortField == "IssueDate") {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(this.compareIssueDateDesc));
        }
        else if (sortField == 'cost' || sortField == 'UnUsed' || sortField == 'Consumed') {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(function (a, b) {
            const sortV1 = a.cost ? a.cost.toString() : '';
            const sortV2 = b.cost ? b.cost.toString() : '';
            return sortV1 - sortV2
          }
          ));
        }
        else if (sortField == 'Number') {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(
            this.firstSortBy(function (v1, v2) {
              const sortV1 = v1[sortField] ? v1[sortField] : '';
              const sortV2 = v2[sortField] ? v2[sortField]: '';
              if (sortV1 < sortV2) {
                return 1;
              } else if (sortV1 > sortV2) {
                return -1;
              } else
                return 0;
            })
              .thenSortBy(function (v1, v2) {
                const sortKb1 = v1['item'] ? v1['item'] : '';
                const sortKb2 = v2['item'] ? v2['item']: '';
                if (sortKb1 < sortKb2) {
                  return -1;
                } else if (sortKb1 > sortKb2) {
                  return 1;
                } else
                  return 0;
              })
          ));
        }
        else {
          this.filteredAgreementList = Object.assign([], this.filteredAgreementList.sort(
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
                const sortKb1 = v1['item'] ? v1['item'].toString().toLowerCase() : '';
                const sortKb2 = v2['item'] ? v2['item'].toString().toLowerCase() : '';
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

    this.paginatedAgreementsList = this.filteredAgreementList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredAgreementList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }


  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredAgreementList = this.utilities.searchCombined(config, this.configList);
      this.paginatedAgreementsList = this.filteredAgreementList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredAgreementList.length;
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Agreement);

        if (value == "All")
          self.itemsPerPage = self.configList.length;
        else
          self.itemsPerPage = value;

        self.paginatedAgreementsList = self.filteredAgreementList.slice(0, self.itemsPerPage);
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
  //    if (data.company) {
  //      this.currentCompanyService.setCurrentCompany(data.clientid, data.company);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.clientID).subscribe(() => {
  //      });
  //    }
  //  }
  //}

  onCellClick(record) {
    record['page'] = 'list';
    this.addEditAgreementModal.show(record, this.paginationObj);
  }

  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);

    localStorage.setItem('SelectedAgreementColumns', JSON.stringify(columns));
    //this.saveColumns(ColumnTypesEnum.Agreements, columns);
    this.orderChange = true;
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Agreement.csv');
  }

  detail(event, record) {
    if (record.isEdit == false) {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (record.clientid) {
          if (record.company) {
            this.currentCompanyService.setCurrentCompany(record.clientid, record.company);
            this.router.navigate(['app/agreements/' + record.clientid + '/' + record.AgreementID]);
          } else {
            this.currentCompanyService.setCurrentCompany(record.clientid).subscribe(() => {
              this.router.navigate(['app/agreements/' + record.clientid + '/' + record.AgreementID]);
            });
          }
        }
      }
    }
  }

  deleteAgreement(agreement) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete Agreement ' + agreement.item + '?';
    this.confirmationMessageHeader = 'Delete Agreement';
    this.confirmationId = agreement.AgreementID;
    this.confirmationType = 'Agreement';
    this.AggrementID = agreement.AgreementID;
    this.ClientID = agreement.clientid;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Agreement': this.confirmDeleteAgreement(val);
        break;
    }
  }

  confirmDeleteAgreement(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.AggrementID, this.ClientID, 'Agreement').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langAgreementDeleteSuccess'));
            this.configList = this.configList.filter(x => x.AgreementID != this.AggrementID);
            this.paginatedAgreementsList = this.configList.slice(0, this.itemsPerPage);
            this.filteredAgreementList = this.configList;
            this.length = parseInt(this.configList.length);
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
              this.toastr.error(this.translate.instant('langDeleteAgreementsError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langDeleteAgreementsError'));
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
      id: record.AgreementID,
      clientID: record.clientid
    };
    this.statusAgreementId = record.AgreementID;
    var index = this.paginatedAgreementsList.findIndex((obj) => obj.AgreementID == record.AgreementID);
    this.paginatedAgreementsList[index].oldData.inout = record.inout;
    this.confirmStatusModal.show(val, 'Agreement');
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
        this.paginatedAgreementsList.filter(x => {
          if (x.AgreementID == val.id)
            x.inout = val.inOut;
        });
      } else {
        this.paginatedAgreementsList.filter(x => {
          if (x.AgreementID == this.statusAgreementId)
            x.inout = !x.inout;
        });
      }
    }
  }

  addAgreement() {
    this.router.navigate(['/app/add-agreement']);
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.filteredAgreementList.filter(x => {
      if (x.checked) {
        ids.push(x.AgreementID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('Agreement', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langDeleteAgreementsError'));
            } else {
              this.isMassDelete = false;
              this.getAgreementsList();
              this.toastr.success(this.translate.instant('langDeleteAgreementsSuccess'));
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
    this.paginatedAgreementsList.filter(x => {
      if (x.checked) {
        ids.push(x.AgreementID);
        x.inout = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Agreement', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getAgreementsList();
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
    this.paginatedAgreementsList.filter(x => {
      if (x.checked) {
        ids.push(x.AgreementID);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'Agreement', true);
  }

  showCosts() {
    this.isMassDelete = false;
    this.groupedAgreements = [];
    this.isShowCost = !this.isShowCost;
    if (this.isShowCost) {
      const groupByName = {};
      this.configList.forEach(function (a) {
        groupByName[a.itemType] = groupByName[a.itemType] || [];
        groupByName[a.itemType].push(a);
      });
      this.groupedAgreements = Object.keys(groupByName)
        .map(key => ({ key, value: groupByName[key], cost: this.getCost(groupByName[key]) }));
      this.grandTotalCost = this.getCost(this.groupedAgreements);
      this.grandTotalSum = this.getSum(this.groupedAgreements);
      this.grandTotal = this.getTotal(this.groupedAgreements);
    } else {
      this.getAgreementsList();
    }
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });
    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Agreements, this.columns);
    this.selectedColumns = this.columns.filter(c => c.selected === true);
  }

  getTotal(agreement) {
    let sum = 0;
    for (const item of agreement) {
      for (const v of item.value) {
        if (v.cost && v.cost > 0) {
          sum += (v.Number * v.cost);
        }
      }
    }
    return sum;
  }

  getSum(agreement) {
    let sum = 0;
    for (const item of agreement) {
      for (const v of item.value) {
        if (v.cost && v.cost > 0) {
          sum += v.Number;
        }
      }
    }
    return sum;
  }

  getCost(agreement) {
    let cost = 0;
    for (const item of agreement) {
      cost += item.cost ? item.cost : 0;
    }
    return cost;
  }

  accessList() {
    const obj = {
      type: 'Agreement',
      itemID: null,
      clientID: this.ClientID
    };
    this.accessListModalComponent.show(obj);
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  moveSelected() {
    const ids = [];
    this.configList.filter(x => {
      if (x.checked) {
        ids.push(x.AgreementID);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("Agreement", ids, this.ClientID, GlobalConstants.companyName);
    else
      this.toastr.error(this.translate.instant('langKindlySelectAgreementToMoves'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getAgreementsList();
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
    const selectedAgreements: AgreementDatagridItem[] = this.filteredAgreementList.filter(d => d.checked);
    const agreementsForPrinting = selectedAgreements.map(a => ({ AgreementID: a.AgreementID, ClientID: this.ClientID }));

    this.agreementsService.printPdf(agreementsForPrinting, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingAgreementError'));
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

  getAgreementCount(record: any) {
    let count = 0;
    if (record.cost && record.cost > 0) {
      for (const r of record.value) {
        if (r.cost && r.cost > 0) {
          count += r.Number;
        }
      }
    }
    return count;
  }

  getAgreementTotal(record: any) {
    let total = 0;
    if (record.cost && record.cost > 0) {
      for (const r of record.value) {
        if (r.cost && r.cost > 0) {
          total += r.Number * r.cost;
        }
      }
    }
    return total;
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
    //this.saveColumns(ColumnTypesEnum.Agreements, this.selectedColumns);
    this.orderChange = true;

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getAgreementsList();
  }


  doEdit(record) {
    record.isEdit = true;
    record.vendorID = record.Vendor;
    this.oldType = record.agreementtypeid;

    if (this.isDoAllEdit == false) {
      if (this.agreementsTypes.length <= 0)
        this.getAgreementsTypes();

      if (this.vendorList.length <= 0)
        this.getVendorList();
    }
    this.getAgreementsSubTypes({ value: record.agreementtypeid, record: record });
    this.getSiteListForEdit({ value: record.clientid, record: record }, "Agreement");

  }

  doEditCancel(record) {
    const IssueDate = record.oldData.IssueDate;
    const ExpireDate = record.oldData.ExpireDate;
    var index = this.paginatedAgreementsList.findIndex((obj) => obj.AgreementID == record.AgreementID);

    this.paginatedAgreementsList[index] = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedAgreementsList[index].IssueDate = IssueDate ? new Date(IssueDate) : undefined;
    this.paginatedAgreementsList[index].ExpireDate = ExpireDate ? new Date(ExpireDate) : undefined;

    this.paginatedAgreementsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedAgreementsList[index].isEdit = false;
    this.filteredAgreementList[index].isEdit = false;
  }

  changeType(data, record) {
    var agreementObj = this.agreementsTypes.find((obj) => obj.value == data.value);
    record.itemType = agreementObj.label;
    this.getAgreementsSubTypes({ value: data.value, record: record });
    record.AgreementSubTypeID = null;
    record.subTypes = null;
  }

  changeSubType(data, record) {
    var agreementSubTypeObj = this.agreementsSubTypes.find((obj) => obj.value == data.value);
    if (agreementSubTypeObj.value != '' && agreementSubTypeObj.value != '0')
      record.agreementsSubTypes = agreementSubTypeObj.label;
    else
      record.agreementsSubTypes = '';
  }

  getAgreementsSubTypes(data) {
    this.agreementsSubTypes = [];
    setTimeout(() => {
      const query = `&AgreementTypeID=${data.value}`;
      this.sharedService.getTypes('Agreement', query)
        .subscribe(response => {
          if (response) {
            data.record.agreementsSubTypes = [{ label: 'Select Type', value: '' }];
            response.filter(x => {
              data.record.agreementsSubTypes.push({ label: x.AgreementSubTypeName, value: +x.AgreementSubTypeID });
            });
            //if (!data.record.AgreementSubTypeID) {
            //  data.record.AgreementSubTypeID = data.record.agreementsSubTypes[0].value
            //  data.record.oldData.AgreementSubTypeID = data.record.agreementsSubTypes[0].value
            //}
          }

        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }, 0);
  }

  async getAgreementsTypes() {
    this.loader.show();
    await this.sharedService.getTypes('Agreement')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.agreementsTypes.push({ label: x.AgreementType, value: +x.AgreementTypeID });
          });

        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        console.log('error: ', error);
      });
  }

  onChangeVendor($event, record) {
    var vendorObj = this.vendorList.find((obj) => obj.value == $event.value);
    record.Vendor = vendorObj.label;

  }

  async getVendorList() {
    this.loader.show();
    await this.sharedService.getPortalCustomOption('AgreementVendor', null)
      .subscribe(response => {
        this.vendorList = [];
        if (response && response.AgreementVendors.length > 0) {
          response.AgreementVendors.filter(x => {
            this.vendorList.push({ label: x.Vendor, value: x.VendorID });
          });
        }

        //if (!data.record.vendorID) {
        //  data.record.vendorID = data.record.vendorList[0].value
        //  data.record.oldData.vendorID = data.record.vendorList[0].value;
        //}
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }


  async saveField(record, bulkEdit = false) {
    const IssueDate = record.IssueDate;
    const ExpireDate = record.ExpireDate;
    const body: any = new URLSearchParams();
    body.set("ItemType", "Agreement");
    body.set("ItemID", record.AgreementID);
    body.set("Method", "Edit");
    for (const [key, value] of Object.entries(record)) {
      if (value != record.oldData[key]) {
        // Data change.
        if (key == 'item' && !record.item) {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langAgreementNameRequired'));
          return;
        }
        if (key == 'IssueDate' || key == 'ExpireDate') {
          var d1 = new Date(value as Date);
          var d2 = new Date(record.oldData[key]);
          var dif = d1.getTime() !== d2.getTime();

          if (dif) {
            record[key] = record[key] ? this.sharedService.convertDate(record[key]) : "!<ac>!";
            body.set(this.getInlineEditField(key, "Agreement").toString(), record[key]);
            record.fieldChange = true;
          }
        }
        else if (key == 'Vendor') {
          var vendor = record.Vendor == 'Select Vendor' || record.Vendor == 'Select Vendor ' ? '' : record.Vendor;
          body.set(this.getInlineEditField(key, "Agreement").toString(), vendor);
          record.fieldChange = true;
        }
        else if (key == 'agreementtypeid' || key == 'SiteID'
          || key == 'AgreementSubTypeID') {
          if (record[key] == 0 || record[key] == '0')
            body.set(this.getInlineEditField(key, "Agreement").toString(), "!<ac>!");
          else {
            if (key == 'agreementtypeid')
              this.oldTypeUpdated = true;

            body.set(this.getInlineEditField(key, "Agreement").toString(), this.getEditValue(record[key]));
          }
          record.fieldChange = true;
        }
        else if (key == 'cost') {
          body.set(this.getInlineEditField(key, "Agreement").toString(), this.getEditValue(record[key]));
          record.fieldChange = true;
        }
        else {
          if (this.getInlineEditField(key, "Agreement") != '') {
            if (key == 'Number' || key == 'UnUsed' || key == 'Consumed') {
              body.set(this.getInlineEditField(key, "Agreement").toString(), this.getEditValue(record[key]).toString());
            } else {
              body.set(this.getInlineEditField(key, "Agreement").toString(), this.getEditValue(record[key]));
            }
            record.fieldChange = true;
          }
        }
      }
    }
    var index = this.paginatedAgreementsList.findIndex((item) => item.AgreementID == record.AgreementID);

    if (record.fieldChange) {
      if (bulkEdit == false) {
        this.loader.show();
      }
      const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();

      if (response) {
        // this.paginatedAgreementsList[index].isEdit = false;
        if (response.Save && response.Save === true) {
          this.paginatedAgreementsList[index] = JSON.parse(JSON.stringify(record));
          this.paginatedAgreementsList[index].IssueDate = IssueDate ? new Date(IssueDate) : undefined;
          this.paginatedAgreementsList[index].ExpireDate = ExpireDate ? new Date(ExpireDate) : undefined;
          // this.paginatedAgreementsList[index].agreementtypeid = record.agreementtypeid == 0 || record.agreementtypeid == '0' ? '' : record.agreementtypeid;
          // this.paginatedAgreementsList[index].SiteID = record.SiteID == 0 || record.SiteID == '0' ? '' : record.SiteID;
          // this.paginatedAgreementsList[index].AgreementSubTypeID = record.AgreementSubTypeID == 0 || record.AgreementSubTypeID == '0' ? '' : record.AgreementSubTypeID;
          // this.paginatedAgreementsList[index].vendorID = record.vendorID == 0 || record.vendorID == '0' ? '' : record.vendorID;
          this.paginatedAgreementsList[index].oldData = JSON.parse(JSON.stringify(this.paginatedAgreementsList[index]));
          this.isAnyRecordSave = true;
          if (bulkEdit == false) {
            if (this.oldType != this.paginatedAgreementsList[index].agreementtypeid) {
              const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
              this.sidebarService.getLeftMenu(Number(clientId), true);
            }
            this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
          }
          this.paginatedAgreementsList[index].isEdit = false;
          this.filteredAgreementList[index].isEdit = false;
          this.paginatedAgreementsList[index].checked = record.checked;
        }
        else {
          this.paginatedAgreementsList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedAgreementsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedAgreementsList[index] = JSON.parse(JSON.stringify(record.oldData));
        this.paginatedAgreementsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
      this.paginatedAgreementsList[index].fieldChange = false;
    }
    else {
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.paginatedAgreementsList[index].isEdit = false;
      this.filteredAgreementList[index].isEdit = false;
      if (bulkEdit == false)
        this.toastr.error(this.translate.instant('langNothingToUpdate'));
    }

    if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedAgreementsList.length - 1)) {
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

          if (this.agreementsTypes.length <= 0)
            this.getAgreementsTypes();

          if (this.vendorList.length <= 0)
            this.getVendorList();

          this.isDoAllEdit = true;
          this.paginatedAgreementsList.forEach(async (record) => {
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
      if (this.agreementsTypes.length <= 0)
        this.getAgreementsTypes();

      if (this.vendorList.length <= 0)
        this.getVendorList();

      this.isDoAllEdit = true;
      this.paginatedAgreementsList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedAgreementsList.forEach((obj) => {
      if (!obj.item)
        this.isValidate = false;
    });
    if (this.isValidate) {
      this.editObjectCount = 0;
      this.loader.show();
      this.doSaveAllField();
    } else {
      this.toastr.error(this.translate.instant('langAgreementNameRequired'));
      return;
    }
  }
  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedAgreementsList.length) {
      var record = this.paginatedAgreementsList[this.editObjectCount];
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
    this.paginatedAgreementsList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  checkValue(record) {
    var index = this.configList.findIndex((item) => item.AgreementID == record.AgreementID);
    this.configList[index].checked = record.checked;
  }

  compareExpireDateAsc(a, b) {
    // nulls sort after anything else
    if (a.ExpireDate == undefined || a.ExpireDate == null || a.ExpireDate === "") {
      return -1;
    }
    else if (b.ExpireDate == undefined || b.ExpireDate == null || b.ExpireDate === "") {
      return 1;
    }
    else
      return a.ExpireDate.getTime() - b.ExpireDate.getTime()
  }


  compareExpireDateDesc(a, b) {
    if (a.ExpireDate == undefined || a.ExpireDate == null || a.ExpireDate === "") {
      return 1;
    }
    else if (b.ExpireDate == undefined || b.ExpireDate == null || b.ExpireDate === "") {
      return -1;
    }
    else
      return b.ExpireDate.getTime() - a.ExpireDate.getTime()
  }

  compareIssueDateAsc(a, b) {
    // nulls sort after anything else
    if (a.IssueDate == undefined || a.IssueDate == null || a.IssueDate === "") {
      return -1;
    }
    else if (b.IssueDate == undefined || b.IssueDate == null || b.IssueDate === "") {
      return 1;
    }
    else
      return a.IssueDate.getTime() - b.IssueDate.getTime()
  }


  compareIssueDateDesc(a, b) {
    if (a.IssueDate == undefined || a.IssueDate == null || a.IssueDate === "") {
      return 1;
    }
    else if (b.IssueDate == undefined || b.IssueDate == null || b.IssueDate === "") {
      return -1;
    }
    else
      return b.IssueDate.getTime() - a.IssueDate.getTime()
  }

  checkCostValue(record) {
    if (!(/^-?(0|[1-9]\d*)?$/.test(record)) && record && record != '')
      this.costError = true;
    else
      this.costError = false;
  }

  changeConsumedUnusedNumber(record, data, type) {
    var index = this.paginatedAgreementsList.findIndex((item) => item.AgreementID == record.AgreementID);
    if (!(/^-?(0|[1-9]\d*)?$/.test(data)) && data && data != '') {
      if (type == 'Number')
        this.numError = true
      else if (type == 'UnUsed')
        this.unusedError = true
      else
        this.consumedError = true
    } else {
      if (type == 'Number') {
        this.numError = false;
        if (record.Consumed == null || record.Consumed == '') {
          this.paginatedAgreementsList[index].Consumed = 0;
          this.paginatedAgreementsList[index].UnUsed = Number(record.Number);
        }
        else if (record.Consumed != null || record.Consumed != '') {
          this.paginatedAgreementsList[index].UnUsed = Number(record.Number) - Number(record.Consumed);
        }
        else if (record.UnUsed != null || record.UnUsed != '') {
          this.paginatedAgreementsList[index].Consumed = Number(record.Number) - Number(record.UnUsed);
        }
      }
      else if (type == 'UnUsed') {
        this.unusedError = false

        this.paginatedAgreementsList[index].Number = Number(record.Consumed != null || record.Consumed != '' ? record.Consumed : 0)
          +
          Number(record.UnUsed != null || record.UnUsed != '' ? record.UnUsed : 0)
      }
      else {
        this.consumedError = false

        this.paginatedAgreementsList[index].Number = Number(record.Consumed != null || record.Consumed != '' ? record.Consumed : 0)
          +
          Number(record.UnUsed != null || record.UnUsed != '' ? record.UnUsed : 0);
      }
    }
  }
  onFilter(event, dt) {
    try {
      this.filteredAgreementList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.configList);
      this.paginatedAgreementsList = this.filteredAgreementList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredAgreementList.length;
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
      this.sharedService.getSetting(ObjectType + '-' + this.AgreementTypeID).subscribe(columnData => {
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
    this.saveColumns(ColumnTypesEnum.Agreements, event,true);
  }

  doShowHideOutOfServiceObject() {
    if (this.showHideOutOfServiceObject == null || this.showHideOutOfServiceObject == true) {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = false;
      this.getAgreementsList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getAgreementsList();
    }
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedAgreementsList.filter(x => {
      if (x.checked) {
        ids.push(x.AgreementID);
        x.inout = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Agreement', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getAgreementsList();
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

    if (agreementsColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = agreementsColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        agreementsColumns[companyFieldIndex].selected = false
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

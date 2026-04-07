import {
  Component,
  HostBinding,
  OnInit,
  ViewEncapsulation,
  ViewChild,
  ChangeDetectorRef,
  AfterViewChecked,
  ElementRef,
  OnDestroy,
  Injector,
  AfterViewInit,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { KbListService } from './kbList.service';
import { AddEditKbListModal } from './add-edit-kbList/add-edit-kbList.component';
import { DetailsKbListModal } from './details-kbList/details-kbList.component';
import { Observable, of, Subject, Subscription, timer } from 'rxjs';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { DateFormatService } from '../../services/date-format.service';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../../app.config';
import { KbDatagridItem } from '../../shared/models/kb-datagrid-item.model';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { Title } from '@angular/platform-browser';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { isTypeSearch } from '../utils/type-search';
import { Helpers } from '../../core/helpers/customHelpers';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import { ColumnTypesEnum, kbsColumns } from '../utils/datagrid-columns';
import Swal from 'sweetalert2';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';
declare let moment: any;
@Component({
  selector: 'app-kbList',
  styleUrls: ['../portal.style.scss'],
  templateUrl: './kbList.template.html',
  encapsulation: ViewEncapsulation.None
})
export class KbListComponent extends PortalListingBase implements OnInit, AfterViewChecked, OnDestroy, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  moment = moment;
  @HostBinding('class') classes = 'login-page app';
  @ViewChild('addEditKbListModal', { static: true }) addEditKbListModal: AddEditKbListModal;
  @ViewChild('detailsKbListModal') detailsKbListModal: DetailsKbListModal;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('crawlSeach') crawlSeach: ElementRef;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild(PrinterComponent) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  actionsByElement = new Map<HTMLElement, Subscription>();
  private paramsSub: Subscription;
  KbTypeID = 0;
  user = new User();
  filteredKbList: any;
  paginatedKbList: any;
  kbResponse: any;
  kbList: any;
  KBCategoryResponse: any;
  KBCategoryList: any;
  optionHTML = 'Manage';
  rows: Array<any> = [];
  columns: Array<any> = kbsColumns;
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
    className: ['kb-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any = [];
  ClientID: number = 0;
  queryprms: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  kbId: any;
  statusKbId: number;
  current_user: any;
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  id: any;
  classId: any;
  urlSegments: any = [];
  getAllParam: string = null;
  kbCategoryName: string;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;

  hideDescription: boolean = false;
  searchKey: string = '';
  isSubType: boolean = false;
  isSubCatType: boolean = false;

  public publicURL: string;

  language: string = "en";
  baseUrl: any;
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  datagridQueryParams: any;
  itemsPerPageSelection: any;
  lastItemsPerPage: any;
  companyHidden: boolean = false;

  kbTypes: any[] = [];
  kbTypeId: number = 0;
  kbSubTypes: any[] = [];
  isAnyRecordSave: boolean = false;
  sortData: any;
  kbs: any[] = [];
  isKBCategoryShow: boolean = true;
  configData: any;
  isKbReport: boolean = true;
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected kbListService: KbListService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private _dateFormatService: DateFormatService,
    private _appConfig: AppConfig,
    private titleService: Title,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    private sidebarService: SidebarService,
    public injector: Injector) {
    super(injector);
    this.ClientID = 0;
    this.baseUrl = this._appConfig.config.rootURL

    this.getDateTimeFormat();
    this.queryprms = '';
    this.objectType = ColumnTypesEnum.KbList;
    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    this.configData = _appConfig.getConfig();

    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.KbTypeID = params['id'] ? params['id'] : 0;

      this.classId = params['classId'] ? params['classId'] : 0;

      // if (this.cookieService.check('SelectedKbListColumns')) {
      //   this.columns = JSON.parse(this.cookieService.get('SelectedKbListColumns'));
      // }

      //const clientId = GlobalConstants.clientId;

      //if (clientId) {
      //  this.ClientID = +clientId;
      //}
      //if (params['id'] === 'AllGlobal') {
      //  this.ClientID = 0;
      //  this.KbTypeID = 0;
      //}


      this.ClientID = 0;

      localStorage.setItem(KEYS.KB_CATEGORY_TYPE_ID, `${this.KbTypeID}`);
      if (this.KbTypeID && this.router.url.search('class') == -1)
        this.columns = this.columns.filter(x => x.field != 'KBCategoryName');

      if (params['id'] === 'AllGlobal') {
        this.ClientID = 0;
        this.KbTypeID = 0;
      }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.canShowHideOutServiceObjects(this.current_user);
      this.paramsSub = this.route.queryParams
        // tslint:disable-next-line: no-shadowed-variable
        .subscribe(params => {
          this.queryprms = '';
          if (params.Search) {
            this.searchKey = params.Search;
            //this.config.filtering.filterString = params.Search
          }

          this.ClientID = 0;

          if (params.All) {
            this.getAllParam = `&All=${params.All}`;
          } else {
            this.getAllParam = null;
          }
          const clientId = GlobalConstants.clientId;

          if (params.ClientID) {
            this.ClientID = +params.ClientID;
          }
          else if (clientId) {
              this.ClientID = +clientId;
            }

          this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

          if (!this.forceReloadGrid)
            this.forceReloadGrid = true;

          this.urlSegments = this.router.url.split('/');

          if (this.urlSegments.length > 3)
            this.id = this.urlSegments[3].split('?')[0];
          else
            this.id = null;

          this.queryprms = this.getQueryParamsString(route);

          if (params.ClassID && this.queryprms.indexOf("all") < 0) {
            this.queryprms += "&all=2";
            this.classId = params.ClassID;
          }

          if (this.KbTypeID && this.queryprms.indexOf("all") < 0)
            this.queryprms += "&all=2";


          if (params["O"] && params["O"] == "1") {
            this.showHideOutOfServiceObject = true;
          }

          this.datagridQueryParams = this.getDatagridQueryParams(this.router);

          this.getConfigList();

          if (this.id == null || this.id === 'AllGlobal')
            this.getKBCategoryList();
          this.orderChange = false;
          if (this.ClientID != 0)
            this.sharedService.setTitle('KB List');
          else {
            this.titleService.setTitle("KB List");
          }
        });
    });



    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }

    

    this.sortData = this.restoreSortColumn(ColumnTypesEnum.KbList);
    this.prepareColumns();

    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.columnTypes = ColumnTypesEnum.KbList
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
   // this.crawlSeach.nativeElement.focus();
  }

  getUnique(arr, comp) {
    const unique = arr
      .map(e => e[comp]).map((e, i, final) => final.indexOf(e) === i && i)
      .filter((e) => arr[e]).map(e => arr[e]);

    return unique;
  }

  ngOnInit(): void {

    if (!this.getAllParam) {
      this.columns.forEach((col) => {
        if (col.field === "modifieddate")
          col.selected = true;
      });
    }

    this.selectedColumns = this.columns.filter(col => col.selected === true);
    this.reorderColumns(this.selectedColumns);

    setTimeout(() => {
      var serviceArea = localStorage.getItem("serviceArea");
      if (((serviceArea && serviceArea.toLowerCase() == "kb")
        || this.configData.rootURL.toLowerCase().includes("kb.siportal.com"))) {
        this.crawlSeach.nativeElement.focus();
      }
    }, 500);

  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'KB') {
      this.getConfigList();
      this.getKBCategoryList();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }

    this.cdref.detectChanges();
    //this.crawlSeach.nativeElement.focus();
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
    this._executedReportService.setReport(null);
  }

  iconHTML = (icon = 'fi flaticon-notebook') => '<i class=\'fa ' + icon + '\'></i> ';

  getConfigList(val?) {
    this.loader.show();
    
    this.isKbReport = true;
    this._executedReportService.getReportIfExist().pipe(
      takeUntil(this._ngUnsubscribe),
      concatMap((executedReport) => {
        if (!(this.router.url.includes('reportName'))) {
          executedReport = null;

          this.reportName = '';
          this.selectedColumns = kbsColumns.filter(c => c.selected === true);;
        }
        if (executedReport) {
          const { result, response } = executedReport;
          // Set selected columns according to the response
          try {
            if (response && response.ResultColumns && response.ResultColumns.length > 0) {
              this.isKbReport = false;
              const resultColumns = JSON.parse(response.ResultColumns);
              if (resultColumns && resultColumns.length > 0) {
                this.selectedColumns = resultColumns;
              }
              else {
                // Add default columns if empty array is provided
                this.selectedColumns = kbsColumns.filter(c => c.selected === true);
              }
              this.columns = this.selectedColumns;
            }
          }
          catch (err) {
            console.warn('Invalid structure received for selected columns: ' + err);
            console.warn('Providing default columns for report.');
            // Add default columns if empty array is provided
            this.selectedColumns = kbsColumns.filter(c => c.selected === true);
          }

          return of(result);
        } else {
          const params = this.route.snapshot.queryParams;
          if (isTypeSearch(params)) {
            const { Type, TypeIDs } = params;
            return this.sharedService.getFilteredList(Type, 'TypeIDs', TypeIDs);
          }
          else {
            return this.sharedService.getkbList(this.id, this.ClientID, this.classId ? this.classId : this.KbTypeID, null, this.queryprms, val, this.classId != 0 ? true : false, this.showHideOutOfServiceObject);
          }
        }
      })
    ).subscribe(response => {
      //  if (this.crawlSeach && !this.sharedService.isMobile()) {
      //}

      if (response.length <= 0 && (this.current_user.DisabledFeatures && this.current_user.DisabledFeatures.includes('KBs'))) {
        this.toastr.error(this.translate.instant('langAccessDenied'), '', { enableHtml: true, timeOut: 5000, });
        this.loader.hide();
        return;
      }

      this.kbResponse = response;
      this.publicURL = (this.current_user && this.current_user.PublicURLKBs) ? this.current_user.PublicURLKBs : null;
      this.kbCategoryName = '';
      if (this.KbTypeID) {
        this.kbCategoryName = this.kbResponse.KBCategoryName;
      }

      this.kbList = response.dataGrid;
      this.kbList.map((col) => {
        col.inout = col.inout == null ? true : col.inout;
        col.FileName = col.Filename;
        col.kbSubTypes = [];
        col.isEdit = false;
        col.oldData = JSON.parse(JSON.stringify(col));
        col.fieldChange = false;
        if (Helpers.isO365File(col.FileName)) {
          col.o365editorCoreLink = "/api/o365editor/?rID=GetCoreLink&Version=4&FileType=KBFile&FileID=" + col.kbid
        }

      });

      this.isSubCatType = false;
      this.isSubType = false;

      if (this.kbList.every(k => k.clientname === null)) {
        this.companyHidden = true;
      }

      if (this.getAllParam)
        this.kbList = this.sortDefault(this.selectedColumns, this.kbList);

      const kbWithClient = this.kbList.filter((record) => record.clientid);
      const kbWithoutClient = this.kbList.filter((record) => !record.clientid);
      this.kbList = [...kbWithClient, ...kbWithoutClient];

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

      this.filteredKbList = this.kbList.slice(0, 10);


      this.kbList.forEach((obj) => {
        if (this.kbs && this.kbs.length >= 0) {
          var isTypeExit = this.kbs.find((item) => item.label == obj.KBCategoryName)
          if (!isTypeExit)
            this.kbs.push({ label: obj.KBCategoryName, value: obj.KBCategoryName })

        } else {
          this.kbs.push({ label: obj.KBCategoryName, value: obj.KBCategoryName })
        }

      });

      this.length = this.kbList.length;
      this.loader.hide();
      this.paginatedKbList = this.kbList.slice(0, this.itemsPerPage);
      this.filteredKbList = this.kbList;
      this.length = parseInt(this.kbList.length);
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
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGettingKbsError'));
      throw error;
    });
  }

  private getPublicURL(displayPublic: boolean) {
    if (!displayPublic) {
      return;
    }

    this.sharedService.getPublicURL('KB').subscribe(response => {
      if (response.Success === false) {
        this.toastr.error(response.Message);
      } else if (response.Success === true) {
        this.publicURL = response.URL;
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingPublicKbsError'));
      throw error;
    });
  }

  getKBCategoryList() {
    this.loader.show();
    let obs: Observable<any> = null;

    if (this.datagridQueryParams && this.datagridQueryParams.TypeIDs && this.datagridQueryParams.Type) {
      const { Type, TypeIDs } = this.datagridQueryParams;
      obs = this.sharedService.getFilteredList(Type, 'TypeIDs', TypeIDs);
    }
    else {
      obs = this.kbListService.getKBCategoryList(this.ClientID, this.classId)
    }

    obs.pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response) {
        if (response.Error && response.Error.search('logged') !== -1)
          this.router.navigate(['/app/error']);
        else {
          this.KBCategoryResponse = response;
          this.KBCategoryList = response.dataGrid;
        }
      }
      this.cdref.detectChanges();
    }, error => {
      this.toastr.error(this.translate.instant('langGettingKbsCatrgoryError'));
      throw error;
    });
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

    if (this.filteredKbList)
      this.paginatedKbList = this.filteredKbList.slice(event.first, end);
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

        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.KbList, this.sortData);
        if (this.dataTable.sortField == "modifieddate") {
          this.filteredKbList = Object.assign([], this.filteredKbList.sort(this.compareModifiedDateAsc));
        } else {
          this.filteredKbList = Object.assign([], this.filteredKbList.sort(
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
                const sortKb1 = v1['kbname'] ? v1['kbname'].toString().toLowerCase() : '';
                const sortKb2 = v2['kbname'] ? v2['kbname'].toString().toLowerCase() : '';
                if (sortKb1 < sortKb2) {
                  return -1;
                } else if (sortKb1 > sortKb2) {
                  return 1;
                } else
                  return 0;
              })
          ))
        }
      } else if (this.dataTable.sortOrder === -1) {
          this.sortData['sortType'] = 'DESC';
          this.sortData['field'] = sortField;

        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.KbList, this.sortData);
        if (this.dataTable.sortField == "modifieddate") {
          this.filteredKbList = Object.assign([], this.filteredKbList.sort(this.compareModifiedDateDesc));
        } else {
          this.filteredKbList = Object.assign([], this.filteredKbList.sort(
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
                const sortKb1 = v1['kbname'] ? v1['kbname'].toString().toLowerCase() : '';
                const sortKb2 = v2['kbname'] ? v2['kbname'].toString().toLowerCase() : '';
                if (sortKb1 < sortKb2) {
                  return -1;
                } else if (sortKb1 > sortKb2) {
                  return 1;
                } else
                  return 0;
              })
          ))
        }
      }
    }

    this.paginatedKbList = this.filteredKbList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredKbList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredKbList = this.utilities.searchCombined(config, this.kbList);
      this.paginatedKbList = this.filteredKbList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredKbList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }


  public onChangeTableL(config: any, page: any = { page: this.page, itemsPerPage: this.itemsPerPage }): any {
    if (config.filtering) {
      Object.assign(this.config.filtering, config.filtering);
    }

    if (config.sorting) {
      Object.assign(this.config.sorting, config.sorting);
    }
  }


  public getSizeText(size: number): string {
    if (size == null) {
      return '';

    }
    if (size / 1024 >= 1024) {
      if (parseInt((size / 1024 / 1024).toString()) == parseFloat((size / 1024 / 1024).toString())) {
        return '(' + parseInt((size / 1024 / 1024).toString()) + ' MB)';
      }
      return '(' + parseFloat((size / 1024 / 1024).toString()).toFixed(2) + ' MB)';
    } else {
      return '(' + (size / 1024).toFixed(0) + ' KB)';
    }

  }
  download(record, event) {
    this.stopPropagation(event);
    if (record.kbid) {
      window.open(`${this.baseUrl}/portal3/ajax-updates?rID=DownloadKB&KBID=${record.kbid}&ClientID=${record.clientid ? record.clientid : ''}`, '_blank');
    }
  }

  onPageLengthChange(event) {
    var value = event.currentTarget.value;
    var self = this;

    var timerInterval = null;

    var doProcess = function () {
      self.loader.show();
      setTimeout(async function () {
        await self.saveDefaultItemsPerPage(value, ObjectType.KB);

        if (value == "All")
          self.itemsPerPage = self.kbList.length;
        else
          self.itemsPerPage = value;
        self.paginatedKbList = self.filteredKbList.slice(0, self.itemsPerPage);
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
  //  } else {
  //    if (data.kbid) {
  //      this.router.navigate([`/app/${this.classId ? 'kbclass' : 'kbs'}/${this.ClientID}/${data.kbid}`]);
  //    }
  //  }
  //}

  onCellClick(record) {
    const result = {
      kbID: record.kbid,
      clientID: record.clientid,
      page: 'list'
    };
    this.addEditKbListModal.show(result, this.paginationObj);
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
   // this.saveColumns(ColumnTypesEnum.KbList, columns);
    this.orderChange = true;
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('KbList.csv');
  }

  type(record) {
    var url = `app/${this.classId ? 'kbclass' : 'kbs'}/${record.KBCategoryID}`;
    if (GlobalConstants.clientId)
      this.router.navigate([url], { queryParams: { ClientID: GlobalConstants.clientId, All: '1' } });
    else
      this.router.navigate([url], { queryParams: { All: '1' } });
  }

  subType(record, val?, event?) {
    this.forceReloadGrid = true;
    event.preventDefault();
    event.stopPropagation();

    if (!val && this.isSubType) {
      this.isSubCatType = false;
      this.detail(event,record);
      return;
    }

    if (val && this.isSubCatType) {
      this.isSubType = false;
      this.detail(event,record);
      return;
    }


    if (this.dataTable) {
      if (!this.dataTable.sortField || this.forceReloadGrid) {
        this.loader.show();
        this.sharedService.getkbList(true, this.ClientID, val ? '' : record.KBCategoryID, val ? record.kbsubcategoryid : '', this.queryprms)
          .subscribe(response => {
            if (response) {
              this.forceReloadGrid = false;
              this.columns = this.columns.filter(x => x.field != 'KBCategoryName');
              this.kbResponse = response;
              this.kbList = response.dataGrid;

              this.kbList.map((col) => {
                col.inout = col.inout == null ? true : col.inout;
                col.FileName = col.Filename;
                col.kbSubTypes = [];
                col.isEdit = false;
                col.oldData = JSON.parse(JSON.stringify(col));
                col.fieldChange = false;
                if (Helpers.isO365File(col.FileName)) {
                  col.o365editorCoreLink = "/api/o365editor/?rID=GetCoreLink&Version=4&FileType=KBFile&FileID=" + col.kbid
                }

              });

              this.filteredKbList = this.kbList.slice(0, 10);
              this.length = this.kbList.length;
              this.loader.hide();
              this.paginatedKbList = this.kbList.slice(0, this.itemsPerPage);
              this.filteredKbList = this.kbList;
              this.length = parseInt(this.kbList.length);
              this.numPages = (this.length % this.itemsPerPage) == 0
                ? (this.length / this.itemsPerPage)
                : (Math.floor((this.length / this.itemsPerPage)) + 1);
              if (val) {
                this.isSubCatType = true;
              } else {
                this.isSubType = true;
              }
              this.cdref.detectChanges();
            }
           
            this.loader.hide();
          }, error => {
            this.forceReloadGrid = false;
            console.log('error: ', error);
            this.loader.hide();
          });
      }
    }
  }

  detail(event, record?) {
    if (record.isEdit == false) {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (record.clientid) {
          if (record.clientname) {
            this.currentCompanyService.setCurrentCompany(record.clientid, record.clientname);
            this.router.navigate(
              ['app/' + `${this.classId ? 'kbclass' : 'kbs'}` + '/' + (record.clientid ? record.clientid : 0) + '/' + record.kbid]);
          } else {
            this.currentCompanyService.setCurrentCompany(record.clientid).subscribe(() => {
              this.router.navigate(
                ['app/' + `${this.classId ? 'kbclass' : 'kbs'}` + '/' + (record.clientid ? record.clientid : 0) + '/' + record.kbid]);
            });
          }
        } else {
          if (record.kbid) {
            this.router.navigate(
              ['app/' + `${this.classId ? 'kbclass' : 'kbs'}` + '/' + (record.clientid ? record.clientid : 0) + '/' + record.kbid]);
          }
        }
      }
    }
  }

  deleteAccount(record) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete kb?';
    this.confirmationMessageHeader = 'Delete Kb';
    this.confirmationId = record.kbid;
    this.confirmationType = 'KB';
    this.kbId = record.kbid;
    this.ClientID = record.clientid;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'KB': this.confirmDeleteAccount(val);
        break;
    }
  }

  confirmDeleteAccount(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.kbId, this.ClientID, 'KB').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langKbsDeleteSuccess'));
            this.kbList = this.kbList.filter(x => x.kbid != this.kbId);
            this.paginatedKbList = this.kbList.slice(0, this.itemsPerPage);
            this.filteredKbList = this.kbList;
            this.length = parseInt(this.kbList.length);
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
              this.toastr.error(this.translate.instant('langkbsDeleteError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langkbsDeleteError'));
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

  toggleUser(record, e) {
    const val = {
      inOut: record.inout,
      id: record.kbid,
      clientID: record.clientid
    };

    this.statusKbId = record.kbid;
    var index = this.paginatedKbList.findIndex((obj) => obj.kbid == record.kbid);
    this.paginatedKbList[index].oldData.inout = record.inout;
    this.confirmStatusModal.show(val, 'KB');
  }

  addKb() {
    if (this.ClientID) {
      this.router.navigate(['/app/add-kb'], { queryParams: { ClientID: this.ClientID } });
    }
    else {
      const clientID = GlobalConstants.clientId;

      if (clientID != "" && clientID != "0" && clientID != null) {
        this.router.navigate(['/app/add-kb'], { queryParams: { ClientID: clientID } });
      }
      else {
        this.router.navigate(['/app/add-kb']);
      }
    }
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.filteredKbList.filter(x => {
      if (x.checked) {
        ids.push(x.kbid);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('KB', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langkbsDeleteError'));
            } else {
              this.isMassDelete = false;
              this.getConfigList();
              this.toastr.success(this.translate.instant('langKbsDeleteSuccess'));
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
    this.paginatedKbList.filter(x => {
      if (x.checked) {
        ids.push(x.kbid);
        x.inout = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('KB', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getConfigList();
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
    this.paginatedKbList.filter(x => {
      if (x.checked) {
        ids.push(x.kbid);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'KB', true);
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
        this.paginatedKbList.filter(x => {
          if (x.kbid == val.id)
            x.inout = val.inOut;
        });
      } else {
        this.paginatedKbList.filter(x => {
          if (x.kbid == this.statusKbId)
            x.inout = !x.inout;
        });
      }
    }
  }

  listAll() {
    this.getConfigList(`&All=1`);
  }

  hideCompany() {
    this.getConfigList(`&Hide=1`);
    this.companyHidden = true;
  }

  showCompany() {
    this.getConfigList(`&Hide=0`);
    this.companyHidden = false;
  }

  search() {
    if (this.searchKey)
      this.isKBCategoryShow = false;
    else
      this.isKBCategoryShow = true;

    this.queryprms = `${'&KWSearch='}${this.searchKey}`;

    if (this.searchKey) {
      this.router.navigate([], {
        queryParams: { Search: this.searchKey },
        queryParamsHandling: 'merge'
      });
    }
    else {
      const queryParams = { ...this.route.snapshot.queryParams }; 

      delete queryParams['Search']; 

      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: queryParams 
      });
    }

    this.getConfigList();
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

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.KbList, this.columns);
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  moveSelected() {
    const ids = [];
    this.kbList.filter(x => {
      if (x.checked) {
        ids.push(x.kbid);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("KB", ids);
    else
      this.toastr.error(this.translate.instant('langSelectKBsToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getConfigList();
  }

  public copyLink(url: string): void {
    if (!this.utilities.copyToClipboard(url)) {
      this.toastr.error(this.translate.instant('langLinkCopingError'));
    } else {
      this.toastr.success(this.translate.instant('langLinkCopied'));
    }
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
    const selectedKbs: KbDatagridItem[] = this.filteredKbList.filter(d => d.checked);
    const kbsForPrinting = selectedKbs.map(k => ({ KbID: k.kbid, ClientID: k.clientid }));

    this.kbListService.printPdf(kbsForPrinting, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingKBSError'));
      throw error;
    });
  }

  downloadFile(kb) {
    let url = `/portal3/ajax-updates/?rID=DownloadKB`;
    if (kb.kbid) {
      url += `&KBID=${kb.kbid}`;
    }
    if (kb.clientid) {
      url += `&clientid=${kb.clientid}`;
    }
    window.open(url, '_blank');
  }

  public navigateToO365Event(link: string) {
    this.loader.show();
    this.sharedService.getO365Link(link).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Success === true && response.link) {
        window.open(response.link, '_blank');
      } else {
        if (response.hasOwnProperty("Message"))
          this.toastr.error(response.Message);
        else
          this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      throw error;
    });
  }

  copyToClipboard(event: MouseEvent) {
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
   // this.saveColumns(ColumnTypesEnum.KbList, this.selectedColumns);
    this.orderChange = true;
    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getConfigList();
    this.getKBCategoryList();
  }

  doEdit(record) {
    record.isEdit = true;

    if (this.isDoAllEdit == false) {
      if (this.kbTypes.length <= 0)
        this.getTypes();

    }
    this.getSubCategory({ value: record.KBCategoryID, record: record });

  }

  doEditCancel(record) {
    var index = this.paginatedKbList.findIndex((obj) => obj.kbid == record.kbid);

    this.paginatedKbList[index] = JSON.parse(JSON.stringify(record.oldData));

    this.paginatedKbList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedKbList[index].isEdit = false;
    this.filteredKbList[index].isEdit = false;
  }


  getTypes() {
    this.kbTypes = [];
    this.sharedService.getTypes('KB')
      .subscribe(response => {
        if (response) {
          this.kbTypes = response.map(x => ({ label: x.KBCategoryName, value: +x.KBCategoryID }));
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
      });
  }

  getSubCategory(data) {
    this.kbSubTypes = [];
    const query = `&KBCategoryId=${data.value}`;
    this.sharedService.getTypes('KB', query)
      .subscribe(response => {
        data.record.kbSubTypes = [{ label: 'Select Sub category', value: '' }];
        if (response) {
          response.filter(x => {
            data.record.kbSubTypes.push({ label: x.KBSubCategoryName, value: +x.KBSubCategoryID });
          });
          //if (!data.record.kbsubcategoryid) {
          //  data.record.kbsubcategoryid = data.record.kbSubTypes[0].value
          //  data.record.oldData.kbsubcategoryid = data.record.kbSubTypes[0].value
          //}
        }
        this.loader.hide();
      }, error => {
        console.log('Erorr: ', error);
      });
  }


  onChangeType($event, record) {
    var KBObj = this.kbTypes.find((obj) => obj.value == $event.value);
    if (KBObj.value != '' && KBObj.value != '0') {
      record.KBCategoryName = KBObj.label;
      this.getSubCategory({ value: $event.value, record: record });
      record.kbsubcategoryid = null;
      record.KBSubcategoryName = null;
    }
    else
      record.KBCategoryName = '';


  }
  onChangeSubType($event, record) {
    var KBSubTypeObj = record.kbSubTypes.find((obj) => obj.value == $event.value);
    if (KBSubTypeObj.value != '' && KBSubTypeObj.value != '0')
      record.KBSubcategoryName = KBSubTypeObj.label;
    else
      record.KBSubcategoryName = '';

  }
  async saveField(record, bulkEdit = false) {
    const body: any = new URLSearchParams();
    body.set("ItemType", "KB");
    body.set("ItemID", record.kbid);
    body.set("Method", "Edit");
    for (const [key, value] of Object.entries(record)) {
      if (value != record.oldData[key]) {
        // Data change.
        if (key == 'kbname' && !record.kbname) {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langPleaseenterKBname'));
          return;
        }
        if (key == 'KBCategoryID' || key == 'kbsubcategoryid') {
          if (record[key] == 0 || record[key] == '0' || record[key] == null || record[key] == '')
            body.set(this.getInlineEditField(key, "KB").toString(), "!<ac>!");
          else
            body.set(this.getInlineEditField(key, "KB").toString(), this.getEditValue(record[key]));
          record.fieldChange = true;
        }
        else {
          if (this.getInlineEditField(key, "KB") != '') {
            body.set(this.getInlineEditField(key, "KB").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
        }
      }
    }
    var index = this.paginatedKbList.findIndex((item) => item.kbid == record.kbid);

    if (record.fieldChange) {
      if (bulkEdit == false) {
        this.loader.show();
      }
      const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();
      if (response) {
        // this.paginatedKbList[index].isEdit = false;
        if (response.Save && response.Save === true) {
          this.paginatedKbList[index] = JSON.parse(JSON.stringify(record));
          //this.paginatedKbList[index].KBCategoryID = record.KBCategoryID == 0 || record.KBCategoryID == '0' ? '' : record.KBCategoryID;
          //this.paginatedKbList[index].kbsubcategoryid = record.kbsubcategoryid == 0 || record.kbsubcategoryid == '0' ? '' : record.kbsubcategoryid;
          this.paginatedKbList[index].oldData = JSON.parse(JSON.stringify(record));

          this.isAnyRecordSave = true;
          if (bulkEdit == false)
            this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));

          this.paginatedKbList[index].isEdit = false;
          this.filteredKbList[index].isEdit = false;
          this.paginatedKbList[index].checked = record.checked;
        }
        else {
          this.paginatedKbList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedKbList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedKbList[index] = JSON.parse(JSON.stringify(record.oldData));
        this.paginatedKbList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
      this.paginatedKbList[index].fieldChange = false;
    }
    else {
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.paginatedKbList[index].isEdit = false;
      this.filteredKbList[index].isEdit = false;
      if (bulkEdit == false)
        this.toastr.error(this.translate.instant('langNothingToUpdate'));
    }
    if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedKbList.length - 1)) {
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

          if (this.kbTypes.length <= 0)
            this.getTypes();

          this.isDoAllEdit = true;
          this.paginatedKbList.forEach(async (record) => {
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
      if (this.kbTypes.length <= 0)
        this.getTypes();

      this.isDoAllEdit = true;
      this.paginatedKbList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedKbList.forEach((obj) => {
      if (!obj.kbname)
        this.isValidate = false;
    });
    if (this.isValidate) {
      this.editObjectCount = 0;
      this.loader.show();
      this.doSaveAllField();
    } else {
      this.toastr.error(this.translate.instant('langPleaseenterKBname'));
      return;
    }
  }

  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedKbList.length) {
      var record = this.paginatedKbList[this.editObjectCount];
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
    this.paginatedKbList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  checkValue(record) {
    var index = this.kbList.findIndex((item) => item.kbid == record.kbid);
    this.kbList[index].checked = record.checked;
  }

  compareModifiedDateAsc(a, b) {
    // nulls sort after anything else
    if (a.modifieddate == undefined || a.modifieddate == null || a.modifieddate === "") {
      return -1;
    }
    else if (b.modifieddate == undefined || b.modifieddate == null || b.modifieddate === "") {
      return 1;
    }
    else
      return a.modifieddate.getTime() - b.modifieddate.getTime()
  }


  compareModifiedDateDesc(a, b) {
    if (a.modifieddate == undefined || a.modifieddate == null || a.modifieddate === "") {
      return 1;
    }
    else if (b.modifieddate == undefined || b.modifieddate == null || b.modifieddate === "") {
      return -1;
    }
    else
      return b.modifieddate.getTime() - a.modifieddate.getTime()
  }
  onFilter(event, dt) {
    try {
      this.filteredKbList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.kbList);
      this.paginatedKbList = this.filteredKbList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredKbList.length;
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
      this.selectedColumnForAll = columnDataForAll;
      this.sharedService.getSetting(ObjectType + '-' + this.id).subscribe(columnData => {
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
    this.saveColumns(ColumnTypesEnum.KbList, event, true);
  }

  doShowHideOutOfServiceObject() {
    if (this.showHideOutOfServiceObject == null || this.showHideOutOfServiceObject == true) {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = false;
      this.getConfigList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getConfigList();
    }
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedKbList.filter(x => {
      if (x.checked) {
        ids.push(x.kbid);
        x.inout = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('KB', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getConfigList();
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

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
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

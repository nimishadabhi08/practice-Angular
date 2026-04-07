import { Component, HostBinding, OnInit, ViewEncapsulation, ViewChild, ChangeDetectorRef, AfterViewChecked, OnDestroy, ElementRef, Injector, AfterViewInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { DocumentService } from './document.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { of, Subject, Subscription } from 'rxjs';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { AddEditDocumentModal } from './edit-document/add-edit-document.component';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { AccessListModalComponent } from '../../shared/access-list/access-list.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { DateFormatService } from '../../services/date-format.service';
import { TranslateService } from '@ngx-translate/core';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { AppConfig } from '../../app.config';
import { DocumentDatagridItem } from '../../shared/models/document-datagrid-item.model';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { ColumnTypesEnum, documentsColumns } from '../utils/datagrid-columns';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';

declare let moment: any;
import { isEmpty } from 'lodash';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';

@Component({
  selector: 'app-document',
  templateUrl: './document.template.html',
  styleUrls: ['../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class DocumentComponent extends PortalListingBase implements OnInit, AfterViewChecked, OnDestroy, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  moment = moment;
  @HostBinding('class') classes = 'login-page app';
  @ViewChild('addEditDocumentModal', { static: true }) addEditDocumentModal: AddEditDocumentModal;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: MoveObjectsComponent;
  @ViewChild(PrinterComponent) printer: PrinterComponent;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('reportOptionModal', { static: true }) reportOptionModal: ReportOptionModal;
  private paramsSub: Subscription;
  DocumentTypeID = 0;
  filteredDocumentList: any;
  paginatedDocumentList: any;
  user = new User();
  deviceResponse: any;
  deviceList: any;
  recordSend: any;
  optionHTML = '<a href=\'#\' class=\'btn btn-primary btn-fab btn-sm\'> <i class=\'fas fa-edit\'></i></a> \
  <a href=\'#\' class=\'btn btn-danger btn-fab btn-sm\'> <i class=\'fas fa-trash-alt\'></i></a>';
  rows: Array<any> = [];
  columns: Array<any> = documentsColumns;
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
    className: ['document-table', 'table-striped', 'table-bordered']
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
  DocumentID: any;
  current_user: any;
  statusDocumentId: number;
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  deletedDocumentListing: any[] = [];
  isShowDeleteDocuments: boolean = false;
  isAllDelete: boolean = false;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;
  language: string = "en"
  hideDescription: boolean = false;
  public publicURL: string;
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  isShowDeleted: boolean = false;
  datagridQueryParams: any;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;

  documentType: any[] = [];
  isAnyRecordSave: boolean = false;
  sortData: any;
  documentTypes: any[] = [];
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected documentService: DocumentService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private _dateFormatService: DateFormatService,
    public appConfig: AppConfig,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    private sidebarService: SidebarService,
    public injector: Injector,
  ) {
    super(injector);
    this.sharedService.setTitle('Document List')
    this.getDateTimeFormat();
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.canShowHideOutServiceObjects(this.current_user);

    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    this.objectType = ColumnTypesEnum.Documents;
    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.DocumentTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.DOCUMENT_TYPE_ID, `${this.DocumentTypeID}`)
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }
      this.paramsSub = this.route.queryParams
        // tslint:disable-next-line: no-shadowed-variable
        .subscribe(params => {
          this.queryprms = ""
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

          if (params.Expire) {
            this.queryprms = `${'&Expire='}${params['Expire']}`;
          }
          if (params.FollowUp && !(this.queryprms.includes('FollowUp'))) {
            this.queryprms = `${'&FollowUp='}${params['FollowUp']}`;
          }
          if (params.Scoreboard) {
            this.queryprms += `&Scoreboard=${params['Scoreboard']}`;
          }
          if (params.Date) {
            this.queryprms += `&date=${params['Date']}`;
          }
          if (params.UserID && !(this.queryprms.includes('userid'))) {
            this.queryprms += `&userid=${params['UserID']}`;
          }
          if (params.Query) {
            this.queryprms += `&Query=${params['Query']}`;
          }

          this.datagridQueryParams = this.getDatagridQueryParams(this.router);

          this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

          if (!this.forceReloadGrid)
            this.forceReloadGrid = true;

          this.getDocumentList();
          this.orderChange = false;
        });
    });

    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }
    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Documents);
    this.prepareColumns();

    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.columnTypes = ColumnTypesEnum.Documents;
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  iconHTML = (icon = 'fa fa-file') => '<i class=\'fa ' + icon + '\'></i> ';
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

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'Document') {
      this.getDocumentList();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }

    this.cdref.detectChanges();
  }

  getDocumentList() {
    this.hideCompayColumnIfClientID();
    this.isAllDelete = false;
    this.isShowDeleteDocuments = false;
    if (this.dataTable && !this.advanceFilterLoad) {
      
      if ((!this.dataTable.sortField || this.forceReloadGrid) && isEmpty(this.dataTable.filters)) {
        this.loader.show();

        this._executedReportService.getReportIfExist().pipe(
          takeUntil(this._ngUnsubscribe),
          concatMap((executedReport) => {
            if (!(this.router.url.includes('reportName'))) {
              executedReport = null;
              this.reportName = '';
              this.selectedColumns = documentsColumns.filter(c => c.selected === true);;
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
                    this.selectedColumns = documentsColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;
                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = documentsColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              if (this.datagridQueryParams && this.datagridQueryParams.TypeIDs && this.datagridQueryParams.Type) {
                const { Type, TypeIDs } = this.datagridQueryParams;
                return this.sharedService.getFilteredList(Type, 'TypeIDs', TypeIDs);
              }
              else {
                return this.sharedService.getDocumentList(this.DocumentTypeID, this.ClientID, this.queryprms, this.showHideOutOfServiceObject);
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

          if (response.length <= 0 && (this.current_user.DisabledFeatures && this.current_user.DisabledFeatures.includes('Documents'))) {
            this.toastr.error(this.translate.instant('langAccessDenied'), '', { enableHtml: true, timeOut: 5000, });
            this.loader.hide();
            return;
          }

          this.forceReloadGrid = false;
          this.deviceResponse = response;
          this.publicURL = (this.current_user && this.current_user.PublicURLDocuments) ? this.current_user.PublicURLDocuments:null;
          this.deviceList = response.dataGrid;
          this.deviceList.map((col) => {
            col.InOut = col.InOut == null ? true : col.InOut;
            col.Modifieddate = col.Modifieddate ? new Date(col.Modifieddate) : undefined;
            col.isEdit = false;
            col.oldData = JSON.parse(JSON.stringify(col));
            col.fieldChange = false;
          });

          this.deviceList = this.sortDefault(this.selectedColumns, this.deviceList);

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

          this.paginatedDocumentList = this.deviceList.slice(0, this.itemsPerPage);
          this.filteredDocumentList = this.deviceList;

          this.deviceList.forEach((obj) => {
            if (this.documentTypes && this.documentTypes.length >= 0) {
              var isTypeExit = this.documentTypes.find((item) => item.label == obj.DocumentType)
              if (!isTypeExit)
                this.documentTypes.push({ label: obj.DocumentType, value: obj.DocumentType })

            } else {
              this.documentTypes.push({ label: obj.DocumentType, value: obj.DocumentType })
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

          this.cdref.detectChanges();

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

        }, error => {
          this.forceReloadGrid = false;
          this.loader.hide();
          throw error;
        });
      }
    }
  }

  private getPublicURL(displayPublic: boolean) {
    if (!displayPublic) {
      return;
    }

    this.sharedService.getPublicURL('Document').subscribe(response => {
      if (response.Success === false) {
        this.toastr.error(response.Message);
      } else if (response.Success === true) {
        this.publicURL = response.URL;
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingPublicDocError'));
      throw error;
    });
  }

  ngOnInit(): void {
    this.selectedColumns = this.columns.filter(col => col.selected === true);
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


    if (this.filteredDocumentList)
      this.paginatedDocumentList = this.filteredDocumentList.slice(event.first, end);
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

        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Documents, this.sortData);
        if (sortField == "Modifieddate") {
          this.filteredDocumentList = Object.assign([], this.filteredDocumentList.sort(this.compareModifiedDateAsc));
        } else {
          this.filteredDocumentList = Object.assign([], this.filteredDocumentList.sort(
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
                const sortItem1 = v1['DocName'] ? v1['DocName'].toString().toLowerCase() : '';
                const sortItem2 = v2['DocName'] ? v2['DocName'].toString().toLowerCase() : '';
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
       
        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Documents, this.sortData);
        if (sortField == "Modifieddate") {
          this.filteredDocumentList = Object.assign([], this.filteredDocumentList.sort(this.compareModifiedDateDesc));
        } else {
          this.filteredDocumentList = Object.assign([], this.filteredDocumentList.sort(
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
                const sortItem1 = v1['DocName'] ? v1['DocName'].toString().toLowerCase() : '';
                const sortItem2 = v2['DocName'] ? v2['DocName'].toString().toLowerCase() : '';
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
    this.paginatedDocumentList = this.filteredDocumentList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredDocumentList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredDocumentList = this.utilities.searchCombined(config, this.deviceList);
      this.paginatedDocumentList = this.filteredDocumentList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredDocumentList.length;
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Document);

        if (value == "All")
          self.itemsPerPage = self.deviceList.length;
        else
          self.itemsPerPage = value;
        self.paginatedDocumentList = self.filteredDocumentList.slice(0, self.itemsPerPage);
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

  onCellClick(record) {
    record['page'] = 'list';
    this.addEditDocumentModal.show(record,null, this.paginationObj);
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
   // this.saveColumns(ColumnTypesEnum.Documents, columns);
    this.orderChange = true;
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Document.csv');
  }

  detail(event, record) {
    if (record.isEdit == false) {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (record.clientid) {
          if (record.clientname) {
            this.currentCompanyService.setCurrentCompany(record.clientid, record.clientname);
            this.router.navigate(['app/documents/' + record.clientid + '/' + record.DocumentID]);
          } else {
            this.currentCompanyService.setCurrentCompany(record.clientid).subscribe(() => {
              this.router.navigate(['app/documents/' + record.clientid + '/' + record.DocumentID]);
            });
          }
        }
      }
    }
  }

  deleteDocument(document) {
    const current_user = JSON.parse(localStorage.getItem('current_user'));
    if (document.DocumentID == current_user['varRebrandSmallLogo'] || document.DocumentID == current_user['varRebrandFavLogo'] || document.DocumentID == current_user['Logo']) {
      this.toastr.error(this.translate.instant('langUnableToDeleteBrandingAndReporting'), null, { timeOut: 5000, positionClass: 'toast-top-left' });
      return
    }
    this.confirmationMessage = 'Are you sure you want to delete ?';
    this.confirmationMessageHeader = 'Delete Document';
    this.confirmationId = document.DocumentID;
    this.confirmationType = 'Document';
    this.DocumentID = document.DocumentID;
    this.ClientID = document.clientid;
    this.isConfirmation = true;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Document': this.confirmDeleteDocument(val);
        break;
      case 'Recover': this.recoverDocument(val);
        break;
      case 'Delete': this.deleteNonRecoveredDocument(val);
        break;
      case 'DeleteAll': this.deleteAllDocuments(val);
        break;
    }
  }

  confirmDeleteDocument(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.DocumentID, this.ClientID, 'Document').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langDocumentDeleteSuccess'));
            this.deviceList = this.deviceList.filter(x => x.DocumentID != this.DocumentID);
            this.paginatedDocumentList = this.deviceList.slice(0, this.itemsPerPage);
            this.filteredDocumentList = this.deviceList;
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
              this.toastr.error(this.translate.instant('langDocumentDeleteError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langDocumentDeleteError'));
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
      inOut: record.InOut,
      id: record.DocumentID,
      clientID: record.clientid
    };
    this.statusDocumentId = record.DocumentID;
    var index = this.paginatedDocumentList.findIndex((obj) => obj.DocumentID == record.DocumentID);
    this.paginatedDocumentList[index].oldData.InOut = record.InOut;
    this.confirmStatusModal.show(val, 'Document');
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
        this.paginatedDocumentList.filter(x => {
          if (x.DocumentID == val.id)
            x.InOut = val.inOut;
        });
      } else {
        this.paginatedDocumentList.filter(x => {
          if (x.DocumentID == this.statusDocumentId)
            x.InOut = !x.InOut;
        });
      }
    }
  }

  addDocument() {
    this.router.navigate(['/app/add-document']);
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.filteredDocumentList.filter(x => {
      if (x.checked) {
        ids.push(x.DocumentID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('Document', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langDocumentDeleteError'));
            } else {
              this.isMassDelete = false;
              this.getDocumentList();
              this.toastr.success(this.translate.instant('langDocumentDeleteSuccess'));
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
    this.paginatedDocumentList.filter(x => {
      if (x.checked) {
        ids.push(x.DocumentID);
        x.InOut = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Document', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getDocumentList();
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
    this.paginatedDocumentList.filter(x => {
      if (x.checked) {
        ids.push(x.DocumentID);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'Document', true);
  }

  getDeleteDocuments() {
    this.loader.show();
    this.isAllDelete = true;
    this.isShowDeleteDocuments = true;
    this.documentService.getDeleteDocuments(this.ClientID)
      .subscribe(response => {
        if (response) {
          this.deviceList = response;
          this.paginatedDocumentList = this.deviceList.slice(0, this.itemsPerPage);
          this.filteredDocumentList = this.deviceList;

          this.length = parseInt(this.deviceList.length);
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  recoverDocumentConfirmation(document) {
    this.confirmationMessage = 'Are you sure you want to recover document?';
    this.confirmationMessageHeader = 'Recover Document';
    this.confirmationId = document;
    this.confirmationType = 'Recover';
    this.isConfirmation = true;
  }

  deleteDocumentConfirmation(document) {
    this.confirmationMessage = 'Are you sure you want to delete document?';
    this.confirmationMessageHeader = 'Delete Document';
    this.confirmationId = document;
    this.confirmationType = 'Delete';
    this.isConfirmation = true;
  }

  deleteAllDocumentsConfirmation(val) {
    this.confirmationMessage = 'Are you sure you want to delete all?';
    this.confirmationMessageHeader = 'Delete All Documents';
    this.confirmationId = val;
    this.confirmationType = 'DeleteAll';
    this.isConfirmation = true;
  }

  recoverDocument(record) {
    if (record) {
      this.loader.show();
      this.documentService.recoverDocument(record.DocumentID)
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Success') {
              this.toastr.success(this.translate.instant('langDocumentRecoveredSuccess'));
              this.deviceList = this.deviceList.filter(x => x.DocumentID != record.DocumentID);
              this.paginatedDocumentList = this.deviceList.slice(0, this.itemsPerPage);
              this.filteredDocumentList = this.deviceList;
              this.length = parseInt(this.deviceList.length);
              this.numPages = (this.length % this.itemsPerPage) == 0
                ? (this.length / this.itemsPerPage)
                : (Math.floor((this.length / this.itemsPerPage)) + 1);
            } else {
              this.toastr.error(this.translate.instant('langDocumentRecovering'));
            }
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
      this.closeConfirmation();
    } else {
      this.closeConfirmation();
    }
  }

  deleteNonRecoveredDocument(record) {
    if (record) {
      this.loader.show();
      this.documentService.deleteNonRecoveredDocument(record.DocumentID)
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Success') {
              this.toastr.success(this.translate.instant('langDocumentDeleteSuccess'));
              this.deviceList = this.deviceList.filter(x => x.DocumentID != record.DocumentID);
              this.paginatedDocumentList = this.deviceList.slice(0, this.itemsPerPage);
              this.filteredDocumentList = this.deviceList;
              this.length = parseInt(this.deviceList.length);
              this.numPages = (this.length % this.itemsPerPage) == 0
                ? (this.length / this.itemsPerPage)
                : (Math.floor((this.length / this.itemsPerPage)) + 1);
            } else {
              this.toastr.error(this.translate.instant('langDocumentDeleteError'));
            }
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
      this.closeConfirmation();
    } else {
      this.closeConfirmation();
    }
  }

  deleteAllDocuments(val) {
    if (val) {
      this.loader.show();
      this.documentService.deleteAllDocument()
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Success') {
              this.toastr.success(this.translate.instant('langDocumentDeleteSuccess'));
              this.deviceList = [];
              this.paginatedDocumentList = this.deviceList.slice(0, this.itemsPerPage);
              this.filteredDocumentList = this.deviceList;
              this.length = parseInt(this.deviceList.length);
              this.numPages = (this.length % this.itemsPerPage) == 0
                ? (this.length / this.itemsPerPage)
                : (Math.floor((this.length / this.itemsPerPage)) + 1);
            } else {
              this.toastr.error(this.translate.instant('langDocumentDeleteError'));
            }
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
      this.closeConfirmation();
    } else {
      this.closeConfirmation();
    }
  }

  accessList() {
    const obj = {
      type: 'Document',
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
  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Documents, this.columns);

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
    this.deviceList.filter(x => {
      if (x.checked) {
        ids.push(x.DocumentID);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("Document", ids);
    else
      this.toastr.error(this.translate.instant('langSelectDocumentsToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getDocumentList();
  }

  public copyLink(url: string): void {
    if (!this.utilities.copyToClipboard(url)) {
      this.toastr.error(this.translate.instant('langLinkCopiedError'));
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
    const selectedDocuments: DocumentDatagridItem[] = this.filteredDocumentList.filter(d => d.checked);
    const documentsForPrinting = selectedDocuments.map(d => ({ DocumentID: d.DocumentID, ClientID: d.clientid }));

    this.documentService.printPdf(documentsForPrinting, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintingDocumentError'));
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
   // this.saveColumns(ColumnTypesEnum.Documents, this.selectedColumns);
    this.orderChange = true;
    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getDocumentList();
  }

  doEdit(record) {
    record.isEdit = true;
    this.oldType = record.documenttypeid;

    if (this.documentType.length <= 0)
      this.getItemTypes(record);

  }

  doEditCancel(record) {
    var index = this.paginatedDocumentList.findIndex((obj) => obj.DocumentID == record.DocumentID);

    this.paginatedDocumentList[index] = JSON.parse(JSON.stringify(record.oldData));

    this.paginatedDocumentList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedDocumentList[index].isEdit = false;
    this.filteredDocumentList[index].isEdit = false;
  }


  async getItemTypes(record) {
    this.loader.show();
    await this.sharedService.getTypes('Document')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.documentType.push({ label: x.DocumentType, value: +x.DocumentTypeID });
          });

          //if (!record.documenttypeid) {
          //  record.documenttypeid = this.documentType[0].value
          //  record.oldData.documenttypeid = this.documentType[0].value;
          //}

        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        console.log('error: ', error);
      });
  }


  changeDocumentType(documentObject, record) {
    var doucmentObj = this.documentType.find((obj) => obj.value == documentObject.value);
    if (doucmentObj.value != '' && doucmentObj.value != '0')
      record.DocumentType = doucmentObj.label;
    else
      record.DocumentType = '';
  }




  async saveField(record, bulkEdit = false) {

    const Modifieddate = record.Modifieddate;
    const body: any = new URLSearchParams();
    body.set("ItemType", "Document");
    body.set("ItemID", record.DocumentID);
    body.set("Method", "Edit");
    for (const [key, value] of Object.entries(record)) {
      if (value != record.oldData[key]) {
        // Data change.
        if (key == 'DocName' && !record.DocName) {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langPleaseenterDocName'));
          return;
        }
        if (key == 'Modifieddate') {
          var d1 = new Date(value as Date);
          var d2 = new Date(record.oldData[key]);
          var dif = d1.getTime() !== d2.getTime();

          if (dif) {
            record[key] = record[key] ? this.sharedService.convertDate(record[key]) : "!<ac>!";
            body.set(this.getInlineEditField(key, "Document").toString(), record[key]);
            record.fieldChange = true;
          }
        }
        else if (key == 'documenttypeid') {
          if (record[key] == 0 || record[key] == '0' || record[key] == null || record[key] == '')
            body.set(this.getInlineEditField(key, "Document").toString(), "!<ac>!");
          else {
            if (key == 'documenttypeid')
              this.oldTypeUpdated = true;

            body.set(this.getInlineEditField(key, "Document").toString(), this.getEditValue(record[key]));
          }
          record.fieldChange = true;
        }
        else {
          if (this.getInlineEditField(key, "Document") != '') {
            body.set(this.getInlineEditField(key, "Document").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
        }
      }
    }
    var index = this.paginatedDocumentList.findIndex((item) => item.DocumentID == record.DocumentID);

    if (record.fieldChange) {
      if (bulkEdit == false) {
        this.loader.show();
      }
      const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();
      if (response) {
        //  this.paginatedDocumentList[index].isEdit = false;
        if (response.Save && response.Save === true) {
          this.paginatedDocumentList[index] = JSON.parse(JSON.stringify(record));
          this.paginatedDocumentList[index].Modifieddate = Modifieddate ? new Date(Modifieddate) : undefined;
          // this.paginatedDocumentList[index].documenttypeid = record.documenttypeid == 0 || record.documenttypeid == '0' ? '' : record.documenttypeid;
          this.paginatedDocumentList[index].oldData = JSON.parse(JSON.stringify(this.paginatedDocumentList[index]));

          this.isAnyRecordSave = true;
          if (bulkEdit == false) {
            if (this.oldType != this.paginatedDocumentList[index].documenttypeid) {
              const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
              this.sidebarService.getLeftMenu(Number(clientId), true);
            }
            this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
          }

          this.paginatedDocumentList[index].isEdit = false;
          this.filteredDocumentList[index].isEdit = false;
          this.paginatedDocumentList[index].checked = record.checked;
        }
        else {
          this.paginatedDocumentList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedDocumentList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedDocumentList[index] = JSON.parse(JSON.stringify(record.oldData));
        this.paginatedDocumentList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
      this.paginatedDocumentList[index].fieldChange = false;
    }
    else {
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.paginatedDocumentList[index].isEdit = false;
      this.filteredDocumentList[index].isEdit = false;
      if (bulkEdit == false)
        this.toastr.error(this.translate.instant('langNothingToUpdate'));
    }
    if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedDocumentList.length - 1)) {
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

          this.isDoAllEdit = true;
          this.paginatedDocumentList.forEach(async (record) => {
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
      this.paginatedDocumentList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedDocumentList.forEach((obj) => {
      if (!obj.DocName)
        this.isValidate = false;
    });
    if (this.isValidate) {
      this.editObjectCount = 0;
      this.loader.show();
      this.doSaveAllField();
    } else {
      this.toastr.error(this.translate.instant('langPleaseenterDocName'));
      return;
    }
  }

  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedDocumentList.length) {
      var record = this.paginatedDocumentList[this.editObjectCount];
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
    this.paginatedDocumentList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  checkValue(record) {
    var index = this.deviceList.findIndex((item) => item.DocumentID == record.DocumentID);
    this.deviceList[index].checked = record.checked;
  }

  compareModifiedDateAsc(a, b) {
    // nulls sort after anything else
    if (a.Modifieddate == undefined || a.Modifieddate == null || a.Modifieddate === "") {
      return -1;
    }
    else if (b.Modifieddate == undefined || b.Modifieddate == null || b.Modifieddate === "") {
      return 1;
    }
    else
      return a.Modifieddate.getTime() - b.Modifieddate.getTime()
  }


  compareModifiedDateDesc(a, b) {
    if (a.Modifieddate == undefined || a.Modifieddate == null || a.Modifieddate === "") {
      return 1;
    }
    else if (b.Modifieddate == undefined || b.Modifieddate == null || b.Modifieddate === "") {
      return -1;
    }
    else
      return b.Modifieddate.getTime() - a.Modifieddate.getTime()
  }
  onFilter(event, dt) {
    try {
      this.filteredDocumentList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.deviceList);
      this.paginatedDocumentList = this.filteredDocumentList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredDocumentList.length;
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
      this.getDocumentList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getDocumentList();
    }
  }

  getSelectedColumns(ObjectType) {
    this.loader.show();
    this.sharedService.getSetting(ObjectType + '-All').subscribe(columnDataForAll => {
      if (columnDataForAll &&  columnDataForAll.length > 0  && columnDataForAll[0].JSONData['defaultColumns']) {
        if (this.columns && (this.ClientID || GlobalConstants.clientId)) {
          var companyFieldIndex = columnDataForAll[0].JSONData['defaultColumns'].findIndex((field) => field.field == 'clientname');
          if (companyFieldIndex != -1)
            columnDataForAll[0].JSONData['defaultColumns'][companyFieldIndex].selected = false
        }
      }
      this.selectedColumnForAll = columnDataForAll;
      this.sharedService.getSetting(ObjectType + '-' + this.DocumentTypeID).subscribe(columnData => {
        this.selectedColumnForType = columnData;
        this.loader.hide();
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
    this.saveColumns(ColumnTypesEnum.Documents, event, true);
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedDocumentList.filter(x => {
      if (x.checked) {
        ids.push(x.DocumentID);
        x.InOut = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Document', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getDocumentList();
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


    if (documentsColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = documentsColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        documentsColumns[companyFieldIndex].selected = false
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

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
  AfterViewInit,
  Output,
  EventEmitter,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { ContactsService } from './contacts.service';
import { AddEditContactModal } from './add-edit-contact/add-edit-contact.component';
import { DetailsContactModal } from './details-contact/details-contact.component';
import { of, Subject, Subscription } from 'rxjs';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Utilities } from './../../services/utilities';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { AccessListModalComponent } from '../../shared/access-list/access-list.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { MoveObjectsComponent } from './../../shared/move-objects/move-objects.component';
import { AppConfig } from '../../app.config';
import { TranslateService } from '@ngx-translate/core';
import { MergeContactsComponent } from './merge-contacts/merge-contacts.component';
import { Contact } from '../../shared/models/contact.model';
import { MergeContactsPostData } from './models/merge-contacts-post-data.model';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { PrinterComponent } from '../../feature-modules/printer/printer/printer.component';
import { ContactDatagridItem } from '../../shared/models/contact-datagrid-item';
import { ExecutedReportService } from '../../services/executed-report.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { PermissionService } from '../../shared/permission-service';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { ColumnTypesEnum, contactsColumns } from '../utils/datagrid-columns';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import Swal from 'sweetalert2';
import { Helpers } from '../../core/helpers/customHelpers';
import { DisplayPasswordsUnmaskedComponent } from '../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { isEmpty } from 'lodash';
import { CountryCode, parsePhoneNumber } from 'libphonenumber-js/min';
import { ReportOptionModal } from '../../shared/report-option/report-option.component';

@Component({
  selector: 'app-contacts',
  styleUrls: ['../portal.style.scss'],
  templateUrl: './contacts.template.html',
  encapsulation: ViewEncapsulation.None
})
export class ContactsComponent extends PortalListingBase implements OnInit, AfterViewChecked, OnDestroy, AfterViewInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  private _isContactGroup: boolean = false;
  @HostBinding('class') classes = 'login-page app';
  @ViewChild(MergeContactsComponent, { static: true }) mergeContactsModal: MergeContactsComponent;
  @ViewChild('addEditContactModal', { static: true }) addEditContactModal: AddEditContactModal;
  @ViewChild('detailsContactModal') detailsContactModal: DetailsContactModal;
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
  ContactTypeID = 0;
  filteredContactsList: any;
  paginatedContactsList: any;
  user = new User();
  contactResponse: any;
  contactsList: any;
  optionHTML = 'Manage';
  rows: Array<any> = [];
  columns: Array<any> = contactsColumns;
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
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  ContactID: any;
  current_user: any;
  statusContactId: number;
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  public isMerge: boolean = false;

  hideDescription: boolean = false;
  language: string = "en";
  public isPrintReport: boolean = false;
  forceReloadGrid: boolean = false;
  isShowDeleted: boolean = false;
  datagridQueryParams: any;
  itemsPerPageSelection: any;
  lastItemsPerPage: number;

  @Output() refreshMenu: EventEmitter<any> = new EventEmitter();

  itemTypes: any[] = [];
  isAnyRecordSave: boolean = false;
  sortData: any;
  contactTypes: any = [];
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected contactsService: ContactsService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    public appConfig: AppConfig,
    private _executedReportService: ExecutedReportService,
    public permissionService: PermissionService,
    private sidebarService: SidebarService,
    public injector: Injector) {
    super(injector);
    this.queryprms = '';
    this.sharedService.setTitle('Contact List')
    this.paramsSub = route.params.subscribe(params => {
      this.forceReloadGrid = true;
      this.ContactTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.CONTACT_TYPE_ID, `${this.ContactTypeID}`)
      const clientId = GlobalConstants.clientId;

      if (clientId) {
        this.ClientID = +clientId;
      }
      this.objectType = ColumnTypesEnum.Contacts;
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

          // Update query string parameters
          this.queryprms += this.getQueryParamsString(this.route);
          this.datagridQueryParams = this.getDatagridQueryParams(this.router);

          this._isContactGroup = params.ContactGroup ? true : false;
          this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

          if (!this.forceReloadGrid)
            this.forceReloadGrid = true;

          this.getContactsList();
          this.orderChange = false;
        });

    });

    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }

    

    this.sortData = this.restoreSortColumn(ColumnTypesEnum.Contacts);
    this.prepareColumns();

    this.itemsPerPage = this.sharedService.itemsPerPage;
    this.columnTypes = ColumnTypesEnum.Contacts
  }

  ngAfterViewInit(): void {
    this.reorderColumns(this.selectedColumns);
  }

  iconHTML = (icon = 'fi flaticon-users') => '<i class=\'fa ' + icon + '\'></i> ';

  getContactsList() {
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
              this.selectedColumns = contactsColumns.filter(c => c.selected === true);;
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
                    this.selectedColumns = contactsColumns.filter(c => c.selected === true);
                  }
                  this.columns = this.selectedColumns;

                }
              }
              catch (err) {
                console.warn('Invalid structure received for selected columns: ' + err);
                console.warn('Providing default columns for report.');
                // Add default columns if empty array is provided
                this.selectedColumns = contactsColumns.filter(c => c.selected === true);
              }

              return of(result);
            } else {
              if (this.datagridQueryParams && this.datagridQueryParams.TypeIDs && this.datagridQueryParams.Type) {
                const { Type, TypeIDs } = this.datagridQueryParams;
                return this.sharedService.getFilteredList(Type, 'TypeIDs', TypeIDs);
              }
              else {
                return this.sharedService.getContactsList(this.ContactTypeID, this._isContactGroup, this.ClientID, this.queryprms, this.showHideOutOfServiceObject);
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

          if (response.length <= 0 && (this.current_user.DisabledFeatures && this.current_user.DisabledFeatures.includes('Contacts'))) {
            this.toastr.error(this.translate.instant('langAccessDenied'), '', { enableHtml: true, timeOut: 5000, });
            this.loader.hide();
            return;
          }

          this.forceReloadGrid = false;
          this.contactResponse = response;
          this.contactsList = response.dataGrid;
          this.contactsList.map((col) => {
            col.optionHTML = this.optionHTML;
            col.type = this.iconHTML(col.itemImage) + (col.itemType ? col.itemType : '');
            col.InOut = col.InOut == null ? true : col.InOut;
            col.Sites = [];
            col.isEdit = false;
            col.oldData = JSON.parse(JSON.stringify(col));
            col.fieldChange = false;
          });

          this.contactsList = this.sortDefault(this.selectedColumns, this.contactsList);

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

         // this.selectedColumns = this.columns.filter(col => col.selected === true);
          this.paginatedContactsList = this.contactsList.slice(0, this.itemsPerPage);
          this.filteredContactsList = this.contactsList;

          this.contactsList.forEach((obj) => {
            obj['cellPhone'] = this.transform(obj.cell);
            obj['telephonePhone'] = this.transform(obj.Telephone);
            if (this.contactTypes && this.contactTypes.length >= 0) {
              var isTypeExit = this.contactTypes.find((item) => item.label == obj.itemType)
              if (!isTypeExit)
                this.contactTypes.push({ label: obj.itemType, value: obj.itemType })

            } else {
              this.contactTypes.push({ label: obj.itemType, value: obj.itemType })
            }
          });

          this.length = parseInt(this.contactsList.length);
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

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;

    const init = localStorage.getItem('init')

    if (init && init == 'Contact') {
      this.getContactsList();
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

    if (this.filteredContactsList)
      this.paginatedContactsList = this.filteredContactsList.slice(event.first, end);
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

        this.saveSortColumn(this.dataTable.sortField, 'Asc', ColumnTypesEnum.Contacts, this.sortData);
        this.filteredContactsList = Object.assign([], this.filteredContactsList.sort(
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
      } else if (this.dataTable.sortOrder === -1) {
          this.sortData['sortType'] = 'DESC';
          this.sortData['field'] = sortField;

        this.saveSortColumn(this.dataTable.sortField, 'DESC', ColumnTypesEnum.Contacts, this.sortData);
        this.filteredContactsList = Object.assign([], this.filteredContactsList.sort(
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

    this.paginatedContactsList = this.filteredContactsList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredContactsList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredContactsList = this.utilities.searchCombined(config, this.contactsList);
      this.paginatedContactsList = this.filteredContactsList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredContactsList.length;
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
        await self.saveDefaultItemsPerPage(value, ObjectType.Contact);

        if (value == "All")
          self.itemsPerPage = self.contactsList.length;
        else
          self.itemsPerPage = value;
        self.paginatedContactsList = self.filteredContactsList.slice(0, self.itemsPerPage);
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
        else {
          this.cancelSaveShow = false;
          this.editShow = true;
          this.isDoAllEdit = true;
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
    this.addEditContactModal.show(record, this.paginationObj);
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
   // this.saveColumns(ColumnTypesEnum.Contacts, columns);
    this.orderChange = true;
  }

  printList() {
    this.utilities.printListFromDatagrid(document.querySelector('p-table'));
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('Contacts.csv');
  }

  detail(event, record) {
    if (record.isEdit == false) {
      if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
        if (record.clientid) {
          if (record.clientname) {
            this.currentCompanyService.setCurrentCompany(record.clientid, record.clientname);
            this.router.navigate(['app/contacts/' + record.clientid + '/' + record.ContactID]);
          } else {
            this.currentCompanyService.setCurrentCompany(record.clientid).subscribe(() => {
              this.router.navigate(['app/contacts/' + record.clientid + '/' + record.ContactID]);
            });
          }
        }
      }
    }
  }

  deleteContact(contact) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + contact.item + '?';
    this.confirmationMessageHeader = 'Delete Contact';
    this.confirmationId = contact.ContactID;
    this.confirmationType = 'Contact';
    this.ContactID = contact.ContactID;
    this.ClientID = contact.clientid;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Contact': this.confirmDeleteContact(val);
        break;
    }
  }

  confirmDeleteContact(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.ContactID, this.ClientID, 'Contact').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langContactDeletedSuccess'));
            this.contactsList = this.contactsList.filter(x => x.ContactID != this.ContactID);
            this.paginatedContactsList = this.contactsList.slice(0, this.itemsPerPage);
            this.filteredContactsList = this.contactsList;
            this.length = parseInt(this.contactsList.length);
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
              this.toastr.error(response.Reason);
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langContactDeleteingError'));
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
      id: record.ContactID,
      clientID: record.clientid
    };
    this.statusContactId = record.ContactID;
    var index = this.paginatedContactsList.findIndex((obj) => obj.ContactID == record.ContactID);
    this.paginatedContactsList[index].oldData.InOut = record.InOut;
    this.confirmStatusModal.show(val, 'Contact');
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
        this.paginatedContactsList.filter(x => {
          if (x.ContactID == val.id)
            x.InOut = val.inOut;
        });
      } else {
        this.paginatedContactsList.filter(x => {
          if (x.ContactID == this.statusContactId)
            x.InOut = !x.InOut;
        });
      }
    }
  }

  addContact() {
    this.router.navigate(['/app/add-contact']);
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  deleteSelected() {
    this.loader.show();
    const ids = [];
    this.filteredContactsList.filter(x => {
      if (x.checked) {
        ids.push(x.ContactID);
      }
    });

    if (ids.length > 0) {
      this.sharedService.massDelete('Contact', ids.join('-'))
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langContactsDeleteError'));
            } else {
              this.isMassDelete = false;
              this.getContactsList();
              this.toastr.success(this.translate.instant('langContactsDeletedSuccess'));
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
    this.paginatedContactsList.filter(x => {
      if (x.checked) {
        ids.push(x.ContactID);
        x.InOut = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Contact', ids.join('-'), 'In')
        .subscribe(response => {
          if (response) {
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.getContactsList();
              this.toastr.success(this.translate.instant('langContactsMassOutSuccess'));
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
    this.paginatedContactsList.filter(x => {
      if (x.checked) {
        ids.push(x.ContactID);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'Contact', true);

  }

  accessList() {
    const obj = {
      type: 'Contact',
      itemID: null,
      clientID: this.ClientID
    };
    this.accessListModalComponent.show(obj);
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.columns = this.restoreSavedColumns(ColumnTypesEnum.Contacts, this.columns);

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
    this.contactsList.filter(x => {
      if (x.checked) {
        ids.push(x.ContactID);
        ids.push(x.ContactID);
      }
    });
    if (ids.length > 0)
      this.moveObjectModal.show("Contact", ids, this.ClientID, GlobalConstants.companyName);
    else
      this.toastr.error(this.translate.instant('langKindlySelectContactsToMove'));
  }

  moveObjectCompleted() {
    this.isMassDelete = false;
    this.forceReloadGrid = true;
    this.getContactsList();
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  public switchMerging() {
    this.isMerge = !this.isMerge;
  }

  public openMerge(): void {
    const selectedContacts: Contact[] = this.contactsList.filter(c => c.checked);

    if (selectedContacts.length !== 2) {
      this.toastr.error(this.translate.instant('langSelectTwoItemToMerge'));
      return;
    }

    this.mergeContactsModal.show(selectedContacts);
  }

  public onMerge(event: any): void {
    if (event.mergeFrom === event.mergeTo) {
      this.toastr.error(this.translate.instant('langItemCannotBeSame'));
      return;
    }

    const data: MergeContactsPostData = {
      Data: {
        KeepContactID: event.mergeTo,
        MergeContactID: event.mergeFrom
      }
    };

    this.loader.show();
    this.contactsService.mergeContacts(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.switchMerging();
      this.mergeContactsModal.close();

      if (response.Status === true) {
        this.toastr.success(response.Message);

        this.contactsList = this.contactsList.filter(c => c.ContactID !== Number(event.mergeFrom));
        this.paginatedContactsList = this.contactsList.slice(0, this.itemsPerPage);
        this.filteredContactsList = this.contactsList;
        this.length = parseInt(this.contactsList.length);
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);

        this.sidebarService.manualUpdate.next(true);
        this.refreshMenu.emit();

      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      }
    }, error => {
      this.toastr.error('Error while merging Contacts');
      throw error;
    });
  }

  public printReport(): void {
    this.isPrintReport = !this.isPrintReport;
  }

  public onPrintReport(shouldGetPasswords, type): void {
    this.displayPasswordsUnmasked.close();
    this.loader.show();
    const selectedContacts: ContactDatagridItem[] = this.filteredContactsList.filter(d => d.checked);
    const contactsForPrinting = selectedContacts.map(c => ({ ContactID: c.ContactID, ClientID: c.clientid }));

    this.contactsService.printPdf(contactsForPrinting, shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj, undefined, undefined, undefined, undefined, undefined, type)),
      finalize(() => {
        this.isPrintReport = false;
        this.loader.hide();
      })
    ).subscribe(res => {

    }, error => {
      this.toastr.error(this.translate.instant('langPrintngContactsError'));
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
   // this.saveColumns(ColumnTypesEnum.Contacts, this.selectedColumns);
    this.orderChange = true;
    this.columns = this.columns.sort((a, b) => {
      if (a.dorder > b.dorder) return 1;
      if (a.dorder < b.dorder) return -1;
      else return 0;
    });

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }

  modalClose(event: any) {
    this.forceReloadGrid = true;
    this.getContactsList();
  }

  doEdit(record) {
    record.isEdit = true;
    this.oldType = record.contacttypeid;

    if (this.isDoAllEdit == false) {
      if (this.itemTypes.length <= 0)
        this.getItemTypes();

    }

    this.getSiteListForEdit({ value: record.clientid, record: record }, "Contact");

  }

  doEditCancel(record) {
    var index = this.paginatedContactsList.findIndex((obj) => obj.ContactID == record.ContactID);

    this.paginatedContactsList[index] = JSON.parse(JSON.stringify(record.oldData));

    this.paginatedContactsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
    this.paginatedContactsList[index].isEdit = false;
    this.filteredContactsList[index].isEdit = false;
  }

  changeItemType(itemTypeObject, record) {
    var itemObj = this.itemTypes.find((obj) => obj.value == itemTypeObject.value);
    if (itemObj.value != '' && itemObj.value != '0')
      record.itemType = itemObj.label;
    else
      record.itemType = '';
  }

  async getItemTypes() {
    this.loader.show();
    await this.sharedService.getTypes('Contact')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.itemTypes.push({ label: x.ContactType, value: +x.ContactTypeID });
          });
        }
        this.loader.hide();
      }, error => {
        this.loader.hide();
        console.log('error: ', error);
      });
  }

  async saveField(record, bulkEdit = false) {
    const body: any = new URLSearchParams();
    body.set("ItemType", "Contact");
    body.set("ItemID", record.ContactID);
    body.set("Method", "Edit");
    for (const [key, value] of Object.entries(record)) {
      if (value != record.oldData[key]) {
        // Data change.
        if (key == 'firstName' && !record.firstName) {
          this.loader.hide();
          this.toastr.error(this.translate.instant('langPleaseProvideFirstName'));
          return;
        }
        if (key == 'siteid' || key == 'contacttypeid') {
          if (record[key] == 0 || record[key] == '0' || record[key] == null || record[key] == '')
            body.set(this.getInlineEditField(key, "Contact").toString(), "!<ac>!");
          else {
            if (key == 'contacttypeid')
              this.oldTypeUpdated = true;

            body.set(this.getInlineEditField(key, "Contact").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
        }
        else {
          if (this.getInlineEditField(key, "Contact") != '') {
            body.set(this.getInlineEditField(key, "Contact").toString(), this.getEditValue(record[key]));
            record.fieldChange = true;
          }
        }
      }
    }
    var index = this.paginatedContactsList.findIndex((item) => item.ContactID == record.ContactID);

    if (record.fieldChange) {
      if (bulkEdit == false) {
        this.loader.show();
      }
      const response = await this.sharedService.SubmitDatagridEditableFields(body).toPromise();

      if (response) {
        //this.paginatedContactsList[index].isEdit = false;
        if (response.Save && response.Save === true) {
          this.paginatedContactsList[index] = JSON.parse(JSON.stringify(record));
          // this.paginatedContactsList[index].siteid = record.siteid == 0 || record.siteid == '0' ? '' : record.siteid;
          // this.paginatedContactsList[index].contacttypeid = record.contacttypeid == 0 || record.contacttypeid == '0' ? '' : record.contacttypeid;
          this.paginatedContactsList[index].oldData = JSON.parse(JSON.stringify(record));
          this.isAnyRecordSave = true;
          if (bulkEdit == false) {
            if (this.oldType != this.paginatedContactsList[index].contacttypeid) {
              const clientId = GlobalConstants.clientId ? GlobalConstants.clientId : null;
              this.sidebarService.getLeftMenu(Number(clientId), true);
            }
            this.toastr.success(this.translate.instant('langDataGridFieldEditSuccess'));
          }

          this.paginatedContactsList[index].isEdit = false;
          this.filteredContactsList[index].isEdit = false;
          this.paginatedContactsList[index].checked = record.checked;
        }
        else {
          this.paginatedContactsList[index] = JSON.parse(JSON.stringify(record.oldData));
          this.paginatedContactsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
        this.paginatedContactsList[index] = JSON.parse(JSON.stringify(record.oldData));
        this.paginatedContactsList[index].oldData = JSON.parse(JSON.stringify(record.oldData));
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
      this.paginatedContactsList[index].fieldChange = false;
    }
    else {
      this.cancelSaveShow = false;
      this.editShow = true;
      this.isDoAllEdit = true;
      this.paginatedContactsList[index].isEdit = false;
      this.filteredContactsList[index].isEdit = false;
      if (bulkEdit == false)
        this.toastr.error(this.translate.instant('langNothingToUpdate'));
    }
    if (bulkEdit == true && this.isAnyRecordSave && (this.editObjectCount == this.paginatedContactsList.length - 1)) {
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

          if (this.itemTypes.length <= 0)
            this.getItemTypes();

          this.isDoAllEdit = true;
          this.paginatedContactsList.forEach(async (record) => {
            await this.doEdit(record)
          });
          Helpers.setEditAllPromptLocalStorage();
        }
      })
    }
    else {

      if (this.itemTypes.length <= 0)
        this.getItemTypes();

      this.isDoAllEdit = true;
      this.paginatedContactsList.forEach(async (record) => {
        await this.doEdit(record)
      });
    }
  }

  saveAllField() {
    this.isValidate = true;
    this.paginatedContactsList.forEach((obj) => {
      if (!obj.item)
        this.isValidate = false;
    });
    if (this.isValidate) {
      this.editObjectCount = 0;
      this.loader.show();
      this.doSaveAllField();
    } else {
      this.toastr.error(this.translate.instant('langPleaseProvideFirstName'));
      return;
    }
  }

  async doSaveAllField() {
    if (this.editObjectCount < this.paginatedContactsList.length) {
      var record = this.paginatedContactsList[this.editObjectCount];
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
    this.paginatedContactsList.forEach((record) => {
      this.doEditCancel(record);
    });
  }

  onRatingChange(record, rating: number): void {
    var index = this.paginatedContactsList.findIndex((obj) => obj.ContactID == record.ContactID);
    this.paginatedContactsList[index].ContactRating = rating;
  }

  checkValue(record) {
    var index = this.contactsList.findIndex((item) => item.ContactID == record.ContactID);
    this.contactsList[index].checked = record.checked;
  }

  onItemChange(record, event) {
    var index = this.paginatedContactsList.findIndex((item) => item.ContactID == record.ContactID);
    var splitContact = event.target.value.split(" ");
    if (splitContact.length == 3) {
      this.paginatedContactsList[index].firstName = splitContact[0];
      this.paginatedContactsList[index].MiddleInitial = splitContact[1];
      this.paginatedContactsList[index].LastName = splitContact[2];
    }
    else if (splitContact.length == 2) {
      this.paginatedContactsList[index].firstName = splitContact[0];
      this.paginatedContactsList[index].LastName = splitContact[1];
      this.paginatedContactsList[index].MiddleInitial = '';
    }
    else {
      this.paginatedContactsList[index].firstName = splitContact[0];
      this.paginatedContactsList[index].LastName = '';
      this.paginatedContactsList[index].MiddleInitial = '';
    }
  }

  onFilter(event, dt) {
    try {
      this.filteredContactsList = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.contactsList);
      this.paginatedContactsList = this.filteredContactsList.slice(0, this.itemsPerPage);
      this.advanceFilterLoad = true;
      this.page = 1;
      this.length = this.filteredContactsList.length;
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
      this.getContactsList();
    } else {
      this.forceReloadGrid = true;
      this.showHideOutOfServiceObject = true;
      this.getContactsList();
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
      this.sharedService.getSetting(ObjectType + '-' + this.ContactTypeID).subscribe(columnData => {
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
    this.saveColumns(ColumnTypesEnum.Contacts, event, true);
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.paginatedContactsList.filter(x => {
      if (x.checked) {
        ids.push(x.ContactID);
        x.InOut = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Contact', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          if (response) {
            this.ismarkoutConfirmation = false;
            if (response.Status == 'Failed') {
              this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
            } else {
              this.isMassDelete = false;
              this.confirmStatusModal.close();
              this.getContactsList();
              this.toastr.success(this.translate.instant('langContactsMassOutSuccess'));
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
    if (contactsColumns && (this.ClientID || GlobalConstants.clientId)) {
      var companyFieldIndex = contactsColumns.findIndex((field) => field.field == 'clientname');
      if (companyFieldIndex != -1)
        contactsColumns[companyFieldIndex].selected = false
    }
  }

  customAdvanceFilter(value, field) {
    if (value) {
      if (field == 'cell') {
        this.paginatedContactsList = this.contactsList.filter(contact =>
          contact.cellPhone && (
            this.transform(contact.cellPhone).toString().includes(value.toString())));
      }
      else {
        this.paginatedContactsList = this.contactsList.filter(contact =>
          contact.telephonePhone &&
          this.transform(contact.telephonePhone).toString().includes(value.toString())
        );
      }
    }
    else {
      this.paginatedContactsList = this.contactsList;
    }
  }

  transform(phoneNumber: number | string) {
    if (!phoneNumber && !this.isValidPhoneNumber(phoneNumber)) {
      return phoneNumber;
    }

    const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
    const userData = JSON.parse(currentUserStr);
    let formattedPhoneNumber: string | number;

    if (!userData.FNF) {
      return phoneNumber;
    }

    if (phoneNumber && this.isValidPhoneNumber(phoneNumber)) {
      const countryCode = userData.PhoneCountryID ? userData.PhoneCountryID as CountryCode : 'US';
      const parsedPhoneNumber = parsePhoneNumber(phoneNumber.toString(), countryCode);
      formattedPhoneNumber = parsedPhoneNumber && parsedPhoneNumber.isValid() ? parsedPhoneNumber.number : phoneNumber;

      return formattedPhoneNumber;
    } else
      return phoneNumber;
  }

  isValidPhoneNumber(phone): boolean {
    if (phone) {
      var phoneNumber = phone.toString();
      const regex = /^(\+?\d{1,2})?[\s\(\)-]?\d{1,4}[\s\(\)-]?\d{1,4}[\s\(\)-]?\d{1,4}$/;
      return regex.test(phoneNumber);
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

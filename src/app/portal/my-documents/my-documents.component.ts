import { Component, HostBinding, OnInit, Inject, ViewEncapsulation, ViewChild, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { MyDocumentService } from './my-documents.service';
import { AddEditDocumentModal } from './../document/edit-document/add-edit-document.component';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { Subscription } from 'rxjs';
import { Utilities } from './../../services/utilities';
import { ConfirmStatusComponent } from '../../shared/confim-status/confim-status.component';
import { CurrentCompanyService } from '../../services/current-company.service';
import { SharedService } from '../../shared/shared.service';
import { CookieService } from 'ngx-cookie-service';
import { DateFormatService } from '../../services/date-format.service';
import { ToastrService } from 'ngx-toastr';
import { DocumentService } from './../document/document.service';
import { KEYS } from '../../services/keys';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../components/loader/loader.service';
import Swal from 'sweetalert2';
declare let moment: any;

@Component({
  selector: 'app-my-documents',
  styleUrls: ['../portal.style.scss'],
  templateUrl: './my-documents.template.html',
  encapsulation: ViewEncapsulation.None
})
export class MyDocumentsComponent implements OnInit {
  moment = moment;

  @ViewChild('addEditDocumentModal', { static: true }) addEditDocumentModal: AddEditDocumentModal;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;

  private paramsSub: Subscription;
  documentList: any;
  DocumentID: any;
  documentListResponse: any;
  filteredDocumentList: any;
  paginatedDocumentList: any;
  user = new User();
  loading: boolean = false;
  optionHTML = '<a href=\'#\' class=\'btn btn-primary btn-fab btn-sm\'> <i class=\'fas fa-edit\'></i></a> \
  <a href=\'#\' class=\'btn btn-danger btn-fab btn-sm\'> <i class=\'fas fa-trash-alt\'></i></a>';
  rows: Array<any> = [];
  columns: Array<any> = [
    { field: 'DocumentType', header: 'Type', name: 'DocumentType', sort: 'asc', selected: true, langKey: "langType" },
    { field: 'DocName', header: 'Document', name: 'DocName', selected: true, langKey: "langDocument" },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription" },
    { field: 'ModifiedBy', header: 'Modified By', name: 'ModifiedBy', selected: true, langKey: "langModifiedBy" },
    { field: 'Modifieddate', header: 'Modified Date', name: 'Modifieddate', selected: true, langKey: "langModifiedDate" },
    { field: 'options', header: 'Options', name: 'options', selected: true, langKey: "langOptions" }
  ];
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
  cols: any[];
  queryprms: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  current_user: any;
  statusDocumentId: number;
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  deletedDocumentListing: any[] = [];
  isShowDeleteDocuments: boolean = false;
  isAllDelete: boolean = false;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;

  DocumentTypeID = 0;
  language: string = "en"
  ismarkoutConfirmation: boolean = false;
  inOutNotes: string = '';
  constructor(
    private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected service: MyDocumentService,
    private cookieService: CookieService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private sharedService: SharedService,
    private _dateFormatService: DateFormatService,
    private documentService: DocumentService,
    private toastr: ToastrService,
    private loader: LoaderService,
  ) {
    this.getDateTimeFormat();
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }

    this.paramsSub = route.params.subscribe(params => {
      this.DocumentTypeID = params['id'] ? params['id'] : 0;
      localStorage.setItem(KEYS.DOCUMENT_TYPE_ID, `${this.DocumentTypeID}`)
    });
    this.paramsSub = this.route.queryParams
      .subscribe(params => {

      });

    this.hidePortalObjectListOptionsColumn = this.sharedService.hidePortalObjectListOptionsColumn();
    if (this.hidePortalObjectListOptionsColumn) {
      this.columns.splice(-1, 1);
    }


    if (localStorage.getItem('SelectedMyDocumentsColumns')) {
      this.cols = JSON.parse(localStorage.getItem('SelectedMyDocumentsColumns'));
    } else
      this.cols = this.columns;

    this.prepareColumns();


    this.itemsPerPage = sharedService.itemsPerPage;
  }

  iconHTML = (icon = 'fi flaticon-note') => '<i class=\'fa ' + icon + '\'></i> ';

  getMyDocumentList() {
    this.loader.show();
    this.service.getMyDocumentList(this.DocumentTypeID)
      .subscribe(response => {
        if (response.Success === false)
          this.toastr.error(response.Message);
        else {
          this.documentListResponse = response;
          if (this.documentListResponse.hasOwnProperty("Documents")) {
            this.documentList = this.documentListResponse.Documents;
            this.documentList.map((col) => {
              col.InOut = col.InOut == null ? true : col.InOut;
              col.clientid = col.ClientID;
            });
            this.paginatedDocumentList = this.documentList.slice(0, this.itemsPerPage);
            this.filteredDocumentList = this.documentList;
            this.length = parseInt(this.documentList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);
          }
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  ngOnInit(): void {
    this.selectedColumns = this.cols.filter(col => col.selected === true);
    this.getMyDocumentList();
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedDocumentList = this.filteredDocumentList.slice(event.first, end);
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredDocumentList = Object.assign([], this.filteredDocumentList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredDocumentList = Object.assign([], this.filteredDocumentList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedDocumentList = this.filteredDocumentList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredDocumentList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);

  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredDocumentList = this.utilities.searchCombined(config, this.documentList);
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

  public onChangeTableF(config: any, page: any = { page: this.page, itemsPerPage: this.itemsPerPage }): any {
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
      setTimeout(function () {
        if (value == "All")
          self.itemsPerPage = self.documentList.length;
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
    const onlyInA = this.columns.filter(this.utilities.comparer(this.selectedColumns));
    const onlyInB = this.selectedColumns.filter(this.utilities.comparer(this.columns));

    const result = onlyInA.concat(onlyInB);
    result.filter(x => {
      if (x.selected) x.selected = false;
      columns.push(x);
    });
    localStorage.setItem('SelectedMyDocumentsColumns', JSON.stringify(columns));
    const dateNow = new Date();
    dateNow.setDate(dateNow.getDate() + 365);
    this.cookieService.set('SelectedMyDocumentsColumns', JSON.stringify(columns), dateNow);
  }

  printList() {
    this.utilities.printList();
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('List.csv');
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

  toggleUser(record) {
    const val = {
      inOut: record.InOut,
      id: record.DocumentID,
      clientID: record.ClientID
    };
    this.statusDocumentId = record.DocumentID;
    this.confirmStatusModal.show(val, 'Document');
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  onPersonalKeyValid() {
    this.getMyDocumentList();
  }

  detail(record) {
    this.router.navigate(['app/documents/' + record.ClientID + '/' + record.DocumentID]);
  }

  deleteDocument(document) {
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
      case 'Delete': this.deleteNonRecoveredDocument(val);
        break;
    }
  }

  deleteNonRecoveredDocument(record) {
    if (record) {
      this.loader.show();
      this.documentService.deleteNonRecoveredDocument(record.DocumentID)
        .subscribe(response => {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langDocDeletedSuccess'));
            this.documentList = this.documentList.filter(x => x.DocumentID != record.DocumentID);
            this.paginatedDocumentList = this.documentList.slice(0, this.itemsPerPage);
            this.filteredDocumentList = this.documentList;
            this.length = parseInt(this.documentList.length);
            this.numPages = (this.length % this.itemsPerPage) == 0
              ? (this.length / this.itemsPerPage)
              : (Math.floor((this.length / this.itemsPerPage)) + 1);
          } else {
            this.toastr.error(this.translate.instant('langDocDeleteError'));
          }

          this.loader.hide();
        }, error => {
          this.loader.hide();
          throw error;
        });
      this.closeConfirmation();
    } else {
      this.closeConfirmation();
    }
  }

  confirmDeleteDocument(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.DocumentID, this.ClientID, 'Document').subscribe(response => {
        if (response.Status == 'Success') {
          this.toastr.success(this.translate.instant('langDocDeletedSuccess'));
          this.documentList = this.documentList.filter(x => x.DocumentID != this.DocumentID);
          this.paginatedDocumentList = this.documentList.slice(0, this.itemsPerPage);
          this.filteredDocumentList = this.documentList;
          this.length = parseInt(this.documentList.length);
          this.numPages = (this.length % this.itemsPerPage) == 0
            ? (this.length / this.itemsPerPage)
            : (Math.floor((this.length / this.itemsPerPage)) + 1);
        } else {
          if (response.Error) {
            this.toastr.error(response.Error,
              '', {
              enableHtml: true,
              timeOut: 5000,
            });
          }
          else
            this.toastr.error(this.translate.instant('langDocDeleteError'));
        }
        this.closeConfirmation();

      }, error => {
        this.toastr.error(this.translate.instant('langDocDeleteError'));
        this.closeConfirmation();
        throw error;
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

  addDocument() {
    this.router.navigate(['/app/add-document'], { queryParams: { clientID: "0" } });
  }

  massDelete() {
    this.isMassDelete = !this.isMassDelete;
  }

  selectAll(val?) {
    this.filteredDocumentList.filter(x => {
      x.checked = val ? true : false;
    });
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
          if (response.Status == 'Failed') {
            this.toastr.error(this.translate.instant('langDocDeleteError'));
          } else {
            this.isMassDelete = false;
            this.getMyDocumentList();
            this.toastr.success(this.translate.instant('langDocDeletedSuccess'));
          }

          this.loader.hide();
        }, error => {
          this.loader.hide();
          throw error;
        });
    }
    this.loader.hide();
  }

  massIn() {
    this.loader.show();
    const ids = [];
    this.documentList.filter(x => {
      if (x.checked) {
        ids.push(x.DocumentID);
        x.InOut = true;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Document', ids.join('-'), 'In')
        .subscribe(response => {
          if (response.Status == 'Failed') {
            this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
          } else {
            this.isMassDelete = false;
            this.getMyDocumentList();
            this.toastr.success(this.translate.instant('langMassChangeSuccess'));
          }

          this.loader.hide();
        }, error => {
          this.loader.hide();
          throw error;
        });
    }
    this.loader.hide();
  }

  massOut() {
    this.ismarkoutConfirmation = true;
    const ids = [];
    this.documentList.filter(x => {
      if (x.checked) {
        ids.push(x.DocumentID);
      }
    });

    if (ids.length > 0)
      this.confirmStatusModal.show(ids.join('-'), 'Document', true);
  }


  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });

    this.cols.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });
  }


  deleteDocumentConfirmation(document) {
    this.confirmationMessage = 'Are you sure you want to delete document?';
    this.confirmationMessageHeader = 'Delete Document';
    this.confirmationId = document;
    this.confirmationType = 'Delete';
    this.isConfirmation = true;
  }

  onCellClick(record) {
    record['page'] = 'list';
    this.addEditDocumentModal.show(record,true);
  }

  type(record) {
    this.router.navigate([`/app/my-portal/my-documents/${record.DocumentTypeID}`]);
  }

  markoutConfirmation() {
    this.loader.show();
    const ids = [];
    this.documentList.filter(x => {
      if (x.checked) {
        ids.push(x.DocumentID);
        x.InOut = false;
      }
    });

    if (ids.length > 0) {
      this.sharedService.massOutOfService('Document', ids.join('-'), 'Out', this.inOutNotes)
        .subscribe(response => {
          this.ismarkoutConfirmation = false;
          if (response.Status == 'Failed') {
            this.toastr.error(this.translate.instant('langErrorCommittingMassChange'));
          } else {
            this.isMassDelete = false;
            this.confirmStatusModal.close();
            this.getMyDocumentList();
            this.toastr.success(this.translate.instant('langMassChangeSuccess'));
          }

          this.loader.hide();
        }, error => {
          this.loader.hide();
          throw error;
        });
    }

    this.loader.hide();
  }
}

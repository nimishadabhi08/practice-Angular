import {
  Component,
  HostBinding,
  OnInit, ViewEncapsulation, ViewChild, OnDestroy, ElementRef, ChangeDetectorRef, AfterViewChecked, HostListener
} from '@angular/core';
import { SmtpNotificationsService } from '../service/smtp-notifications.service';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { DateFormatService } from '../../../../../services/date-format.service';
import { Utilities } from '../../../../../services/utilities';
import { SharedService } from '../../../../../shared/shared.service';
import { TranslateService } from '@ngx-translate/core';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { GlobalConstants } from '../../../../../core/helpers/global-constants';
import { LoaderService } from '../../../../../components/loader/loader.service';

@Component({
  selector: 'smtp-logs',
  templateUrl: './smtp-logs.component.html',
  styleUrls: ['./smtp-logs.component.scss']
})
export class SmtpLogsComponent implements OnInit {
  logsResponse: any;
  private serviceSMTPNotificaions: SmtpNotificationsService;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;

  logsList: any;
  
  filteredLogsList: any;
  paginatedLogsList: any;
  ClientID = 0;
  loading: boolean = false;
  optionHTML = 'Manage';
  $navbar: any;
  rows: Array<any> = [];
  cols: any[];
  columns: Array<any> = [
    { field: 'Sender', header: 'Sender', name: 'Sender', selected: true, langKey: "langSender" },
    { field: 'Recipients', header: 'Recipients', name: 'Recipients', selected: true, langKey: "langRecipients" },
    { field: 'Subject', header: 'Subject', name: 'Subject', selected: true, langKey: "langSubject" },
    { field: 'Success', header: 'Success', name: 'Success', selected: true, langKey: "langSuccess" },
    { field: 'errorDescription', header: 'errorDescription', name: 'errorDescription', selected: true, langKey: "langErrorDescription" },
    { field: 'errorNumber', header: 'errorNumber', name: 'errorNumber', selected: false, langKey: "langErrorNumber" },
    { field: 'CallID', header: 'CallID', name: 'CallID', selected: false, langKey: "langCallID" },
    { field: 'submitdate', header: 'Submitdate', name: 'submitdate', selected: false, langKey: "langSubmitDate" },
    { field: 'submittime', header: 'submittime', name: 'submittime', selected: false, langKey: "langSubmitTime" },
    { field: 'userid', header: 'userid', name: 'userid', selected: false, langKey: "langUserId" },
    { field: 'name', header: 'name', name: 'name', selected: false, langKey: "langName" },
    { field: 'ip', header: 'ip', name: 'ip', selected: false, langKey: "langIP" },
    { field: 'url', header: 'url', name: 'url', selected: false, langKey: "langURL" }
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
    className: ['account-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any[];  
  el: ElementRef;
  queryprms: any;
  current_user: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  hidePortalObjectListOptionsColumn: boolean;
  isMassDelete: boolean = false;
  isPrintLables: boolean = false;
  isPrintError: boolean = false;
  canAddCredentialColumn: boolean = false;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;
  private _dateFormatService: DateFormatService;
  
  constructor(
    private translate: TranslateService,
    private cdref: ChangeDetectorRef,
    private service: SmtpNotificationsService,
    private storageManager: LocalStoreManager,
    protected utilities: Utilities,
    private toastr: ToastrService,
    el: ElementRef,
    protected sharedService: SharedService,
    private loader: LoaderService,
  ) { 
    //this.getDateTimeFormat();
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
        
    //this.sharedService.setTitle('SMTP Logs')
    if (localStorage.getItem('SelectedSMTPLogsColumns')) {
      this.cols = JSON.parse(localStorage.getItem('SelectedSMTPLogsColumns'));
      if (GlobalConstants.clientId)
        this.cols = this.cols.filter(x => x.field != 'company');
    } else
      this.cols = this.columns;
    this.el = el;
    this.prepareColumns();
    this.itemsPerPage = sharedService.itemsPerPage;
  }

  ngOnInit() {
    this.selectedColumns = this.cols.filter(col => col.selected === true);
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

    this.cols.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });
  }
  // Get SMTP Logs List
  private getSmtpLogs() {    
    this.loader.show();
    this.service.getSmtpLogs().subscribe(response => {
    this.logsResponse = response;
    this.logsList = response;
    this.selectedColumns = this.cols.filter(col => col.selected === true);

    this.paginatedLogsList = this.logsList.slice(0, this.itemsPerPage);
    this.filteredLogsList = this.logsList;
    this.length = parseInt(this.logsList.length);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
    this.cdref.detectChanges();
    }, error => {
      this.loader.hide();
      throw error;
    });  
  }
  visibility(field: string): boolean {
    const hasField = this.selectedColumns.filter(col => col.field === field);
    if (hasField.length > 0) {
      return true;
    }
    return false;
  }
  firstSortBy = (function() {
    function e(arg) {
      arg.thenSortBy = sort;
      return arg
    }
  
    function sort(y, x) {
      x = this;
      return e(function(a, b) {
        return x(a, b) || y(a, b)
      })
    }
    return e
  })();
  public changeSortList(event): any {    
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        this.filteredLogsList = Object.assign([], this.filteredLogsList.sort(
          this.firstSortBy(function(v1, v2) {
            let sortV1:any,sortV2:any;
            if(typeof(v1[sortField]) == 'number'){
              sortV1 = v1[sortField] ? v1[sortField] : 0;  
            }else if(typeof(v1[sortField]) == 'string'){
              sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            }else if(typeof(v1[sortField]) == 'boolean'){
              sortV1 = v1[sortField] ? v1[sortField]:false;
            }            
            if(typeof(v2[sortField]) == 'number'){
              sortV2 = v2[sortField] ? v2[sortField] : 0;
            }else if(typeof(v2[sortField]) == 'string'){
              sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            }else if(typeof(v2[sortField]) == 'boolean'){
              sortV2 = v2[sortField] ? v2[sortField]:false;
            }   
            if(typeof(sortV1) =='number' || typeof(sortV1) =='string'){
              if (sortV1 < sortV2) {
                return -1;
              } else if (sortV1 > sortV2) {
                return 1;
              } else
                return 0;
            }else if(typeof(sortV1) =='boolean'){
              if (sortV1 && sortV2) {
                return 1;
              } else if (sortV1 || sortV2) {
                return -1;
              } else{
                return 0;
              }
            }
          })
          .thenSortBy(function(v1, v2) {
            let sortItem1:any,sortItem2:any;
            if(typeof(v1['item']) == 'number'){
              sortItem1 = v1['item'] ? v1['item'] : 0;  
            }else if(typeof(v1['item']) == 'string'){
              sortItem1 = v1['item'] ? v1['item'].toLowerCase() : '';
            }else if(typeof(v1['item']) == 'boolean'){
              sortItem1 = v1['item'] ? v1['item'] : false;
            }            
            if(typeof(v2['item']) == 'number'){
              sortItem2 = v2['item'] ? v2['item'] : 0;  
            }else if(typeof(v2['item']) == 'string'){
              sortItem2 = v2['item'] ? v2['item'].toLowerCase() : '';
            }else if(typeof(v2['item']) == 'boolean'){
              sortItem2 = v2['item'] ? v2['item'] : false;
            }
            if(typeof(sortItem1) =='number' || typeof(sortItem1) =='string'){
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            }else if(typeof(sortItem1) =='boolean'){
              if (sortItem1 && sortItem2) {
                return 1;
              } else if (sortItem1 || sortItem2) {
                return -1;
              } else{
                return 0;
              }
            }
          })
        ));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredLogsList = Object.assign([], this.filteredLogsList.sort(
          this.firstSortBy(function(v1, v2) {
            let sortV1:any,sortV2:any;
            if(typeof(v1[sortField]) == 'number'){
              sortV1 = v1[sortField] ? v1[sortField] : 0;  
            }else if(typeof(v1[sortField]) == 'string'){
              sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            } if(typeof(v1[sortField]) == 'boolean'){
              sortV1 = v1[sortField] ? v1[sortField]:false;
            }            
            if(typeof(v2[sortField]) == 'number'){
              sortV2 = v2[sortField] ? v2[sortField] : 0;
            }else if(typeof(v2[sortField]) == 'string'){
              sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            }else if(typeof(v2[sortField]) == 'boolean'){
              sortV2 = v2[sortField] ? v2[sortField]:false;
            }
            if(typeof(sortV1) =='number' || typeof(sortV1) =='string'){
              if (sortV1 < sortV2) {
                return 1;
              } else if (sortV1 > sortV2) {
                return -1;
              } else
                return 0;
            }else if(typeof(sortV1) =='boolean'){
              if (sortV1 && sortV2) {
                return 1;
              } else if (sortV1 || sortV2) {
                return -1;
              } else{
                return 0;
              }
            }
          })
          .thenSortBy(function(v1, v2) {
            let sortItem1:any,sortItem2:any;
            if(typeof(v1['item']) == 'number'){
              sortItem1 = v1['item'] ? v1['item'] : 0;  
            }else if(typeof(v1['item']) == 'string'){
              sortItem1 = v1['item'] ? v1['item'].toLowerCase() : '';
            }else if(typeof(v1['item']) == 'boolean'){
              sortItem1 = v1['item'] ? v1['item'] : false;
            }            
            if(typeof(v2['item']) == 'number'){
              sortItem2 = v2['item'] ? v2['item'] : 0;  
            }else if(typeof(v2['item']) == 'string'){
              sortItem2 = v2['item'] ? v2['item'].toLowerCase() : '';
            }else if(typeof(v2['item']) == 'boolean'){
              sortItem2 = v2['item'] ? v2['item'] : false;
            }
            if(typeof(sortItem1) =='number' || typeof(sortItem1) =='string'){
              if (sortItem1 < sortItem2) {
                return -1;
              } else if (sortItem1 > sortItem2) {
                return 1;
              } else
                return 0;
            }else if(typeof(sortItem1) =='boolean'){
              if (sortItem1 && sortItem2) {
                return 1;
              } else if (sortItem1 || sortItem2) {
                return -1;
              } else{
                return 0;
              }
            }
          })
        ));
      }
    }
    this.paginatedLogsList = this.filteredLogsList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredLogsList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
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
    localStorage.setItem('SelectedSMTPLogsColumns', JSON.stringify(columns));    
    this.saveSelectedColumns(columns);
  }

  saveSelectedColumns(columns) {
    this.sharedService.setColumns('SMTPLogs', columns)
      .subscribe(response => {
        if (response && response.status != "success") {
          this.toastr.error(this.translate.instant('langUnableSaveColumns'), this.translate.instant('langSomethingWentWrong'));
        }
      }, (error) => {
        console.log("Error: ", error)
      })
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedLogsList = this.filteredLogsList.slice(event.first, end);
  }
  public changeFilter(config: any) {
    this.config = config;

    try {
      this.filteredLogsList = this.utilities.searchCombined(config, this.logsList);
      this.paginatedLogsList = this.filteredLogsList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredLogsList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedLogsList = this.filteredLogsList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('SMTPLogs.csv');
  }

}

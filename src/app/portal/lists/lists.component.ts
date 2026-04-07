import { Component, HostBinding, OnInit, Inject, ViewEncapsulation, ViewChild, ChangeDetectorRef, Output, EventEmitter, ElementRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { User } from '../../login/login.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { ListsService } from './lists.service';
import { AddEditListModal } from './add-edit-list/add-edit-list.component';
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
import { TranslateService } from '@ngx-translate/core';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { LoaderService } from '../../components/loader/loader.service';
import Swal from 'sweetalert2';
declare let moment: any;

@Component({
  selector: 'app-lists',
  styleUrls: ['../portal.style.scss'],
  templateUrl: './lists.template.html',
  encapsulation: ViewEncapsulation.None
})
export class ListsComponent implements OnInit {
  moment = moment;
  @HostBinding('class') classes = 'login-page app';
  @ViewChild('addEditListModal', { static: true }) addEditListModal: AddEditListModal;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('filter') filter: ElementRef;

  private paramsSub: Subscription;
  list: any;
  filteredList: any;
  paginatedList: any;
  user = new User();
  loading: boolean = false;
  optionHTML = 'Manage';
  rows: Array<any> = [];
  columns: Array<any> = [
    { field: 'ListType', header: 'Type', name: 'ListType', sort: 'asc', selected: true, langKey: "langType" },
    { field: 'ListName', header: 'List', name: 'ListName', selected: true, langKey: "langList" },
    { field: 'clientname', header: 'Company', name: 'clientname', selected: true, langKey: "langCompany" },
    { field: 'rgDescription', header: 'Description', name: 'rgDescription', selected: true, langKey: "langDescription" },
    { field: 'mod_date', header: 'Modified', name: 'mod_date', selected: false, langKey: "langModified" },
    { field: 'options', header: 'Options', name: 'options', selected: false, langKey: "langOptions" },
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
    className: ['forms-table', 'table-striped', 'table-bordered']
  };
  startPage: number = 0;
  selectedColumns: any[];
  ListID: number;
  ClientID: number;
  current_user: any;
  cols: any[];
  queryprms: any;
  listId: any;

  public dateFormatForNg2Datetime: string;
  public dateFormatForMoment: string;
  
  language: string = "en"

  constructor(
  private translate: TranslateService,
    private route: ActivatedRoute,
    public router: Router,
    private cdref: ChangeDetectorRef,
    private storageManager: LocalStoreManager,
    protected listsService: ListsService,
    private cookieService: CookieService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private sharedService: SharedService,
    private _dateFormatService: DateFormatService,
    private toastr: ToastrService,
    private sidebarService: SidebarService,
    private loader: LoaderService,
  ) {
      this.getDateTimeFormat();
      this.queryprms = '';

      // if(this.cookieService.check('SelectedListColumns'))
      // {
      //   this.columns = JSON.parse(this.cookieService.get('SelectedListColumns'));
      // }
	 if (this.current_user && this.current_user.Language) {
     this.language = this.current_user.Language.toLowerCase();
    }
	  
	  
    this.paramsSub = route.params.subscribe(params => {
      this.ListID = params['id'];
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }
    });
    this.paramsSub = this.route.queryParams
      .subscribe(params => {
        if (params.Search) {
          this.config.filtering.filterString = params.Search
        }
        if (params.ClientID) {
          this.ClientID = Number(params.ClientID);
          this.currentCompanyService.setCurrentCompany(params.ClientID).subscribe(res => {
            this.sidebarService.getLeftMenu(this.ClientID);
          });
        }
        if (Object.keys(params).length == 0) {
          this.queryprms = ""
        }
        if (params.Expire) {
          this.queryprms = `${'&Expire='}${params['Expire']}`;
        }
        if (params.O) {
          this.queryprms = `${'&O='}${params['O']}`;
        }
        if (params.New) {
          this.queryprms = `${'&New='}${params['New']}`;
        }
        if (params.Scoreboard) {
          this.queryprms += `&Scoreboard=${params['Scoreboard']}`;
        }
        if (params.Query) {
          this.queryprms += `&Query=${params['Query']}`;
        }
      });
    if (localStorage.getItem('SelectedListColumns')) {
      this.cols = JSON.parse(localStorage.getItem('SelectedListColumns'));
    } else
      this.cols = this.columns;
  
  this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

this.prepareColumns();

    this.itemsPerPage = sharedService.itemsPerPage;
  }

  iconHTML = (icon = 'fi flaticon-note') => '<i class=\'fa ' + icon + '\'></i> ';

  getListsList() {
    this.loader.show();
    if (this.dataTable) {
      if (!this.dataTable.sortField) {
        this.listsService.getListsList(this.ListID, this.ClientID, this.queryprms)
          .subscribe(response => {
            this.list = response;
            this.list.map((col) => {
              col.InOut = col.InOut == null ? true : col.InOut;
            });
            this.paginatedList = this.list.slice(0, this.itemsPerPage);
            this.filteredList = this.list;
            this.length = parseInt(this.list.length);
            this.numPages = (this.length % this.itemsPerPage) == 0 
              ? (this.length / this.itemsPerPage) 
              : (Math.floor((this.length / this.itemsPerPage)) + 1);

            if (this.config.filtering.filterString) {
              this.filter.nativeElement.value = this.config.filtering.filterString;
              this.changeFilter(this.config);              
            }

            this.loader.hide();            
          }, error => {
            console.log('error: ', error);
            this.loader.hide();
          });
      }
    }
    this.loader.hide();
  }

  ngOnInit(): void {
    // let clientId = localStorage.getItem("clientId");
    // if (clientId) {
    //   this.ClientID = +clientId;
    //   this.columns = this.columns.filter(x => x.field != "clientname");
    // }
    // this.getListsList();
    this.selectedColumns = this.cols.filter(col => col.selected === true);
    // if (localStorage.getItem("SelectedListColumns")) {
    //   this.cols = JSON.parse(localStorage.getItem("SelectedListColumns"));
    //   if (localStorage.getItem("clientId"))
    //   this.cols = this.cols.filter(x => x.field != "clientname");
    // }
    // else
    //   this.cols = this.columns;
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedList = this.filteredList.slice(event.first, end);
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredList = Object.assign([], this.filteredList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredList = Object.assign([], this.filteredList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0 
      ? (this.length / this.itemsPerPage) 
      : (Math.floor((this.length / this.itemsPerPage)) + 1);

  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredList = this.utilities.searchCombined(config, this.list);
      this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredList.length;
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

    // let filteredData = this.changeFilter(this.list, this.columns, this.config);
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
      setTimeout(function () {
        if (value == "All")
          self.itemsPerPage = self.list.length;
        else
          self.itemsPerPage = value;
        self.paginatedList = self.filteredList.slice(0, self.itemsPerPage);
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

  public onCellClick(data: any): any {
    this.addEditListModal.show(data, data.row);
  }

  //onCompanyClick(data) {
  //  if (data.clientid) {
  //    if (data.clientname) {
  //      this.currentCompanyService.setCurrentCompany(data.clientid, data.clientname);
  //      this.router.navigate([`/app/companies/${data.clientid}`]);
  //    } else {
  //      this.currentCompanyService.setCurrentCompany(data.clientid).subscribe(() => {
  //        this.router.navigate([`/app/companies/${data.clientid}`]);
  //      });
  //    }
  //  }
  //}

  visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }
    return false;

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
    localStorage.setItem('SelectedListColumns', JSON.stringify(columns));
    // const dateNow = new Date();
    // dateNow.setDate(dateNow.getDate() + 365);
    // this.cookieService.set('SelectedListColumns', JSON.stringify(columns), dateNow);
    this.saveSelectedColumns(columns);
  }

  saveSelectedColumns(columns) {
    this.sharedService.setColumns('List', columns)
      .subscribe(response => {
        if (response && response.status != "success") {
          this.toastr.error(this.translate.instant('langUnableSaveColumns'), this.translate.instant('langSomethingWentWrong'));
        }
      }, (error) => {
        console.log("Error: ", error)
      })
  } 

  printList() {
    this.utilities.printList();
  }

  exportTableToCSV() {
    this.utilities.exportTableToCSV('List.csv');
  }

  detail(record) {
    if (record.clientid) {
      if (record.clientname) {
        this.currentCompanyService.setCurrentCompany(record.clientid, record.clientname);
        this.router.navigate(['app/lists/' + record.ListID]);
      } else {
        this.currentCompanyService.setCurrentCompany(record.clientid).subscribe(() => {
          this.router.navigate(['app/lists/' + record.ListID]);
        });
      }
    }
  }

  toggleUser(record) {
    const val = {
      inOut: record.inout,
      id: record.DeviceID,
      clientID: record.ClientID
    };
    this.listId = record.DeviceID;
    this.confirmStatusModal.show(val, 'List');
  }

  updateStatus(val?) {
    if (val) {
      this.paginatedList.filter(x => {
        if (x.DeviceID == val.id)
          x.inout = val.inOut;
      });
    } else {
      this.paginatedList.filter(x => {
        if (x.DeviceID == this.listId)
          x.inout = !x.inout;
      });
    }
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }
}

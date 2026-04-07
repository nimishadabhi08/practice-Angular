import { Component, ElementRef, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Subscription } from 'rxjs';
import { take } from 'rxjs/operators';
import { KEYS } from '../../services/keys';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { LoaderService } from '../../components/loader/loader.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { SidebarService } from '../../layout/sidebar/sidebar.service';
import { CurrentCompanyService } from '../../services/current-company.service';
import { Utilities } from '../../services/utilities';
import { PortalListingBase } from '../base-classes/portal-listing-base';
import { FileRepository } from './models/file-repository.model';
import Swal from 'sweetalert2';
import { ColumnTypesEnum } from '../utils/datagrid-columns';

@Component({
  selector: 'app-file-repositories',
  templateUrl: './file-repositories.component.html',
  styleUrls: ['./file-repositories.component.scss']
})
export class FileRepositoriesComponent extends PortalListingBase implements OnInit, OnDestroy {
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('filter') filter: ElementRef;
  
  queryprms: string;

  // Table
  cols: any[];
  columns: Array<any> = [
    { field: 'RepositoryName', header: 'Name', name: 'RepositoryName', sort: 'asc', selected: true, langKey: "langName" },
    { field: 'Description', header: 'Description', name: 'Description', selected: true, langKey: "langDescription" },
    { field: 'Path', header: 'Path', name: 'Path', selected: true, langKey: "langPath" }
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
  response: any;
  list: FileRepository[];
  filteredList: any;
  paginatedList: any;
  paramsSub: Subscription;
  ClientID: number;
  hideDescription: boolean;
  current_user: any;
  loading: boolean;
  sortData: any;
  constructor(
    public loader: LoaderService,
    private translate: TranslateService,
    private utilities: Utilities,
    private route: ActivatedRoute,
    private sidebarService: SidebarService,
    private currentCompanyService: CurrentCompanyService,
    private storageManager: LocalStoreManager,
    public injector: Injector,
  ) {
    super(injector);
  }

  ngOnInit(): void {
    this.queryprms = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.sharedService.setTitle('File Repositories');

    this.cols = this.columns;
    this.selectedColumns = this.cols.filter(col => col.selected === true);

    this.paramsSub = this.route.params.subscribe(params => {
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }

      this.paramsSub = this.route.queryParams
        .subscribe(params => {
          this.queryprms = "";
          if (params.Search) {
            this.config.filtering.filterString = params.Search;
          }

          if (params.ClientID) {
            this.ClientID = Number(params.ClientID);
            this.currentCompanyService.setCurrentCompany(params.ClientID).subscribe(res => {
              this.sidebarService.getLeftMenu(this.ClientID);
            });
          }

          // Update query string parameters
          this.queryprms = this.getQueryParamsString(this.route);
          
          this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
          this.getFileRepositories();
        });
    });

    this.sortData = this.restoreSortColumn('File');
    this.prepareColumns();

    this.itemsPerPage = this.sharedService.itemsPerPage;
  }

  hideHelp() {
    this.sharedService.hideHelp()
      .subscribe(response => {
        if (response) {
          if (response.HideHelp) {
            this.hideDescription = true
            localStorage.setItem('hideHelp', 'true')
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

  getFileRepositories() {
    this.loader.show();
    if (this.dataTable) {
      if (!this.dataTable.sortField) {
        this.sharedService.getFileRepositories(this.queryprms)
          .pipe(
            take(1),
          ).subscribe(response => {
            this.response = response;
            this.list = response.Repositories;
            this.selectedColumns = this.cols.filter(col => col.selected === true);

            this.paginatedList = this.list.slice(0, this.itemsPerPage);
            this.filteredList = this.list;
            this.length = this.list.length;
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

            this.loader.hide();
          });
      }
    }
  }

  visibility(field: string): boolean {
    const hasField = this.selectedColumns.filter(col => col.field === field);
    if (hasField.length > 0) {
      return true;
    }
    return false;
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
    if (this.dataTable.sortField) {
      var sortField = this.dataTable.sortField;
      if (!this.sortData) {
        this.sortData = {};
      }
      if (this.dataTable.sortOrder === 1) {
          this.sortData['sortType'] = 'Asc';
          this.sortData['field'] = sortField;

        this.saveSortColumn(this.dataTable.sortField, 'Asc', 'File', this.sortData);
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return -1;
            } else if (sortV1 > sortV2) {
              return 1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortItem1 = v1['item'] ? v1['item'].toLowerCase() : '';
              const sortItem2 = v2['item'] ? v2['item'].toLowerCase() : '';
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

        this.saveSortColumn(this.dataTable.sortField, 'DESC', 'File', this.sortData);
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return 1;
            } else if (sortV1 > sortV2) {
              return -1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortKb1 = v1['item'] ? v1['item'].toLowerCase() : '';
              const sortKb2 = v2['item'] ? v2['item'].toLowerCase() : '';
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

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedList = this.filteredList.slice(event.first, end);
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

  detail(event: any, record: FileRepository) {
    console.log({ event, record });
  }

  ngOnDestroy(): void {

  }
}

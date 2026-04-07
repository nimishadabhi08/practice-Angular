import { Component, ElementRef, Injector, OnInit, ViewChild } from '@angular/core';
import { finalize, take } from 'rxjs/operators';
import { PortalListingBase } from '../../../../portal/base-classes/portal-listing-base';
import { LoaderService } from '../../../../components/loader/loader.service';
import { CompanyAssignmentsService } from './service/company-assignments.service';
import { Utilities } from '../../../../services/utilities';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';
import { TranslateService } from '@ngx-translate/core';
import { ContactAssignedCountModel } from './models/contact-assigned-count.model';
import { DetailsCompanyAssignmentComponent } from './details-company-assignment/details-company-assignment.component';
import { ColumnTypesEnum, companyAssignmentsColumns } from '../../../../portal/utils/datagrid-columns';

@Component({
  selector: 'company-assignments',
  templateUrl: './company-assignments.component.html',
  styleUrls: ['./company-assignments.component.scss']
})
export class CompanyAssignmentsComponent extends PortalListingBase implements OnInit {
  @ViewChild('filter') filter: ElementRef;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ViewChild('detailsCompanyAssignmentModal', { static: true }) detailsCompanyAssignmentModal: DetailsCompanyAssignmentComponent;
  
  list: ContactAssignedCountModel[];
  paginatedList: ContactAssignedCountModel[];
  filteredList: ContactAssignedCountModel[];
  columns: Array<any> = companyAssignmentsColumns;
  perPageList: any = [10, 25, 50, 100];
  page: number = 1;
  itemsPerPage: number = 25;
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
  currentUser: any;
  companyAssignmentsResponse: any;

  constructor(
    private companyAssignmentsService: CompanyAssignmentsService,
    private utilities: Utilities,
    private storageManager: LocalStoreManager,
    private translate: TranslateService,
    public injector: Injector,
  ) {
    super(injector);
  }

  ngOnInit(): void {
    this.currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.prepareColumns();
  }

  subscribeCompanyAssignments() {
    this.loader.show();
    this.companyAssignmentsService.getCompanyAssignmentsReport()
      .pipe(
        take(1),
        finalize(() => this.loader.hide()),
      )
      .subscribe((response: any) => {
        console.log(response);
        this.companyAssignmentsResponse = response;
        this.list = response.ContactAssignedCounts;
        this.selectedColumns = this.columns.filter(col => col.selected === true);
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
      });
  }

  getList() {
    this.subscribeCompanyAssignments();
  }

  public changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedList = this.filteredList.slice(event.first, end);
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

  changeSort(event): any {
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : '';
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
        this.filteredList = Object.assign([], this.filteredList.sort(
          this.firstSortBy(function (v1, v2) {
            const sortV1 = v1[sortField] && typeof v1[sortField] === 'string' ? v1[sortField].toLowerCase() : '';
            const sortV2 = v2[sortField] && typeof v2[sortField] === 'string' ? v2[sortField].toLowerCase() : '';
            if (sortV1 < sortV2) {
              return 1;
            } else if (sortV1 > sortV2) {
              return -1;
            } else
              return 0;
          })
            .thenSortBy(function (v1, v2) {
              const sortKb1 = v1['item'] && typeof v1['item'] === 'string' ? v1['item'].toLowerCase() : '';
              const sortKb2 = v2['item'] && typeof v2['item'] === 'string' ? v2['item'].toLowerCase() : '';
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

    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.length = this.filteredList.length;
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
  }

  changeFilter(config: any) {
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

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  closed() {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);
    this.saveColumns(ColumnTypesEnum.CompanyAssignments, columns);
  }

  private prepareColumns() {
    this.columns.forEach((col) => {
      if (col.langKey)
        col.header = this.translate.instant(col.langKey)
    });
    this.columns = this.restoreSavedColumns(ColumnTypesEnum.CompanyAssignments, this.columns);
    this.selectedColumns = this.columns.filter(c => c.selected === true);
    this.reorderColumns(this.selectedColumns);
  }

  detail(event, record) {
    if (this.utilities.checkIfNothingSelectedElseCopyToClipboard(event)) {
    }
  }

  onCountClick(assignedCount: ContactAssignedCountModel, type: 'managed' | 'assigned') {
    this.detailsCompanyAssignmentModal.show(assignedCount, type);
  }

  viewDetails(type: 'unassigned' | 'unmanaged') {
    this.detailsCompanyAssignmentModal.show(null, type);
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
    this.saveColumns(ColumnTypesEnum.CompanyAssignments, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
}

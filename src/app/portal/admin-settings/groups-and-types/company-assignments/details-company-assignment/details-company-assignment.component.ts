import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { finalize, take } from 'rxjs/operators';
import { Utilities } from '../../../../../services/utilities';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { ClientAssignmentModel } from '../models/client-assignment.model';
import { ContactAssignedCountModel } from '../models/contact-assigned-count.model';
import { CompanyAssignmentsService } from '../service/company-assignments.service';

@Component({
  selector: 'details-company-assignment',
  templateUrl: './details-company-assignment.component.html',
  styleUrls: ['./details-company-assignment.component.scss']
})
export class DetailsCompanyAssignmentComponent implements OnInit {
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  @ViewChild('filter') filter: ElementRef;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;

  list: ClientAssignmentModel[];
  paginatedList: ClientAssignmentModel[];
  filteredList: ClientAssignmentModel[];
  columns: Array<any> = [
    { field: 'ClientName', header: 'Name', name: 'ClientName', selected: true, langKey: "langName", order: 1 },
    { field: 'ClientType', header: 'ClientType', name: 'ClientType', selected: true, langKey: "langType", order: 2 }
  ];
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

  assignedCount: ContactAssignedCountModel;
  type:  'assigned' | 'managed' | 'unassigned' | 'unmanaged';

  constructor(
    private loader: LoaderService,
    private companyAssignmentsService: CompanyAssignmentsService,
    private utilities: Utilities,
  ) { }

  ngOnInit(): void {
  }

  show(assignedCount: ContactAssignedCountModel, type: 'assigned' | 'managed' | 'unassigned' | 'unmanaged') {
    this.assignedCount = assignedCount;
    this.type = type;

    this.loader.show();
    this.companyAssignmentsService.getCompanyAssignmentDetails(assignedCount, type).pipe(
      take(1),
      finalize(() => this.loader.hide()),
    ).subscribe((response) => {
      if (response.Success === true) {
        this.list = response.Clients;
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
      }
    });

    this.modal.show();
  }

  close() {
    this.modal.hide();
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

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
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
}

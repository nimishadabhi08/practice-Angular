import { Component, Input, OnInit, Output, ViewChild, EventEmitter, ViewChildren, Directive, QueryList, AfterContentChecked, TemplateRef, ViewContainerRef, ContentChild, ElementRef, ContentChildren, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { Utilities } from '../../services/utilities';
import { Column } from './column.model';

@Directive({
  selector: '[sortingTableCell]'
})
export class SortingTableCell implements OnInit {
  @Input() field: string;
  @Input() set visible(isVisible: boolean) {
    if (isVisible === true) {
      this.elementRef.nativeElement.style.display = 'table-cell';
    } else {
      this.elementRef.nativeElement.style.display = 'none';
    }
  }

  constructor(private elementRef: ElementRef) {
  }

  ngOnInit(): void {
    
  }
}

@Component({
  selector: 'app-sorting-table',
  templateUrl: './sorting-table.component.html',
  styleUrls: ['./sorting-table.component.scss',],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SortingTableComponent implements OnInit, AfterContentChecked {
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @ContentChildren(SortingTableCell) cells: QueryList<SortingTableCell>;
  @ContentChild('row', { static: true }) row: TemplateRef<any>;
  
  @Input() columns: Column[];
  @Input() data: any[];
  @Input() perPageList: any = [10, 25, 50, 100];
  @Input() page: number = 1;
  @Input() itemsPerPage: number = 10;
  @Input() maxSize: number = 5;
  @Input() numPages: number = 1;
  @Input() length: number = 0;
  @Input() config: any;
  @Input() startPage: number = 0;
  @Input() showSelectCheckbox: boolean = false;

  @Output() getList = new EventEmitter();
  @Output() cellClick = new EventEmitter<any>();

  selectedColumns: any = [];
  paginatedList: any[];
  filteredList: any[];

  constructor(
    private utilities: Utilities,
    private translate: TranslateService,
    private cdRef: ChangeDetectorRef,
  ) { }

  ngAfterContentChecked(): void {
    if (this.data) {
      this.paginatedList = this.data.slice(this.startPage, this.startPage + this.itemsPerPage);
      this.filteredList = this.data;
      this.length = this.data.length;
      this.numPages = (this.length % this.itemsPerPage) == 0 
        ? (this.length / this.itemsPerPage) 
        : (Math.floor((this.length / this.itemsPerPage)) + 1);

      if (this.config.filtering.filterString) {
        this.changeFilter(this.config);              
      }
    }

    // Update cells visibility
    if (this.cells) {
      this.cells.forEach(c => c.visible = this.visibility(c.field));
    }
  }

  ngOnInit(): void {
    this.config = {
      paging: true,
      sorting: { columns: this.columns },
      filtering: { filterString: '' },
      className: ['table', 'table-striped', 'table-bordered']
    };
    this.prepareColumns();
    this.selectedColumns = this.columns;
  }

  visibility(field: string): boolean {
    const hasfield = this.selectedColumns.find(
      col => col.field === field);
    if (hasfield) {
      return hasfield.selected;
    }
    return false;
  }

  changePage(event) {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedList = [...this.filteredList.slice(event.first, end)];
    this.cdRef.detectChanges();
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

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      const sortField = this.dataTable.sortField;
      if (this.dataTable.sortOrder === 1) {
        if (sortField == "IPHref") {
          this.filteredList = Object.assign([], this.filteredList.sort(this.compareIPAddressesAsc));
        }
        else {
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
        }
        
      } else if (this.dataTable.sortOrder === -1) {
        if (sortField == "IPHref") {
          this.filteredList = Object.assign([], this.filteredList.sort(this.compareIPAddressesDesc));
        }
        else {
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
    }

    this.paginatedList = this.filteredList.slice(0, this.itemsPerPage);
    this.length = this.filteredList.length;
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredList = this.utilities.searchCombined(config, this.data);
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
    this.startPage = 0;
  }

  onGetList() {
    this.getList.emit();
  }

  detail(record, event) {
    this.cellClick.emit({
      record,
      event,
    });
  }

  public stopPropagation(event) {
    event.stopPropagation();
  }

  prepareColumns() {
    for (const c of this.columns) {
      c.header = this.translate.instant(c.langKey);
    }
  }

  compareIPAddressesAsc(a, b) {
    // nulls sort after anything else
    if (a.ip === "") {
      return 1;
    }
    else if (b.ip === "") {
      return -1;
    }

    if (a.ip.toString().split('.').length < 3) {
      return 1;
    }
    else if (b.ip.toString().split('.').length < 3) {
      return -1;
    }

    //if (a.PrefferedAccessDisplay != null || a.PrefferedAccessDisplay != "") {
    //  if (a.PrefferedAccessDisplay.indexOf(a.ipOriginal) < 0)
    //    return 1;
    //}
    //else if (b.PrefferedAccessDisplay != null || b.PrefferedAccessDisplay != "") {
    //  if (b.PrefferedAccessDisplay.indexOf(b.ipOriginal) < 0)
    //    return -1;
    //}

    const numA = Number(
      a.ip.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );
    const numB = Number(
      b.ip.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );

    if (Number.isNaN(numA))
      return 1;
    else if (Number.isNaN(numB))
      return -1;

    return numA - numB;
  }

  compareIPAddressesDesc(a, b) {
    // nulls sort after anything else
    if (a.ip === "") {
      return 1;
    }
    else if (b.ip === "") {
      return -1;
    }

    if (a.ip.toString().split('.').length < 3) {
      return 1;
    }
    else if (b.ip.toString().split('.').length < 3) {
      return -1;
    }

    //if (a.PrefferedAccessDisplay != null || a.PrefferedAccessDisplay != "") {
    //  if (a.PrefferedAccessDisplay.indexOf(a.ipOriginal) < 0)
    //    return 1;
    //}
    //else if (b.PrefferedAccessDisplay != null || b.PrefferedAccessDisplay != "") {
    //  if (b.PrefferedAccessDisplay.indexOf(b.ipOriginal) < 0)
    //    return -1;
    //}

    const numA = Number(
      a.ip.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );
    const numB = Number(
      b.ip.toString().split('.')
        .map((num, idx) => num * Math.pow(2, (3 - idx) * 8))
        .reduce((a, v) => ((a += v), a), 0)
    );

    if (Number.isNaN(numA))
      return 1;
    else if (Number.isNaN(numB))
      return -1;

    return numB - numA;
  }
}

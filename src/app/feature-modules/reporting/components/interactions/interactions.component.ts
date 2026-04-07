import { DatePipe } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { interactionsColumns } from '../../../../portal/utils/datagrid-columns';
import { Utilities } from '../../../../services/utilities';
import Swal from 'sweetalert2';
@Component({
  selector: 'interactions',
  templateUrl: './interactions.component.html',
  styleUrls: ['./interactions.component.scss']
})
export class InteractionsComponent implements OnInit {
  @ViewChild('interactionsModal', { static: true }) public interactionsModal: ModalDirective;
  public interactions: any;
  isShowModal: boolean = true;
  columns: Array<any> = interactionsColumns;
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
    className: ['interaction-table', 'table-striped', 'table-bordered']
  };
  selectedColumns: any[];
  filteredInteractions: any;
  paginatedInteractions: any;
  constructor(private _router: Router, protected utilities: Utilities, private datePipe: DatePipe) { }

  ngOnInit() {
    this.selectedColumns = interactionsColumns.filter(c => c.selected === true);
  }
  public show(interactions: any, isShowModal: boolean = true): void {
    this.interactions = interactions;

    this.paginatedInteractions = this.interactions.dataGrid.slice(0, this.itemsPerPage);
    this.filteredInteractions = this.interactions.dataGrid;
    this.length = parseInt(this.interactions.dataGrid.length);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);


    if (this.interactions) {
      this.interactions.dataGrid.forEach((obj) => {
        obj['DateTime'] = this.datePipe.transform(obj.SubmitDate, 'dd-MM-yyyy') + ' ' + this.datePipe.transform(obj.SubmitTime, 'HH:mm');
      });
    }
    this.interactionsModal.show();
  }

  public close(): void {
    this.interactionsModal.hide();
    this._router.navigate(['app/reports/advanced-search']);
  }
  exportTableToCSV() {
    const rows = document.querySelectorAll('.interactions tr');
    this.utilities.convertTabletoCSV(rows, 'Interactions.csv');
  }
  onFilter(event, dt) {
    try {
      this.filteredInteractions = this.utilities.searchInDataGrid(this.utilities.keyValue(event.filters), this.interactions.dataGrid);
      this.paginatedInteractions = this.filteredInteractions.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredInteractions.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      throw err;
    }
  }

  public changeFilter(config: any) {
    this.config = config;
    try {
      this.filteredInteractions = this.utilities.searchCombined(config, this.interactions.dataGrid);
      this.paginatedInteractions = this.filteredInteractions.slice(0, this.itemsPerPage);
    } catch (err) {
      throw err;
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
    //this.saveColumns(ColumnTypesEnum.Accounts, this.selectedColumns);

    // Reorder columns
    this.reorderColumns(this.selectedColumns);
  }
  reorderColumns(columns: { order: number }[]) {
    columns = columns.sort((a, b) => {
      if (a.order > b.order) return 1;
      if (a.order < b.order) return -1;
      else return 0;
    });
  }
  onPageLengthChange(event) {
    var value = event.currentTarget.value;
    var self = this;
    var timerInterval = null;
    var doProcess = function () {
        if (value == "All")
          self.itemsPerPage = self.interactions.dataGrid.length;
        else
          self.itemsPerPage = value;
        self.filteredInteractions = self.filteredInteractions.slice(0, self.itemsPerPage);
        self.numPages = (self.length % self.itemsPerPage) == 0
          ? (self.length / self.itemsPerPage)
          : (Math.floor((self.length / self.itemsPerPage)) + 1);
        self.page = 1;

        timerInterval = setInterval(function () {
          var rowCount = $('.ui-table-tbody tr').length;
          if (rowCount >= self.itemsPerPage) {
            clearInterval(timerInterval);
          }
        })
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

}

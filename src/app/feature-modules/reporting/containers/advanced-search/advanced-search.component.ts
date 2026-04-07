import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { Table } from 'primeng/table';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { Utilities } from '../../../../services/utilities';
import { KEYS } from '../../../../services/keys';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { ReportInfo, SavedReport } from '../../models/advanced-search/reports.model';
import { ReportService } from '../../services/report.service';
import { Router } from '@angular/router';
import { EditReportComponent } from '../edit-report/edit-report.component';
import { InteractionsComponent } from '../../components/interactions/interactions.component';
import { ExecutedReportService } from '../../../../services/executed-report.service';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../../components/loader/loader.service';
import { PwComponent } from '../../components/pw/pw.component';
import { GlobalConstants } from '../../../../core/helpers/global-constants';

@Component({
  selector: 'advanced-search',
  templateUrl: './advanced-search.component.html',
  styleUrls: ['../../../../portal/portal.style.scss']
})
export class AdvancedSearchComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild(EditReportComponent) public editReportComponent: EditReportComponent;
  @ViewChild(InteractionsComponent) public interactionsComponent: InteractionsComponent;
  @ViewChild(PwComponent) public PwComponent: PwComponent;
  public current_user: any;
  public loading: boolean = false;
  public reportInfo: ReportInfo;
  public objectList: any[] = []; // for the saved reports.
  public cols: any[];
  public selectedColumns: any[];
  public columns: Array<any> = [
    { field: 'ReportName', header: 'Report Name', name: 'ReportName', sort: 'asc', selected: true },
    { field: 'ReportDescription', header: 'Description', name: 'ReportDescription', sort: 'asc', selected: true },
    { field: 'ReportCreatedBy', header: 'Created By', name: 'ReportCreatedBy', sort: 'asc', selected: true },
    { field: 'options', header: 'Options', name: 'options', selected: true }
  ];
  public paginatedObjectList: any;
  public itemsPerPage: number = 25;
  public selectedObjects: any[];
  public filteredObjectList: any;
  public page: number = 1;
  public startPage: number = 0;
  public config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['account-table', 'table-striped', 'table-bordered']
  };
  public numPages: number = 1;
  public length: number = 0;
  public perPageList: any = [10, 25, 50, 100];

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';

  public publicError: string;
  public reportSelectedColumns: any[];

  constructor(
    private _reportService: ReportService,
    private _toastr: ToastrService,
    private _storageManager: LocalStoreManager,
    private _utilities: Utilities,
    private _router: Router,
    private _executedReportService: ExecutedReportService,
    private _translate: TranslateService,
    private loader: LoaderService,
  ) { 
    this.current_user = this._storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.cols = this.columns;
    this.selectedColumns = this.cols.filter(col => col.selected === true);
    this.getReports();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private getReports(): void {
    this.loader.show();
    this._reportService.getReports().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.Success === false && response.Message) {
        this._toastr.error(response.Message);
        return;
      }

      this.reportInfo = response;
      this.objectList = this.reportInfo.SavedReports;

      if (this.reportInfo.SavedReports.length > 0) {
        this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
        this.filteredObjectList = this.objectList;
        this.length = this.objectList.length;
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);
      } else {
        this.objectList = [];
        this.paginatedObjectList = [];
        this.filteredObjectList = [];
        this.length = 0;
        this.numPages = 1;
      }

    }, error => {
      this._toastr.error('Error while getting Reports');
      throw error;
    });
  }

  public changeFilter(config: any): void {
    this.config = config;
    try {
      this.columns.forEach((column: any) => {

        if (column.filtering) {
          this.filteredObjectList = this.objectList.filter((item: any) => {
            if (item)
              return item[column.name].toUpperCase().match(column.filtering.filterString.toUpperCase());
          });
        }
      });

      if (config.filtering.columnName) {
        this.objectList.filter((item: any) =>
          item[config.filtering.columnName].toUpperCase().match(this.config.filtering.filterString.toUpperCase()));
      }

      const tempArray: Array<any> = [];
      this.objectList.forEach((item: any) => {
        let flag = false;
        this.columns.forEach((column: any) => {
          if (item[column.name]) {
            if (item[column.name].toString().toUpperCase().match(this.config.filtering.filterString.toUpperCase())) {
              flag = true;
            }
          }
        });
        if (flag) {
          tempArray.push(item);
        }
      });
      this.filteredObjectList = tempArray;
      this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
      this.page = 1;
      this.length = this.filteredObjectList.length;
      this.numPages = (this.length % this.itemsPerPage) == 0
        ? (this.length / this.itemsPerPage)
        : (Math.floor((this.length / this.itemsPerPage)) + 1);
    } catch (err) {
      this._toastr.error('Error while changing filter.');
      throw err;
    }
  }

  public changePage(event): void {
    this.page = event.page + 1;
    this.startPage = event.first;
    const end = (event.first + +event.rows);
    this.paginatedObjectList = this.filteredObjectList.slice(event.first, end);
  }   
  
  public onPageLengthChange(event): void {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  public changeSort(event): any {
    if (this.dataTable.sortField) {
      if (this.dataTable.sortOrder === 1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.filteredObjectList = Object.assign([], this.filteredObjectList.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }

    this.paginatedObjectList = this.filteredObjectList.slice(0, this.itemsPerPage);
    this.length = parseInt(this.filteredObjectList.length);
    this.page = 1;
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.loader.hide();
  }

  public closed(): void {
    this.selectedColumns.filter(x => {
      if (!x.selected) x.selected = true;
    });
    const columns = Object.assign([], this.selectedColumns);

    const onlyInA = this.columns.filter(this._utilities.comparer(this.selectedColumns));
    const onlyInB = this.selectedColumns.filter(this._utilities.comparer(this.columns));

    const result = onlyInA.concat(onlyInB);
    result.filter(x => {
      if (x.selected) x.selected = false;
      columns.push(x);
    });

    localStorage.setItem('SelectedAdvancedSearchColumns', JSON.stringify(columns));
  }

  public visibility(field: string): boolean {
    const hasfield = this.selectedColumns.filter(
      col => col.field === field);
    if (hasfield.length > 0) {
      return true;
    }

    return false;
  }

  public addReport(): void {
    this._router.navigate([KEYS.ADD_REPORT_URL]);
  }

  public editReport(report: SavedReport): void {
    this.editReportComponent.show(null, report);
  }

  public deleteReport(report: SavedReport): void {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete Report ' + report.ReportName + '?';
    this.confirmationMessageHeader = 'Delete Report';
    this.confirmationId = report.ReportID.toString();
    this.confirmationType = 'DeleteReport';
  }

  public confirmationEvent(id): void {
    switch (this.confirmationType) {
      case 'DeleteReport': this.confirmDeleteReport(id);
        break;
    }
  }

  public closeConfirmation(): void {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  private confirmDeleteReport(id: string) {
    this.loader.show();
    this._reportService.deleteReport(id).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response.Error) {
        this._toastr.error(response.Error);
      } else if (response.Status === 'success') {
        this._toastr.success('Report deleted successfully');
        this.objectList = this.objectList.filter(item => item.ReportID !== response.ID);
        this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
        this.filteredObjectList = this.objectList;
        this.length = this.objectList.length;
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);
      }

      this.closeConfirmation();
    }, error => {
      this._toastr.error('Error while deleting Report');
      throw error;
    });
  }

  public onDisplayInteractions(event) {
    this.interactionsComponent.show(event);
  }

  public onDisplayPW(event) {
    this.PwComponent.show(event);
  }


  /**
   * Callback for generate report option in the table.
   * 
   * @param report is the saved report to generate the report from
   */
  public generateReport(report: SavedReport): void {
    var self = this;
    this._reportService.requestReport(report, GlobalConstants.clientId, function (result) {
      if (report.ReportCategory == 'PW') {
        self.PwComponent.show(result);
      }
      else {
        self.interactionsComponent.show(result);

      }
    });
  }

  public onHandlePublicError(error): void {
    this.publicError = error.Message;
  }
}

import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil, finalize, take } from 'rxjs/operators';
import { KEYS } from '../../../../services/keys';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { Utilities } from '../../../../services/utilities';
import { ScoreboardService } from '../scoreboard/service/scoreboard.service';
import { ScoreboardItem, ScoreboardResponseModel } from './models/scoreboard-response.model';
import { AddEditScoreboardComponent } from './add-edit-scoreboard/add-edit-scoreboard.component';
import { MoveScoreboardModalComponent } from './move-scoreboard-modal/move-scoreboard-modal.component';
import { TranslateService } from '@ngx-translate/core';
import { Table } from 'primeng/table';
import { LoaderService } from '../../../../components/loader/loader.service';
import { SharedService } from '../../../../shared/shared.service';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-scoreboards',
  templateUrl: './scoreboards.component.html',
  styleUrls: ['./scoreboards.component.scss']
})
export class ScoreboardsComponent implements OnInit {
  @ViewChild('copyScoreboardModal', { static: true }) public copyScoreboardModal: ModalDirective;
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('addEditScoreboardModal', { static: true }) addEditScoreboardModal: AddEditScoreboardComponent;
  @ViewChild('moveScoreboardModal', { static: true }) moveScoreboardModal: MoveScoreboardModalComponent;
  public current_user: any;
  public loading: boolean = false;
  public objectList: ScoreboardItem[] = []; // for the saved reports.
  public cols: any[];
  public selectedColumns: any[];
  public columns: Array<any> = [
    { field: 'ScoreboardName', header: 'Scoreboard Name', name: 'ScoreboardName', sort: 'asc', selected: true },
    { field: 'Description', header: 'Description', name: 'Description', sort: 'asc', selected: true },
    { field: 'AssignedCount', header: 'Assigned Count', name: 'AssignedCount', sort: 'asc', selected: true },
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
  scoreboardArray = [];
  scoreboard: string;
  newscoreboardName: string;
  constructor(
    private scoreboardService: ScoreboardService,
    private _toastr: ToastrService,
    private _storageManager: LocalStoreManager,
    private _utilities: Utilities,
    private _router: Router,
    private translate: TranslateService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) { 
    this.current_user = this._storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.cols = this.columns;
    this.selectedColumns = this.cols.filter(col => col.selected === true);
    this.getScoreboards();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private getScoreboards(): void {
    this.loader.show();
    this.scoreboardService.getScoreboards().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe((response: ScoreboardResponseModel) => {
      if (response.Scoreboards && response.Scoreboards.length > 0) {
        this.sharedService.setAdminSettingsTitle(response, this.translate.instant('langScoreboards'));
       
        this.objectList = response.Scoreboards.slice(1, response.Scoreboards.length);
        this.scoreboardArray=[];
        this.objectList.forEach((item) => {
          this.scoreboardArray.push({ label: item.ScoreboardName, value: +item.ScoreboardID });
        });
        this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
        this.filteredObjectList = this.objectList;
        this.length = this.objectList.length;
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);
      }
      else {
        this.objectList = [];
        this.paginatedObjectList = [];
        this.filteredObjectList = [];
        this.length = 0;
        this.numPages = 1;
      }
    }, error => {
      this._toastr.error('Error while getting Scoreboards');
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

  public addScoreboard() {
    this.addEditScoreboardModal.show();
  }

  public editScoreboard(scoreboard: ScoreboardItem) {
    this.addEditScoreboardModal.show(scoreboard.ScoreboardID.toString());
  }

  public deleteScoreboard(scoreboard: ScoreboardItem): void {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete Scoreboard ' + scoreboard.ScoreboardName + '?';
    this.confirmationMessageHeader = 'Delete Scoreboard';
    this.confirmationId = scoreboard.ScoreboardID.toString();
    this.confirmationType = 'DeleteScoreboard';
  }

  public confirmationEvent(id): void {
    switch (this.confirmationType) {
      case 'DeleteScoreboard': this.confirmDeleteScoreboard(id);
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

  private confirmDeleteScoreboard(id: string) {

    const scoreboard = this.objectList.find(s => s.ScoreboardID === parseInt(id));
    if (scoreboard && scoreboard.AssignedCount > 0) {
      this.closeConfirmation();
      this.moveScoreboardModal.show(scoreboard, this.objectList);
      return;
    }

    this.sendDeleteScoreboard(id);
    this.closeConfirmation();
  }

  private sendDeleteScoreboard(id: string) {
    this.loader.show();
    const data = {
      ItemType: 'Scoreboard',
      ItemID: id,
      Data: {
        MoveClients: false,
        MoveToID: '',
        MoveToName:''
      },
    };

    this.scoreboardService.deleteScoreboard(data).pipe(
      take(1)
    ).subscribe((res: any) => {
      if (res.Error) {
        this._toastr.error(res.Error);
      } else if (res.Success === true) {
        this._toastr.success('Scoreboard deleted successfully');
        this.objectList = this.objectList.filter(item => item.ScoreboardID.toString() !== id.toString());
       
        this.paginatedObjectList = this.objectList.slice(0, this.itemsPerPage);
        this.filteredObjectList = this.objectList;
        this.length = this.objectList.length;
        this.numPages = (this.length % this.itemsPerPage) == 0
          ? (this.length / this.itemsPerPage)
          : (Math.floor((this.length / this.itemsPerPage)) + 1);
      }
      this.loader.hide();
    },
    (err) => {
      this._toastr.error(err);
      this.loader.hide();
    });
  }

  showMoveScoreboardModal() {
    
  }

  onMoveSave(ScoreboardID: any) {
    if (ScoreboardID) {
      this._toastr.success(this.translate.instant('langSuccessChangingScoreboard'));
      this.sendDeleteScoreboard(ScoreboardID.toString());
    }
    else {
      this._toastr.error(this.translate.instant('langErrorChangingScoreboard'));
    }
  }


  onScoreboardUpdated() {
    this.getScoreboards();
  }

  public onHandlePublicError(error): void {
    this.publicError = error.Message;
  }

  public copyScoreboard() {
    if (!this.scoreboard)
      this.scoreboard = this.scoreboardArray?this.scoreboardArray[0].value:'';

    this.copyScoreboardModal.show();
  
  }

  close() {
    this.copyScoreboardModal.hide();
    this.newscoreboardName = '';
  }

  copy() {
    if (!this.newscoreboardName) {
      this._toastr.error(this.translate.instant('langPleaseprovideNewscoreboardname'), null);
      return;
    }
    var scoreboard = this.objectList.find((item) => item.ScoreboardID == this.scoreboard);
    var data = {
      Data: {
        CloneScoreboardID: this.scoreboard,
        CloneScoreboardName: scoreboard ?scoreboard.ScoreboardName:'',
        CloneToScoreboardName: this.newscoreboardName,
      }
    }
    this.scoreboardService.copyScoreboard(data).subscribe((response) => {
      if (response.Success) {
        this._toastr.success(response.Message);
        this.close();
        this.getScoreboards();
      } else {
        this._toastr.error(response.Message);
      }
    });
  }
  
}


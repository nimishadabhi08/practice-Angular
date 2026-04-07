import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { ScoreboardService } from './service/scoreboard.service';
import { ToastrService } from 'ngx-toastr';
import { ScoreboardModel, DatagridItem, Color } from './models/scoreboard.model';
import { finalize } from 'rxjs/operators';
import { AddEditScoreboardItemComponent } from './add-edit-scoreboard-item/add-edit-scoreboard-item.component';
import { DirectionEnum } from '../../../../shared/models/enums/direction.enum';
import { Utilities } from '../../../../services/utilities';
import { Router } from '@angular/router';
import { LoaderService } from '../../../../components/loader/loader.service';

@Component({
  selector: 'app-scoreboard',
  templateUrl: './scoreboard.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ScoreboardComponent implements OnInit {
  @ViewChild('addEditScoreboardItem', { static: true }) addEditScoreboardItem: AddEditScoreboardItemComponent;
  public loading: boolean = false;
  public scoreboardModel: ScoreboardModel;
  public colorEnum = Color;
  public directionEnum = DirectionEnum;

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';
  public objectID: number;

  constructor(
    private _scoreboardService: ScoreboardService,
    private _toastr: ToastrService,
    private _utilities: Utilities,
    private _router: Router,
    private loader: LoaderService,
  ) {
    this.getScoreboard();
  }

  ngOnInit() {
  }

  private getScoreboard() {
    this.loader.show();
    this._scoreboardService.getScoreboard().pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.scoreboardModel = response;
    }, error => {
      this._toastr.error('Error while getting Scoreboard');
      throw error;
    });
  }

  public movePosition(item: DatagridItem, direction: DirectionEnum) {
    if (direction === DirectionEnum.Previous
      && this.scoreboardModel.datagrid[0].QueryID === item.QueryID) {
      return;
    } else if (direction === DirectionEnum.Next
      && this.scoreboardModel.datagrid[this.scoreboardModel.datagrid.length - 1].QueryID === item.QueryID) {
      return;
    }

    const currentPosition: number =
      this._utilities.getElementPositionInArray(this.scoreboardModel.datagrid, 'QueryID', item.QueryID) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;

    const data = {
      Data: {
        QueryID: item.QueryID,
        Scoreboard: item.Description.ScoreBoardID,
        OrderNumber: desiredPosition
      }
    };

    this._scoreboardService.updateScoreboardItemOrder(data).subscribe(response => {
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
        this.getScoreboard();
      } else if (response && response.Success === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while changing Order');
      throw error;
    });
  }

  public add() {
    this.addEditScoreboardItem.show(this.scoreboardModel.ScoreBoardFileterDetails,
      this.scoreboardModel.ScoreBoardSecondaryFileterDetails, null, null, this.scoreboardModel.CompanyTypeGroup, 
      this.scoreboardModel.datagrid.length > 0 ? this.scoreboardModel.datagrid[0].Description.ScoreBoardID : null);
  }

  public edit(item: DatagridItem) {
    this._scoreboardService.getScoreboardItem(item.QueryID.toString()).subscribe(scoreboardItem => {
      this.addEditScoreboardItem.show(
        this.scoreboardModel.ScoreBoardFileterDetails,
        this.scoreboardModel.ScoreBoardSecondaryFileterDetails,
        item,
        scoreboardItem,
        this.scoreboardModel.CompanyTypeGroup);
    }, error => {
      this._toastr.error('Error while getting Scoreboard Item');
      throw error;
    });
  }

  public saveScoreboardItem(event: any) {

    var companyTypeGroup = "";

    if (event.form.companyTypeGroup != "0")
      companyTypeGroup = event.form.companyTypeGroup;

    const data: any = {
      Data: {
        Method: event.method,
        QueryID: event.queryId,
        QueryName: event.form.name,
        Description: event.form.description,
        ScoreboardID: event.scoreboardId,
        ObjectType: event.form.object,
        FilterType: event.form.filterBy,
        FilterTypeSec: event.form.secondaryFilterBy,
        FilterValueSec: event.form.secondaryCompareValue,
        FilterLogic: event.form.filterLogic,
        CompareTypeSec: event.form.secondaryCompare,
        PointValue: event.form.pointValue,
        UseSecondaryFilter: event.form.secondaryFilter ? event.form.secondaryFilter : '',
        CompanyTypeGroup: companyTypeGroup
      }
    };

    if (event.form.filterBy !== 'All') {
      data.Data.FilterValue = event.form.compareValue;
      data.Data.CompareType = event.form.compare;
    }

    this._scoreboardService.saveScoreboardItem(data).subscribe(response => {
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
        this.getScoreboard();
        this.addEditScoreboardItem.close();
      } else if (response && response.Success === false) {
        this._toastr.error(response.Message);
      } else {
        this._toastr.error('Error while saving Scoreboard Item');
      }
    }, error => {
      this._toastr.error('Error while saving Scoreboard Item');
      throw error;
    });

  }

  public delete(item: DatagridItem) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Scoreboard Item ${item.Description.Title}?`;
    this.confirmationMessageHeader = `Delete Scoreboard Item`;
    this.confirmationId = item.QueryID.toString();
    this.confirmationType = 'Delete';
    this.objectID = item.QueryID;
  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDelete(id);
        break;
    }
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  private confirmDelete(id) {
    const data = {
      Data: {
        QueryId: id
      }
    };

    this._scoreboardService.deleteScoreboardItem(data).subscribe(response => {
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
        this.scoreboardModel.datagrid = this.scoreboardModel.datagrid.filter(i => i.QueryID !== Number(id));
        this.closeConfirmation();
      } else if (response && response.Success === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while deleting Scoreboard Item');
      throw error;
    });
  }

  public redirectToObjectList(objectType: string, queryString: string) {
    if (!queryString) {
      this._toastr.error('Error while redirecting');
      return;
    }

    queryString = `?${queryString.slice(1)}`;    
    const url = this._utilities.getURL(objectType) + queryString;

    this._router.navigateByUrl(url);
  }

}

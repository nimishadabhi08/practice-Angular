import { Component, OnInit } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { IssuesStateService } from '../../../services/issues-state.service';
import { TimeHistoryItem } from '../../../models/time-history-item';
import { TimeHistoryEditComponent } from '../../../components/time-history-edit/time-history-edit.component';
import { TimeTrackerDataService } from '../../../services/time-tracker-data.service';
import { TimeUtilsService } from '../../../services/time-utils.service';

@Component({
  selector: 'app-time-history',
  templateUrl: './time-history.component.html',
  styleUrls: ['./time-history.component.scss']
})
export class TimeHistoryComponent implements OnInit {

  public timeHistory$: BehaviorSubject<TimeHistoryItem[]>;

  constructor(
    public timeUtil: TimeUtilsService,
    private _issuesStateService: IssuesStateService,
    private _timeTrackerDataService: TimeTrackerDataService
  ) { }

  ngOnInit() {
    this.timeHistory$ = this._issuesStateService.timeHistory$;
  }

  updateTime($event, record: TimeHistoryItem, editArea: TimeHistoryEditComponent) {
    editArea.disableForm();

    const startTime = new Date($event.startTime);
    const endTime = new Date($event.endTime);

    this._timeTrackerDataService.updateTime({
      timeID: record.TimeID,
      startTime: startTime.toLocaleTimeString(),
      endTime: endTime.toLocaleTimeString()
    }).subscribe(() => {
      record.StartTime = startTime.toLocaleString();
      record.EndTime = endTime.toLocaleString();
      editArea.hide();
    });
  }


  deleteTimeRecord(record: TimeHistoryItem) {
    const timeId = record.TimeID;

    this._timeTrackerDataService.deleteTime(timeId)
      .subscribe(() => {
        const value = this.timeHistory$.value;

        value.splice(value.findIndex(t => t.TimeID === timeId), 1);

        this.timeHistory$.next(value);
      });
  }

  public trackBy(item: TimeHistoryItem) {
    return item.ID;
  }

}

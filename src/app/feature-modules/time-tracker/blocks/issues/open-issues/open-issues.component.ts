import { Component, OnInit } from '@angular/core';
import { IssuesStateService } from '../../../services/issues-state.service';
import { BehaviorSubject } from 'rxjs';
import { TrackerIssueItem } from '../../../models/tracker-issue-item';
import { SelectListItem } from '../../../models/select-list-item';
import { CreateIssueFormDataService } from '../../../services/create-issue-form-data.service';
import { TimeTrackerDataService } from '../../../services/time-tracker-data.service';
import { TextAreaEditComponent } from '../../../components/text-area-edit/text-area-edit.component';
import { SelectItem } from 'primeng/api';
import { SelectOptions } from '../../../../../components/ng-select/ng-select.models';

@Component({
  selector: 'app-open-issues',
  templateUrl: './open-issues.component.html',
  styleUrls: ['./open-issues.component.scss']
})
export class OpenIssuesComponent implements OnInit {

  public issuesList$: BehaviorSubject<TrackerIssueItem[]>;

  public statuses$: BehaviorSubject<SelectListItem[]>;

  public select2Options: SelectOptions = {
    theme: 'bootstrap'
  };

  constructor(
    private _issuesStateService: IssuesStateService,
    private _createIssueFormDataService: CreateIssueFormDataService,
    private _timeTrackerData: TimeTrackerDataService
  ) { }

  ngOnInit() {
    this.issuesList$ = this._issuesStateService.openIssues$;
    this.statuses$ = this._createIssueFormDataService.statuses$;

    this.statuses$.subscribe((l) => console.log(l))
  }

  switchTrackingState(record: TrackerIssueItem, start: boolean) {
    record.status = start;
    
    this._issuesStateService.updateTrackingState$.next({
      id: record.id,
      start: start
    });
  }

  closeIssue(record: TrackerIssueItem) {
    this._issuesStateService.closeIssueRequest$.next({
      id: record.id
    });
  }

  changeIssueStatus(record: TrackerIssueItem, statusItem: SelectItem) {
    this._timeTrackerData.updateIssueStatus({
      ID: record.id,
      statusID: statusItem.value
    })
      .subscribe(() => {

      });
  }

  addNote(note: {value: string}, record: TrackerIssueItem, editArea: TextAreaEditComponent) {
   // editArea.disableForm();
   
   const body: any = new URLSearchParams();
   body.set('id',  record.id);
   body.set('deviceID', "0");
   body.set('note',  note.value);
   this._timeTrackerData.addNoteToIssue(
      {
        id:record.id,
        note: note.value,
        DeviceID: "0"
      }
    )
      .subscribe(() => {
        editArea.cancel();
        record.statusdetails = note.value;
        this._issuesStateService.timeFilter$.next();
      });
  }

  
  public trackBy(item: TrackerIssueItem) {
    return item.id;
  }

}

import { Component, OnInit } from '@angular/core';
import { IssueTrackingRequest } from './../../../models/issue-tracking-request';
import { CreateIssueFormDataService } from '../../../services/create-issue-form-data.service';
import { TimeTrackerDataService } from './../../../services/time-tracker-data.service';
import { SelectListItem } from '../../../models/select-list-item';
import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { BehaviorSubject } from 'rxjs';
import { IssuesStateService } from '../../../services/issues-state.service';
import { SelectOptions } from '../../../../../components/ng-select/ng-select.models';
declare let moment: any;

@Component({
  selector: 'app-issue-form',
  templateUrl: './issue-form.component.html',
  styleUrls: ['./issue-form.component.scss']
})
export class IssueFormComponent implements OnInit {

  public issueForm = new UntypedFormGroup({
    ClientID: new UntypedFormControl(null, [Validators.required]),
    General: new UntypedFormControl('', [Validators.required]),
    EndDate: new UntypedFormControl(new Date(), [Validators.required]),
    StartDate: new UntypedFormControl(new Date(), [Validators.required]),
    UserID: new UntypedFormControl(null, [Validators.required]),
    StatusID: new UntypedFormControl(null, [Validators.required]),
    TrackTime: new UntypedFormControl(true, [Validators.required]),
  });

  public engineers$: BehaviorSubject<any>;

  public statuses$: BehaviorSubject<SelectListItem[]>;

  public select2Options: SelectOptions = {
    theme: 'bootstrap'
  };

  public formActive: boolean;
  public selectedValue;


  constructor(
    private _createIssueFormDataService: CreateIssueFormDataService,
    private _timeTrackerDataService: TimeTrackerDataService,
    private _issuesStateService: IssuesStateService,    
  ) { }

  ngOnInit() {
    this.engineers$ = this._createIssueFormDataService.engineers$;
    this.statuses$ = this._createIssueFormDataService.statuses$;
  }

  getDefaultValue(val) {
    if (!this.selectedValue) {
      const engineers = val.getValue();
  
      const value = engineers.filter(x => x.id == JSON.parse(localStorage.getItem('current_user')).UserID)[0];
      if (value) {
        this.selectedValue = value['id'];
        this.issueForm.controls.UserID.setValue(this.selectedValue)
      }
    }
    return this.selectedValue;
  }

  formatDate(date) {
    var d = new Date(date),
        month = '' + (d.getMonth() + 1),
        day = '' + d.getDate(),
        hours = '' + d.getHours(),
        minutes = ''+d.getMinutes(),
        seconds = ''+d.getSeconds(),
        year = d.getFullYear();

    if (month.length < 2) 
        month = '0' + month;
    if (day.length < 2) 
        day = '0' + day;

    return [year, month, day].join('-') + "T"+[hours,minutes,seconds].join(':');
}
  public submitIssue() {
    const issueData: IssueTrackingRequest = this.issueForm.value;

    issueData.Time = moment(issueData.Time).format('Y-mm-dd hh:mm:ss');
    issueData.TrackTime = issueData.TrackTime ? 'on' : 'off';    
    issueData.Time = this.formatDate(this.issueForm.controls.EndDate.value);//this.issueForm.controls.EndDate.value.getDate() + this.issueForm.controls.EndDate.value.getHours() + ":" +this.issueForm.controls.EndDate.value.getMinutes().toString() + ":" +this.issueForm.controls.EndDate.value.getSeconds().toString();
    this.formActive = false;

    this._timeTrackerDataService.postIssue(issueData)
      .subscribe(() => {
        this.issueForm.controls.General.reset();
        this._issuesStateService.updateIssuesList$.next();
        this._issuesStateService.updateOpenIssuesState$.next();
        
      }, () => {
        this.formActive = true;
      });
  }

  changeValue(val) {
    this.issueForm.controls.UserID.setValue(val);
  }

}

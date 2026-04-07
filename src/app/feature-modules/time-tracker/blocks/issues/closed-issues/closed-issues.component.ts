import { Component, OnInit } from '@angular/core';
import { IssuesStateService } from '../../../services/issues-state.service';
import { BehaviorSubject } from 'rxjs';
import { ClosedTrackerIssueItem } from '../../../models/closed-tracker-issue-item';

@Component({
  selector: 'app-closed-issues',
  templateUrl: './closed-issues.component.html',
  styleUrls: ['./closed-issues.component.scss']
})
export class ClosedIssuesComponent implements OnInit {

  public issuesList$: BehaviorSubject<ClosedTrackerIssueItem[]>;

  constructor(
    private _issuesStateService: IssuesStateService
  ) { }

  ngOnInit() {
    this.issuesList$ = this._issuesStateService.closedIssues$;
  }

  public trackBy(item: ClosedTrackerIssueItem) {
    return item.ID;
  }
  
}

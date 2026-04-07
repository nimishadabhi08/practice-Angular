import { Component, OnInit } from '@angular/core';
import { IssuesStateService } from './../../../../services/issues-state.service';

@Component({
  selector: 'app-issues',
  templateUrl: './issues.component.html',
  styleUrls: ['./issues.component.scss']
})
export class IssuesComponent implements OnInit {

  constructor(
    private _issuesStateService: IssuesStateService,
  ) { }

  ngOnInit() {
    this._issuesStateService.updateIssuesList$.next();
  }

}

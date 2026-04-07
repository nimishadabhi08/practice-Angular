import { Component, OnInit } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { IssuesStateService } from '../../services/issues-state.service';
import { NoteHistoryItem } from '../../models/note-history-item';

@Component({
  selector: 'app-work-history',
  templateUrl: './work-history.component.html',
  styleUrls: ['./work-history.component.scss']
})
export class WorkHistoryComponent implements OnInit {

  public notes$: BehaviorSubject<NoteHistoryItem[]>;

  constructor(
    private _issuesStateService: IssuesStateService
  ) { }

  ngOnInit() {
    this.notes$ = this._issuesStateService.notes$;
  }

}

import { Component, OnInit } from '@angular/core';
import { IssuesStateService } from '../../../services/issues-state.service';
import { BehaviorSubject } from 'rxjs';
import { TimeTotalItem } from '../../../models/time-total-item';
import { TimeUtilsService } from '../../../services/time-utils.service';

@Component({
  selector: 'app-time-totals',
  templateUrl: './time-totals.component.html',
  styleUrls: ['./time-totals.component.scss']
})
export class TimeTotalsComponent implements OnInit {

  public timeTotals$: BehaviorSubject<TimeTotalItem[]>;

  constructor(
    public timeUtil: TimeUtilsService,
    private _issuesStateService: IssuesStateService
  ) { }

  ngOnInit() {
    this.timeTotals$ = this._issuesStateService.timeTotals$;
  }

  public trackBy(item: TimeTotalItem) {
    return item.clientid;
  }

}

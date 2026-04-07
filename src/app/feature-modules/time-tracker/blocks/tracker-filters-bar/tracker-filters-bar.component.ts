import { Component, OnInit, ViewChild } from '@angular/core';
import { IssuesStateService } from '../../services/issues-state.service';
import { Subject } from 'rxjs';
import { NKDatetime } from '../../../../components/ng2-datetime';
import { DateFormatService } from '../../../../services/date-format.service';

@Component({
  selector: 'app-tracker-filters-bar',
  templateUrl: './tracker-filters-bar.component.html',
  styleUrls: ['./tracker-filters-bar.component.scss']
})
export class TrackerFiltersBarComponent implements OnInit {

  @ViewChild('picker', { static: true }) picker: NKDatetime;

  public timeFilter$: Subject<Date>;
  public dateFormatForNg2Datetime: string;

  constructor(
    private _issuesStateService: IssuesStateService,
    private _dateFormatService: DateFormatService
  ) { 
    this.getDateTimeFormat();
  }

  ngOnInit() {
    this.timeFilter$ = this._issuesStateService.timeFilter$;    
  }

  setDate(date: string) {
    this.timeFilter$.next(date ? new Date(date) : new Date());
  }

  changeDayValue(picker: NKDatetime, days: number) {
    const date = new Date(picker.date);

    date.setDate(date.getDate() + days);

    this.timeFilter$.next(date);
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();        
      });
  }
}

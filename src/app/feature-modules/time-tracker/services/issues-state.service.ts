import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject, forkJoin, of } from 'rxjs';
import { TimeTrackerDataService } from './time-tracker-data.service';
import { switchMap, tap, concatMap, map, debounceTime } from 'rxjs/operators';
import { TrackerIssueItem } from '../models/tracker-issue-item';
import { TrackingRequest } from '../models/tracking-request';
import { ClosedTrackerIssueItem } from '../models/closed-tracker-issue-item';
import { TimeFilter } from '../models/time-filter';
import { TimeTotalItem } from '../models/time-total-item';
import { TimeHistoryItem } from '../models/time-history-item';
import * as moment from 'moment';
import { NoteHistoryItem } from '../models/note-history-item';

@Injectable({
  providedIn: 'root'
})
export class IssuesStateService {

  // Filters
  public timeFilter$ = new Subject<Date>();

  // DATA Keepers
  public openIssues$ = new BehaviorSubject<TrackerIssueItem[]>([]);

  public closedIssues$ = new BehaviorSubject<ClosedTrackerIssueItem[]>([]);

  public timeTotals$ = new BehaviorSubject<TimeTotalItem[]>([]);

  public timeHistory$ = new BehaviorSubject<TimeHistoryItem[]>([]);

  public notes$ = new BehaviorSubject<NoteHistoryItem[]>([]);

  // Requests initializers
  public updateIssuesList$ = new Subject<void>();

  public updateOpenIssuesState$ = new BehaviorSubject<void>(null);

  public updateClosedIssuesState$ = new BehaviorSubject<void>(null);

  public timeTotalsRequest$ = new BehaviorSubject<void>(null);

  public updateTrackingState$ = new Subject<{ id: number, start: boolean, request?: TrackingRequest }>();

  public closeIssueRequest$ = new Subject<{ id: number, request?: TrackingRequest }>();

  public timeHistoryRequest$ = new BehaviorSubject<void>(null);

  public notesRequest$ = new BehaviorSubject<void>(null);

  private dateFilter = new Date();

  // Requests handlers
  private _openIssuesRequest$ = this.updateOpenIssuesState$
    .pipe(
      switchMap(() => this._timeTrackerDataService.getOpenIssues()),
      tap(response => {
        this.openIssues$.next(response);
      })
    );

  private _closedIssuesRequest$ = this.updateClosedIssuesState$
    .pipe(
      switchMap(() => this._timeTrackerDataService.getClosedIssues()),
      tap(response => {
        this.closedIssues$.next(response);
      })
    );

  private _timeTotalsRequest$ = this.timeTotalsRequest$
    .pipe(
      switchMap(() => this._timeTrackerDataService.getTimesTotals(
        new TimeFilter(this.dateFilters.startDate, this.dateFilters.endDate)
      )),
      tap(response => {
        this.timeTotals$.next(response);
      })
    );

  private _timeHistoryRequest$ = this.timeHistoryRequest$
    .pipe(
      switchMap(() => this._timeTrackerDataService.getTimeHistory(
        new TimeFilter(this.dateFilters.startDate, this.dateFilters.endDate)
      )),
      tap(response => {
        this.timeHistory$.next(response);
      })
    );

  private _notesRequest$ = this.notesRequest$
    .pipe(
      switchMap(() => this._timeTrackerDataService.getNotes(
        new TimeFilter(this.dateFilters.startDate, this.dateFilters.endDate)
      )),
      tap(response => {
        this.notes$.next(response);
      })
    );

  constructor(
    private _timeTrackerDataService: TimeTrackerDataService
  ) {

    this.updateIssuesList$
      .pipe(
        switchMap(() => this._openIssuesRequest$),
        switchMap(() => this._closedIssuesRequest$),
      )
      .subscribe(() => {

      });

    this.timeFilter$
      .pipe(
        tap(date => this.dateFilter = date),
        debounceTime(500),
        switchMap(() => this._timeTotalsRequest$),
        switchMap(() => this._timeHistoryRequest$),
        switchMap(() => this._notesRequest$)
      )
      .subscribe(() => {

      });

    this.updateTrackingState$
      .pipe(
        map((state) => this._addTaskStateRequest(state)),
        concatMap(
          (state) => state.start ?
            this._timeTrackerDataService.startTracking(state.request) :
            this._timeTrackerDataService.stopTracking(state.request)
        )
      ).subscribe(() => {
        this.timeFilter$.next();
      });

    this.closeIssueRequest$
      .pipe(
        map((state) => this._addTaskStateRequest(state)),
        concatMap((state) => forkJoin(
          of(state),
          this._timeTrackerDataService.closeTask(state.request)
        ))
      )
      .subscribe(([state]) => {
        const openIssues = this.openIssues$.value;

        openIssues.splice(openIssues.findIndex(issue => issue.id == state.id), 1);

        this.updateClosedIssuesState$.next();
        this.timeFilter$.next();
      });

  }

  private _addTaskStateRequest(state: { id: number, request?: TrackingRequest, start?: boolean }) {
    state.request = new TrackingRequest(
      state.id,
      new Date().getTimezoneOffset()
    );

    return state;
  }

  get dateFilters() {
    const date = moment(this.dateFilter).format('MM/DD/Y');

    return {
      startDate: date,
      endDate: date
    }
  }

}

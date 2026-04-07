import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { IssueTrackingRequest } from '../models/issue-tracking-request';
import { Observable } from 'rxjs';
import { TrackerIssueItem } from '../models/tracker-issue-item';
import { FormDataFromJson } from '../classes/form-data-from-json';
import { TrackingRequest } from '../models/tracking-request';
import { ClosedTrackerIssueItem } from '../models/closed-tracker-issue-item';
import { TimeFilter } from '../models/time-filter';
import { TimeTotalItem } from '../models/time-total-item';
import { TimeHistoryItem } from '../models/time-history-item';
import { IssueStatusRequest } from '../models/issue-status-request';
import { IssueNoteDetailsRequest } from '../models/issue-note-details-request';
import { NoteHistoryItem } from '../models/note-history-item';
import { EditTimeRequest } from '../models/edit-time-request';
import { AppConfig } from './../../../../app/app.config';

@Injectable({
  providedIn: 'root'
})
export class TimeTrackerDataService {

  private readonly API_URL = this._config.config.apiURL;

  constructor(
    private _http: HttpClient,
    private _config: AppConfig
  ) { }

  public postIssue(request): Observable<any> {
    let body = new HttpParams();
    body = body.set('ClientID', request.ClientID);
    body = body.set('General', request.General);
    body = body.set('StatusID', request.StatusID);
    body = body.set('Time', request.Time);
    body = body.set('TrackTime', request.TrackTime);
    body = body.set('UserID', request.UserID);

    

    return this._http.post(this.API_URL + '/tt/?rID=AddNew', body, {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    });
  }

  public startTracking(request: TrackingRequest): Observable<any> {
    return this._http.get(this.API_URL + '/tt/?rID=Open', { params: { ...request } });
  }

  public stopTracking(request: TrackingRequest): Observable<any> {
    return this._http.get(this.API_URL + '/tt/?rID=Stop', { params: { ...request } });
  }

  public closeTask(request: TrackingRequest): Observable<any> {
    return this._http.get(this.API_URL + '/tt/?rID=Close', { params: { ...request } });
  }

  public getOpenIssues(): Observable<TrackerIssueItem[]> {
    return this._http.get<TrackerIssueItem[]>(this.API_URL + '/tt/?rID=ListTasks');
  }

  public getClosedIssues(): Observable<ClosedTrackerIssueItem[]> {
    return this._http.get<ClosedTrackerIssueItem[]>(this.API_URL + '/tt/?rID=ListClosed');
  }

  public getTimesTotals(filter: TimeFilter): Observable<TimeTotalItem[]> {
    return this._http.get<TimeTotalItem[]>(this.API_URL + '/tt/?rID=ListTimeTotals', { params: { ...filter } });
  }

  public getTimeHistory(filter: TimeFilter): Observable<TimeHistoryItem[]> {
    return this._http.get<TimeHistoryItem[]>(this.API_URL + '/tt/?rID=ListTimeHistory', { params: { ...filter } });
  }

  public getNotes(filter: TimeFilter): Observable<NoteHistoryItem[]> {
    return this._http.get<NoteHistoryItem[]>(this.API_URL + '/tt/?rID=ListNotes', { params: { ...filter } });
  }

  public updateIssueStatus(request: IssueStatusRequest): Observable<any> {
    return this._http.get(this.API_URL + '/tt/?rID=UpdateStatus', {
      params: {
        ID: request.ID.toString(),
        statusID: request.statusID.toString()
      }
    });
  }

  public addNoteToIssue(request): Observable<any> {    
    let body = new HttpParams();
    body = body.set('id', request.id);
    body = body.set('DeviceID', "0");
    body = body.set('note', request.note);        

    return this._http.post(this.API_URL + '/tt/?rID=SubmitNote', body, {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    });
  }

  public updateTime(request: EditTimeRequest): Observable<any> {
    let body = new HttpParams();     
    body = body.set('timeID', request.timeID.toString());
    body = body.set('startTime', request.startTime);
    body = body.set('endTime', request.endTime);        

    return this._http.post(this.API_URL + '/tt/?rID=EditTime', body, {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    });    
  }

  public deleteTime(timeID: number): Observable<any> {
    return this._http.get(this.API_URL + '/tt/?rID=DeleteTime', {
      params: {
        timeID: timeID.toString()
      }
    });
  }

}

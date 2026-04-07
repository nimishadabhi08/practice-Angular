import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../services/http-status-code.enum';
import { AppConfig } from '../app.config';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { NotesVM } from './notes/notes.model';

@Injectable()
export class DashboardService {
  private readonly API_URL = this._config.config.apiURL;
  config: any;

  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
    public router: Router) {
    this.config = _config.getConfig();
  }

  getNotes(showAll: boolean = false): Observable<NotesVM[]> {
    var endpoint = `${this.API_URL}${'/dashboard/?rID=GetGlobalNotes'}`;
    if (showAll) {
      endpoint = endpoint + "&all=1";
    }
    return this.http.get<NotesVM[]>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPopupNotes(): Observable<NotesVM[]> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=GetAllGlobalNotesPopup'}`;
    return this.http.get<NotesVM[]>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  editNotes(data): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=EditGlobalNote'}`;
    return this.http.post<any>(endpoint, data, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  AddNotes(data): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=AddGlobalNote'}`;
    return this.http.post<any>(endpoint, data, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteNotes(NoteID): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=DeleteGlobalNote'}`;
    return this.http.get<any>(endpoint + '&' + 'id=' + NoteID, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  getCriticalObjects(): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=CriticalObjects'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getUserActivity(UserActivityType, Date, AllUsers): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=UserActivity'}`;

    if (UserActivityType && UserActivityType != "0")
      endpoint += `${'&UserActivityType='}${UserActivityType}`;
    if (Date)
      endpoint += `${'&Date='}${Date}`;

    endpoint += `${'&AllUsers='}${AllUsers}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getRecentActivity(): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=RecentActivity'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getRecentItems(): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=RecentItems'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getHistory(date): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=History'}`;
    if (date)
      endpoint += `${'&Date='}${date}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getExpirations(days: any = "", clientId: any = ""): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=Expirations'}`;
    if (days)
      endpoint = endpoint + "&ExpireDays=" + days;
    if (days)
      endpoint = endpoint + "&ClientID=" + clientId;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getOutOfService(): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=OutOfService'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFollowUp(date, user, clientId = null): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=FollowUps'}`;

    if (date)
      if (user)
        endpoint += `${'&Date='}${date}${'&UserID='}${user}`;
      else
        endpoint += `${'&Date='}${date}${'&UserID='}`;
    else if (user)
      endpoint += `${'&Date='}${'&UserID='}${user}`;
    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTemplates(): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=Templates'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getInteractions(): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=Interactions'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getRecentLogins() {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=RecentLogins'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getChangePassword() {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=PasswordChanges'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
  getScoreboards(): Observable<any> {
    const endpoint = `${this.API_URL}${'/dashboard/?rID=Scoreboard'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getUpdates(): Observable<any> {
    const endpoint = `${this.API_URL}/login/?rID=Updates`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      )
  }

  ackGlobalNote(GlobalNoteID): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=AckGlobalNote'}`;
    endpoint = endpoint + "&GlobalNoteID=" + GlobalNoteID
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getUnusedTypes(): Observable<any> {
    const data = {
      Data: {
        
      }
    };

    const endpoint = `${this.API_URL}${'/admin/views/groupstypes/?rID=UnusedTypes'}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  updateObjectTypeLastModified(): Observable<any> {
    const data = {
      ItemType : "ALL",
      Data: {

      }
    };

    const endpoint = `${this.API_URL}${'/admin/updates/groupstypes/?rID=UpdateObjectTypeLastModified'}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  updateLastAllowGetUnUsedTypesChecked(): Observable<any> {
    const endpoint = `${this.API_URL}${'/menu/?rID=UpdateLastAllowGetUnUsedTypesChecked'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteAllUnUsedTypes(): Observable<any> {
    const data = {
      ItemType: "All",
      Data: {

      }
    };

    const endpoint = `${this.API_URL}${'/delete/?rID=DeleteAllUnUsedObjectType'}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  getloadLogsFeeds() {
    const endpoint = `${this.API_URL}${'/view/logs/?rID=LogsFeed'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

}


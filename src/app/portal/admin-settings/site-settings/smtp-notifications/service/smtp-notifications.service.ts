import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient, HttpParams } from '@angular/common/http';
import {PageEvent} from '@angular/material/paginator';

@Injectable()
export class SmtpNotificationsService {
  private readonly API_URL = this._config.config.p5apiURL;
  private readonly GET_ALL_URL = this.API_URL + '/api/admin/sitesettings/smtp/smtpnotificationsettings';
  private readonly DELETE_NOTIFICATION_URL = this.API_URL + '/api/admin/sitesettings/smtp/deletenotification';
  private readonly SEND_TEST_EMAIL_URL = this._config.config.apiURL + '/admin/updates/sitesettings/?rID=TestSMTP';
  private readonly UPDATE_SETTINGS_URL = this.API_URL + '/api/admin/sitesettings/smtp/savesmtpnotificationsettings';
  private readonly GET_SMTP_LOGS_URL = this.API_URL + '/api/admin/sitesettings/smtp/logs';
  
  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {

  }

  getSmtpNotifications(): Observable<any> {
    return this.http.get<any>(this.GET_ALL_URL) //, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteNotification(data: any): Observable<any> {
    return this.http.post<any>(this.DELETE_NOTIFICATION_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  sendTestEmail(data): Observable<any> {
    return this.http.post<any>(this.SEND_TEST_EMAIL_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateSettings(data): Observable<any> {
    return this.http.post<any>(this.UPDATE_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  getSmtpLogs(): Observable<any> {
    return this.http.get<any>(this.GET_SMTP_LOGS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
}

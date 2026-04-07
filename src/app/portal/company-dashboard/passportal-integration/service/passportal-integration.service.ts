import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import HttpStatusCode from '../../../../services/http-status-code.enum';
import { User } from '../../../../login/login.model';
import { AppConfig } from '../../../../app.config';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';

@Injectable({
  providedIn: 'root'
})
export class PassportalIntegrationService {

  config: any;

  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router, private storageManager: LocalStoreManager) {
    this.config = _config.getConfig();
  }

  private readonly API_URL = this._config.config.apiURL;

  getPassportalMSPCustomerIntegrationSettings(clientID:string): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=PassportalMSPCustomerIntegrationSettings`;
    if (clientID)
      endpoint += `&ClientID=${clientID}`;

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updatePassportalMSPCustomerSettings(data): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=PassportalMSPCustomerIntegrationSettingsUpdate`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkCompany(data): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=PassportalCheckCompany`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  resyncPasswords(data): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=PassportalMSPCustomerCredentialsResync`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }



  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}


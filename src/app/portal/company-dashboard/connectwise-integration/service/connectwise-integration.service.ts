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
export class ConnectwiseIntegrationService {

  config: any;
  private readonly RESYNC_COMPANY_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseResyncCompany';
  private readonly RESYNC_COMPANY_ITEM_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseResyncCompanyItem';

  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router, private storageManager: LocalStoreManager) {
    this.config = _config.getConfig();
  }

  private readonly API_URL = this._config.config.apiURL;
  getConnectwiseCustomerImportSettings(clientID: string, foreignClientName:string): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=ConnectwiseCustomerImportSettings`;
    if (clientID)
      endpoint += `&ClientID=${clientID}`;
    if (foreignClientName)
      endpoint += `&ForeignClientName=${foreignClientName}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updatePassportalMSPCustomerSettings(data): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=ConnectwisetCustomerImportSettingsUpdate`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  resyncPasswords(foreignClientID): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=ConnectwiseResyncCompany`;
    if (foreignClientID)
      endpoint += `&ForeignClientID=${foreignClientID}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getResyncCompany(foreignClientID): Observable<any> {
    return this.http.get<any>(this.RESYNC_COMPANY_URL + "&ForeignClientID=" + foreignClientID)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  resyncCompanyItem(data): Observable<any> {
    const endpoint = `${this.RESYNC_COMPANY_ITEM_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getCWImportConfigurationsText(clientID): Observable<any> {
    let endpoint = `${this.API_URL}/admin/integrations/?rID=ConnectwiseCustomerImportConfigurationSettings`;
    if (clientID)
      endpoint += `&ClientID=${clientID}`;

    endpoint += `&CType=&CStatus`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  ConnectwiseCustomerImportConfigurations(data, clientID): Observable<any> {
    let endpoint = `${this.API_URL}/admin/integrations/?rID=ConnectwiseCustomerImportConfigurations`;
    if (clientID)
      endpoint += `&ClientID=${clientID}`;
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


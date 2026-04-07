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
export class AutoTaskService {

  config: any;

  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router, private storageManager: LocalStoreManager) {
    this.config = _config.getConfig();
  }

  private readonly API_URL = this._config.config.apiURL;

    getAutotaskCustomerConfigurationSettings(clienID: string) {
        let endpoint = `${this.API_URL}/admin/Integrations/?rID=AutotaskCustomerConfigurationSettings`;
          if (clienID)
            endpoint += `&ClientID=${clienID}`;
          return this.http.get<any>(endpoint)
        .pipe(
          catchError(err => {
            return throwError(err);
          })
        );
    }

  autotasktCustomerConfigurationSettingsUpdate(data): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=AutotasktCustomerConfigurationSettingsUpdate`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  
  resyncPasswords(foreignClientID): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=AutotaskResyncCompany`;
    if (foreignClientID)
      endpoint += `&ForeignClientID=${foreignClientID}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
  AutotaskResyncCompanyItem(ItemType, ItemID, data): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=AutotaskResyncCompanyItem`;
    if (ItemType)
      endpoint += `&ItemType=${ItemType}`;
    if (ItemType)
      endpoint += `&ItemID=${ItemID}`;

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


  autotaskImportCustomerConfigurationSettings(ClientID): Observable<any> {
    let endpoint = `${this.API_URL}/admin/integrations/?rID=AutotaskImportCustomerConfigurationSettings`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    endpoint += `&CFilter=`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  autotasktCustomerImportConfigurations(data): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=AutotaskCustomerImportConfigurations`;
    
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  fieldMapping(ClientID): Observable<any> {
    let endpoint = `${this.API_URL}/admin/integrations/?rID=AutotaskImportCustomerFieldMappings`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    endpoint += `&CFilter=`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  autotaskMapUpdate(data): Observable<any> {
    let endpoint = `${this.API_URL}/admin/Integrations/?rID=AutotasktCustomerConfigurationMapUpdate`;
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


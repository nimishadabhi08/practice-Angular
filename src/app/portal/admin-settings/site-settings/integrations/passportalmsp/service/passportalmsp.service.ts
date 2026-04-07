import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { PassPortalCustomersRaw } from '../models/response/passportal-customers';

@Injectable()
export class PassPortalMSPService {
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PassportalMSPSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SavePassportalMSP';
  private readonly SAVE_USER_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SaveUserPassportalMSP';
  private readonly VERIFY_PUSH_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PassportalMSPVerifyPush';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestPassportalMSP';
  private readonly GET_IMPORT_CUSTOMER_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PassportalMSPImportCustomerSettings';
  private readonly DISPLAY_CUSTOMERS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PassportalMSPDisplayCustomers';
  private readonly IMPORT_CUSTOMER_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PassportalMSPImportCustomer';
  private readonly CREDENTIALS_RESYNC_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PassportalMSPCredentialsResync';
  private readonly GET_PASSPORTAL_CUSTOMERS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PassportalMSPDisplayCustomersRaw';

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient) { 
  }

  getSetting(): Observable<any> {
    return this.http.get<any>(this.GET_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  getPassportalMSPImportCustomerSettings(): Observable<any> {
    return this.http.get<any>(this.GET_IMPORT_CUSTOMER_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testSetting(data): Observable<any> {
    const endpoint = `${this.TEST_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  save(data,isTest): Observable<any> {
    if (isTest) {
      const endpoint = `${this.TEST_SETTING_URL}`;
      return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
        .pipe(
          catchError(err => {
            return throwError(err);
          })
        );
    }
    else {
      const endpoint = `${this.SAVE_URL}`;
      return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
        .pipe(
          catchError(err => {
            return throwError(err);
          })
        );
    }
  }

  saveUserPP(data): Observable<any> {
    const endpoint = `${this.SAVE_USER_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  verifyPush(data): Observable<any> {
    const endpoint = `${this.VERIFY_PUSH_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getPassPortalCustomersRaw(): Observable<PassPortalCustomersRaw> {
    return this.http.get<PassPortalCustomersRaw>(this.GET_PASSPORTAL_CUSTOMERS_URL);
  }

  importCustomers(data): Observable<any> {
    const endpoint = `${this.IMPORT_CUSTOMER_URL  }`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  credentialsResync(clientID): Observable<any> {
    const endpoint = `${this.CREDENTIALS_RESYNC_URL}`;
    const data = {
      Data: {
        ClientID: clientID
      }
    };
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  getPPCustomersForSync(syncPasswords): Observable<any> {
    let endpoint = `${this._config.config.apiURL}/admin/Integrations/?rID=GetPPCustomersForSync`;
    if (syncPasswords == true)
      endpoint = endpoint + "&SyncPasswords=1";
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPpTokenPrompt() {
    let endpoint = `${this._config.config.apiURL}/credentials/?rID=PpTokenPrompt`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  reSyncCustomer(clientID, PPForeignClientID, SyncPasswords): Observable<any> {
    let endpoint = `${this._config.config.apiURL}/admin/Integrations/?rID=SyncPassportalMSPCustomer`;
    const data = {
      Data: {
        ClientID: clientID,
        PPForeignClientID: PPForeignClientID,
        SyncPasswords: SyncPasswords
      }
    };
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  passportalMSPResyncTabUpdate(data): Observable<any> {
    let endpoint = `${this._config.config.apiURL}/admin/Integrations/?rID=PassportalMSPResyncTabUpdate`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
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
  
}

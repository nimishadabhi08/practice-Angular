import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class AutoTaskService {
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskSettingsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestAutotask';
  private readonly GET_CONFIGURATION_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskConfigurationMappings';
  private readonly GET_ONE_WAY_SYNC_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskOneWaySyncOptions';
  private readonly GET_TWO_WAY_SYNC_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskTwoWaySyncOptions';
  private readonly GET_IMPORT_CUSTOMER_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskImportCustomerSettings';
  private readonly GET_LIVE_LINKS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskLiveLinks';
  private readonly CONFIGURATION_MAPPINGS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskConfigurationMappingsUpdate';
  private readonly SYNC_OPTIONS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskSyncOptionsUpdate';
  private readonly SITE_SYNC_OPTIONS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskSiteOptionsUpdate';
  private readonly LOAD_CUSTOMERS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskLoadCustomers';
  private readonly DISPLAY_CUSTOMERS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskDisplayCustomers';
  private readonly IMPORT_CUSTOMER_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskImportCustomers';
  private readonly GET_CONTACT_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskContactOptions';
  private readonly UPDATE_CONTACT_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskContactOptionsUpdate';
  private readonly GET_SITE_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskSiteOptions';
  private readonly RESYNC_COMPANY_LIST_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskResyncCompanyList';
  private readonly RESYNC_COMPANY_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskResyncCompany';
  private readonly GET_KB_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskKBOptions';
  private readonly RESYNC_COMPANY_ITEM_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskResyncCompanyItem';
  private readonly KB_SYNC_OPTIONS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AutotaskKBOptionsUpdate';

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

  getConfigurationMappings(): Observable<any> {
    return this.http.get<any>(this.GET_CONFIGURATION_MAPPINGS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getOneWaySyncOptions(): Observable<any> {
    return this.http.get<any>(this.GET_ONE_WAY_SYNC_OPTIONS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTwoWaySyncOptions(): Observable<any> {
    return this.http.get<any>(this.GET_TWO_WAY_SYNC_OPTIONS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAutoTaskLiveLinks(): Observable<any> {
    return this.http.get<any>(this.GET_LIVE_LINKS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAutotaskImportCustomerSetting(): Observable<any> {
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

  updateConfigurationMapping(data): Observable<any> {
    const endpoint = `${this.CONFIGURATION_MAPPINGS_UPDATE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateSyncOptions(data): Observable<any> {
    const endpoint = `${this.SYNC_OPTIONS_UPDATE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateSiteSyncOptions(data): Observable<any> {
    const endpoint = `${this.SITE_SYNC_OPTIONS_UPDATE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(data): Observable<any> {
    const endpoint = `${this.SAVE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getCustomers(customerDisplayType): Observable<any> {
    return this.http.get<any>(this.DISPLAY_CUSTOMERS_URL + '&CustomerDisplayType=' + customerDisplayType)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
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


  loadCustomerList(): Observable<any> {
    const endpoint = `${this.LOAD_CUSTOMERS_URL}`;
    const data = {
      Data: {

      }
    };
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getContactOptions(): Observable<any> {
    return this.http.get<any>(this.GET_CONTACT_OPTIONS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateContactOptions(data): Observable<any> {
    const endpoint = `${this.UPDATE_CONTACT_OPTIONS_URL}`;
    
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAutoTaskSiteOptions(): Observable<any> {
    return this.http.get<any>(this.GET_SITE_OPTIONS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  getResyncCompanyList(): Observable<any> {
    return this.http.get<any>(this.RESYNC_COMPANY_LIST_URL)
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

  getKBOptions(): Observable<any> {
    return this.http.get<any>(this.GET_KB_OPTIONS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateKbSyncOptions(data): Observable<any> {
    const endpoint = `${this.KB_SYNC_OPTIONS_UPDATE_URL}`;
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

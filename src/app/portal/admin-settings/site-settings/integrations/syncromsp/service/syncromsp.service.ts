import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class SyncroMSPService {
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPSettingsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestSyncroMSP';
  private readonly IMPORT_CUSTOMER_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPImportCustomerSettings';
  private readonly DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPDeviceTypeMappings';
  private readonly IMPORT_DEVICE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPImportDevices';
  private readonly MAPPED_COMPANIES_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPMappedCompanies';
  private readonly IMPORT_DEVICE_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPImportDevicesSettings';
  private readonly IMPORT_CONTACT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=RepairShoprImportContacts';
  private readonly DEVICE_TYPE_MAPPINGS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPDeviceTypeMappingsUpdate';
  private readonly LOAD_CUSTOMERS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPLoadCustomers';
  private readonly DISPLAY_CUSTOMERS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPDisplayCustomers';
  private readonly IMPORT_CUSTOMER_URL = this._config.config.apiURL + '/admin/Integrations/?rID=SyncroMSPImportCustomers';
  private readonly TOGGLE_DEVICE_SYNC_DELETION_URL = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationSyncDeviceDeletion';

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

  getMappedCompanies(): Observable<any> {
    return this.http.get<any>(this.MAPPED_COMPANIES_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getImportDevicesSettings(): Observable<any> {
    return this.http.get<any>(this.IMPORT_DEVICE_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getImportCustomerSetting(): Observable<any> {
    return this.http.get<any>(this.IMPORT_CUSTOMER_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getDeviceTypeMappings(): Observable<any> {
    return this.http.get<any>(this.DEVICE_TYPE_MAPPINGS_URL)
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

  updateDeviceTypeMappings(data): Observable<any> {
    const endpoint = `${this.DEVICE_TYPE_MAPPINGS_UPDATE_URL}`;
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

  getCustomers(data): Observable<any> {
    const endpoint = `${this.DISPLAY_CUSTOMERS_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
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

  importDevices(ForeignClientID : any): Observable<any> {
    const endpoint = `${this.IMPORT_DEVICE_URL}`;
    const data = {
      ItemType: "SyncroMSP",
      Data: {
        ForeignClientID: ForeignClientID
      }
    };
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

  importContacts(): Observable<any> {
    const endpoint = `${this.IMPORT_CONTACT_URL}`;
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

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  toggleDeviceSyncDeletion(): Observable<any> {
    const endpoint = `${this.TOGGLE_DEVICE_SYNC_DELETION_URL}`;
    const data = {
      ItemType: "Syncro",
      Data: { }
    };
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
  
}

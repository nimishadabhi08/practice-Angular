import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class HarmonyService {
  private readonly GET_SETTING_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/settings';
  private readonly SAVE_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/settingsupdate';
  private readonly TEST_SETTING_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/testharmony';
  private readonly IMPORT_CUSTOMER_SETTING_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/importcustomersettings';
  private readonly DEVICE_TYPE_MAPPINGS_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/devicetypemappings';
  private readonly IMPORT_DEVICE_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/importdevices?ForiegnClientCode=';
  private readonly MAPPED_COMPANIES_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/mappedcustomers';
  private readonly DEVICE_TYPE_MAPPINGS_UPDATE_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/devicetypemappingsupdate';
  private readonly LOAD_CUSTOMERS_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/loadcustomers';
  private readonly DISPLAY_CUSTOMERS_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/displaycustomers';
  private readonly IMPORT_CUSTOMER_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/importcustomers';
  private readonly DEVICE_FIELD_MAPPINGS_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/devicemappingsfields';
  private readonly DEVICE_FIELD_MAPPINGS_UPDATE_URL = this._config.config.p5apiURL + '/api/admin/integrations/harmony/devicemappingsfieldsupdate';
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
    return this.http.post<any>(endpoint + ForeignClientID, {}, this.getRequestHeaders())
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


  getDeviceFieldMappings(): Observable<any> {
    return this.http.get<any>(this.DEVICE_FIELD_MAPPINGS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateDeviceFieldMappings(data): Observable<any> {
    const endpoint = `${this.DEVICE_FIELD_MAPPINGS_UPDATE_URL}`;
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

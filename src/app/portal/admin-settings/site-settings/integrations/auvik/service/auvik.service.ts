import { Injectable } from '@angular/core';
import { catchError, retry } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class AuvikService {
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AuvikSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AuvikSettingsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestAuvik';
  private readonly DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AuvikDeviceTypeMappings';
  private readonly SITE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AuvikSiteMappings';
  private readonly IMPORT_DEVICE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AuvikImportDevices';
  private readonly IMPORT_CONTACT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=BMSImportContacts';
  private readonly DEVICE_TYPE_MAPPINGS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AuvikDeviceTypeMappingsUpdate';
  private readonly DELETE_DEVICE_MAPPING_RULE = this._config.config.apiURL + '/admin/Integrations/?rID=DelMappingRule';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=AuvikSiteMappingsUpdate';
  private readonly UPDATE_SITE_SITE_SYNC = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';
  private readonly IMPORT_DEVICE_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AuvikImportDevicesSettings';
  private readonly MAPPED_COMPANIES_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AuvikMSPMappedCompanies';

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient) { 
  }

  getSetting(): Observable<any> {
    return this.http.get<any>(this.GET_SETTING_URL)
      .pipe(
        retry(3),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getDeviceTypeMappings(): Observable<any> {
    return this.http.get<any>(this.DEVICE_TYPE_MAPPINGS_URL)
      .pipe(
        retry(3),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getImportDevicesSettings(): Observable<any> {
    return this.http.get<any>(this.IMPORT_DEVICE_SETTING_URL)
      .pipe(
        retry(3),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSiteMappings(): Observable<any> {
    return this.http.get<any>(this.SITE_MAPPINGS_URL)
      .pipe(
        retry(3),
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

  getMappedCompanies(): Observable<any> {
    return this.http.get<any>(this.MAPPED_COMPANIES_URL)
      .pipe(
        retry(3),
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

  importDevices(data): Observable<any> {
    const endpoint = `${this.IMPORT_DEVICE_URL}`;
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
      ItemType: "Auvik",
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

  delDeviceMappingRule(ruleID): Observable<any> {
    const endpoint = `${this.DELETE_DEVICE_MAPPING_RULE}`;
    const data = {
      Data: {
        Type: "Device",
        RuleID: ruleID
      }
    };
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public updateSiteMapping(data: any): Observable<any> {
    return this.http.post<any>(this.UPDATE_SITE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateDisableSiteSync(data: any): Observable<any> {
    const endpoint = `${this.UPDATE_SITE_SITE_SYNC}`;    
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }
  
}

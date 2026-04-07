import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class DomotzService {
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=DomotzSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=DomotzSettingsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestDomotz';
  private readonly DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=DomotzDeviceTypeMappings';
  private readonly SITE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=DomotzSiteMappings';
  private readonly IMPORT_DEVICE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=DomotzImportDevices';
  private readonly DEVICE_TYPE_MAPPINGS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=DomotzDeviceTypeMappingsUpdate';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=DomotzSiteMappingsUpdate';
  private readonly UPDATE_SITE_SITE_SYNC = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';
  private readonly SITE_LIST_FOR_IMPORT_DEVICES_URL = this._config.config.apiURL + '/admin/Integrations/?rID=DomotzImportSiteList';
  private readonly IMPORT_DEVICES_BY_SITE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=DomotzImportDevicesBySite';
  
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

  getDeviceTypeMappings(): Observable<any> {
    return this.http.get<any>(this.DEVICE_TYPE_MAPPINGS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSiteMappings(): Observable<any> {
    return this.http.get<any>(this.SITE_MAPPINGS_URL)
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

  importDevices(): Observable<any> {
    const endpoint = `${this.IMPORT_DEVICE_URL}`;
    const data = {
      ItemType: "Domotz",      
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

  importDevicesBySite(ClientID, SiteID, foreignsitecode): Observable<any> {
    const endpoint = `${this.IMPORT_DEVICES_BY_SITE_URL}`;
    const data = {
      Data: {
        ClientID: ClientID,
        SiteID: SiteID,
        foreignsitecode: foreignsitecode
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

  getSiteListForImport(): Observable<any> {
    return this.http.get<any>(this.SITE_LIST_FOR_IMPORT_DEVICES_URL)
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

    public updateDisableSiteSync(data: any): Observable<any> {
    const endpoint = `${this.UPDATE_SITE_SITE_SYNC}`;    
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }
}

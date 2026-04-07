import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class HaloService {

  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaloSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaloSettingsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestHalo';
  private readonly DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaloDeviceTypeMappings';
  private readonly SITE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaloSiteMappings';
  private readonly IMPORT_DEVICE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaloImportDevices';
  private readonly GET_IMPORT_DEVICE_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaloImportDevicesSettings';
  private readonly IMPORT_CONTACT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaloImportContacts';
  private readonly IMPORT_CONTRACT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaloImportContracts';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=HaloSiteMappingsUpdate';
  private readonly DEVICE_TYPE_MAPPINGS_UPDATE_URL = this._config.config.apiURL + '/admin/integrations/?rID=HaloDeviceTypeMappingsUpdate';

  private readonly TOGGLE_INTEGRATION_SYNC_DEVICE_DELETION_URL = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationSyncDeviceDeletion';
  private readonly TOGGLE_INTEGRATION_SYNC_SITE_URL = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';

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

  getImportDeviceSetting(): Observable<any> {
    return this.http.get<any>(this.GET_IMPORT_DEVICE_SETTING_URL)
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
      ItemType:"Halo",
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
      ItemType: "Halo",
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

  imprtContracts(): Observable<any> {
    const endpoint = `${this.IMPORT_CONTRACT_URL}`;
    const data = {
      ItemType: "Halo",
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

  public updateSiteMapping(data: any): Observable<any> {
    return this.http.post<any>(this.UPDATE_SITE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  toggleIntegrationSyncDeviceDeletion(): Observable<any> {
    const endpoint = `${this.TOGGLE_INTEGRATION_SYNC_DEVICE_DELETION_URL}`;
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

  toggleIntegrationSyncSite(data): Observable<any> {
    const endpoint = `${this.TOGGLE_INTEGRATION_SYNC_SITE_URL}`;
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

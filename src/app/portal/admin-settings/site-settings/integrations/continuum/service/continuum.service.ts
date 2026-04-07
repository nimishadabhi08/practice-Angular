import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ContinuumModel } from '../models/continuum.model';
import { SiteMappingModel } from '../models/site-mappings.model';

@Injectable()
export class ContinuumService {
  private readonly GET_CONTINUUM_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=ContinuumSettings';
  private readonly TEST_CONTINUUM_URL = this._config.config.apiURL + '/admin/integrations/?rID=TestContinuum';
  private readonly UPDATE_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=ContinuumSettingsUpdate';
  private readonly GET_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=ContinuumSiteMappings';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=ContinuumSiteMappingsUpdate';
  private readonly UPDATE_DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=ContinuumDeviceTypeMappingsUpdate';
  private readonly IMPORT_DEVICES_URL = this._config.config.apiURL + '/admin/integrations/?rID=ContinuumImportDevices';
  private readonly GET_DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=ContinuumDeviceTypeMappings';
  private readonly UPDATE_SITE_SITE_SYNC = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getContinuumSettings(): Observable<ContinuumModel> {
    return this._http.get<ContinuumModel>(this.GET_CONTINUUM_SETTINGS_URL);
  }

  public testContinuum(data: any): Observable<any> {
    return this._http.post<any>(this.TEST_CONTINUUM_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateSettings(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getSiteMappings(): Observable<SiteMappingModel> {
    return this._http.get<SiteMappingModel>(this.GET_SITE_MAPPING_URL);
  }

  public updateSiteMapping(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_SITE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateDeviceTypeMappings(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_DEVICE_TYPE_MAPPINGS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public importDevices(data: any): Observable<any> {
    return this._http.post<any>(this.IMPORT_DEVICES_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getDeviceTypeMappings(): Observable<any> {
    return this._http.get<SiteMappingModel>(this.GET_DEVICE_TYPE_MAPPINGS_URL);
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  public updateDisableSiteSync(data: any): Observable<any> {
    const endpoint = `${this.UPDATE_SITE_SITE_SYNC}`;    
    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }
}

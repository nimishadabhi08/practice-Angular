import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { WatchmanModel } from '../models/watchman.model';
import { SiteMappingModel } from '../models/site-mappings.model';

@Injectable()
export class WatchmanService {
  private readonly GET_WATCHMAN_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=WatchmanSettings';
  private readonly TEST_WATCHMAN_URL = this._config.config.apiURL + '/admin/integrations/?rID=TestWatchman';
  private readonly UPDATE_WATCHMAN_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=WatchmanSettingsUpdate';
  private readonly GET_WATCHMAN_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=WatchmanSiteMappings';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=WatchmanSiteMappingsUpdate';
  private readonly IMPORT_WATCHMAN_DEVICES_URL = this._config.config.apiURL + '/admin/integrations/?rID=WatchmanImportDevices';
  private readonly GET_WATCHMAN_DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=WatchmanDeviceTypeMappings';
  private readonly ADD_DEVICE_TYPE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=WatchmanDeviceTypeRulesUpdate';
  private readonly DELETE_DEVICE_TYPE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=WatchmanDeviceTypeRulesDelete';
  private readonly UPDATE_SITE_SITE_SYNC = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';
  
  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getWatchmanSettings(): Observable<WatchmanModel> {
    return this._http.get<WatchmanModel>(this.GET_WATCHMAN_SETTINGS_URL);
  }

  public testWatchman(data: any): Observable<any> {
    return this._http.post<any>(this.TEST_WATCHMAN_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateWatchmanSettings(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_WATCHMAN_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getSiteMappings(): Observable<SiteMappingModel> {
    return this._http.get<SiteMappingModel>(this.GET_WATCHMAN_SITE_MAPPING_URL);
  }

  public updateSiteMapping(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_SITE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public importWatchmanDevices(data: any): Observable<any> {
    return this._http.post<any>(this.IMPORT_WATCHMAN_DEVICES_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getDeviceTypeMappings(): Observable<any> {
    return this._http.get<SiteMappingModel>(this.GET_WATCHMAN_DEVICE_TYPE_MAPPINGS_URL);
  }

  public addDeviceTypeMapping(data: any): Observable<any> {
    return this._http.post<any>(this.ADD_DEVICE_TYPE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public deleteDeviceTypeMapping(data: any): Observable<any> {
    return this._http.post<any>(this.DELETE_DEVICE_TYPE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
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

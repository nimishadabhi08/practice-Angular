import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { VsaModel } from '../models/vsa.model';
import { SiteMappingModel } from '../models/site-mappings.model';

@Injectable()
export class VsaService {
  private readonly GET_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=VSASettings';
  private readonly TEST_URL = this._config.config.apiURL + '/admin/integrations/?rID=TestVSA';
  private readonly UPDATE_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=VSASettingsUpdate';
  private readonly GET_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=VSASiteMappings';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=VSASiteMappingsUpdate';
  private readonly IMPORT_DEVICES_URL = this._config.config.apiURL + '/admin/integrations/?rID=VSAImportDevices';
  private readonly GET_DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=VSADeviceTypeRules';
  private readonly ADD_DEVICE_TYPE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=VSADeviceTypeRulesUpdate';
  private readonly DELETE_DEVICE_TYPE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=VSADeviceTypeRulesDelete';
  private readonly UPDATE_SITE_SITE_SYNC = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getSettings(): Observable<VsaModel> {
    return this._http.get<VsaModel>(this.GET_SETTINGS_URL);
  }

  public test(data: any): Observable<any> {
    return this._http.post<any>(this.TEST_URL, JSON.stringify(data), this.getRequestHeaders());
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

  public importDevices(data: any): Observable<any> {
    return this._http.post<any>(this.IMPORT_DEVICES_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getDeviceTypeMappings(): Observable<any> {
    return this._http.get<SiteMappingModel>(this.GET_DEVICE_TYPE_MAPPINGS_URL);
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

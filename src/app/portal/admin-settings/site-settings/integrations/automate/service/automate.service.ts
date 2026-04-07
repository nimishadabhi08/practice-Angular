import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SiteMappingModel } from '../models/site-mappings.model';
import { AutomateModel } from '../models/automate.model';
import { DeviceTypeMappingsModel } from '../models/device-type-mappings.model';
import { ComputerTypeMappingsModel } from '../models/computer-type-mappings.model';

@Injectable()
export class AutomateService {
  private readonly GET_SETTINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=LabTechSettings';
  private readonly UPDATE_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=LabTechSettingsUpdate';
  private readonly GET_SITE_MAPPINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=LabTechSiteMappings';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=LabTechSiteMappingsUpdate';
  private readonly GET_DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=LabtechDeviceTypeMappings';
  private readonly GET_COMPUTER_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=LabtechComputerTypeMappings';
  private readonly UPDATE_DEVICE_TYPE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=LabtechDeviceTypeMappingsUpdate';
  private readonly ADD_COMPUTER_TYPE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=LabtechComputerTypeMappingsUpdate';
  private readonly DELETE_COMPUTER_TYPE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=LabtechComputerTypeMappingsDelete';
  private readonly UPDATE_SITE_SITE_SYNC = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getSettings(): Observable<AutomateModel> {
    return this._http.get<AutomateModel>(this.GET_SETTINGS_URL);
  }

  public updateSettings(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getSiteMappings(): Observable<SiteMappingModel> {
    return this._http.get<SiteMappingModel>(this.GET_SITE_MAPPINGS_URL);
  }

  public updateSiteMapping(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_SITE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getDeviceTypeMappings(): Observable<DeviceTypeMappingsModel> {
    return this._http.get<DeviceTypeMappingsModel>(this.GET_DEVICE_TYPE_MAPPINGS_URL);
  }

  public getComputerTypeMappings(): Observable<ComputerTypeMappingsModel> {
    return this._http.get<ComputerTypeMappingsModel>(this.GET_COMPUTER_TYPE_MAPPINGS_URL);
  }

  public updateDeviceTypeMapping(data): Observable<any> {
    return this._http.post<any>(this.UPDATE_DEVICE_TYPE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public addComputerTypeMapping(data: any): Observable<any> {
    return this._http.post<any>(this.ADD_COMPUTER_TYPE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public deleteComputerTypeMapping(data: any): Observable<any> {
    return this._http.post<any>(this.DELETE_COMPUTER_TYPE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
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

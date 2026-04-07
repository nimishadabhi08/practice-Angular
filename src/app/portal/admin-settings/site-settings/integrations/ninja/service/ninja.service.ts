import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { NinjaModel } from '../models/ninja.model';
import { SiteMappingModel } from '../models/site-mappings.model';
import { DeviceTypeMappingsModel } from '../models/device-type-mappings.model';

@Injectable()
export class NinjaService {
  private readonly GET_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=NinjaSettings';
  private readonly TEST_URL = this._config.config.apiURL + '/admin/integrations/?rID=TestNinja';
  private readonly UPDATE_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=UpdateNinjaSettings';
  private readonly GET_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=NinjaSiteMappings';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=UpdateNinjaSiteMappings';
  private readonly UPDATE_DEVICE_TYPE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=UpdateNinjaDeviceTypeMappings';
  private readonly GET_IMPORT_DEVICES_URL = this._config.config.apiURL + '/admin/integrations/?rID=NinjaImportDevicesSettings';
  private readonly GET_DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=NinjaDeviceTypeMappings';
  private readonly UPDATE_NINJA_URL = this._config.config.apiURL + '/admin/updates/?rID=UpdateNinjaURL';
  private readonly IMPORT_DEVICES_URL = this._config.config.apiURL + '/admin/integrations/?rID=NinjaImportDevices';  
  private readonly TOGGLE_DEVICE_SYNC_DELETION_URL = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationSyncDeviceDeletion';
  private readonly TOGGLE_SITE_SYNC_UPDATE_URL = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getSettings(): Observable<NinjaModel> {
    return this._http.get<NinjaModel>(this.GET_SETTINGS_URL);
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

  public updateDeviceTypeMapping(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_DEVICE_TYPE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getImportDevices(): Observable<any> {
    return this._http.get<any>(this.GET_IMPORT_DEVICES_URL);
  }

  public importDevices(data: any): Observable<any> {
    return this._http.post<any>(this.IMPORT_DEVICES_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getDeviceTypeMappings(): Observable<DeviceTypeMappingsModel> {
    return this._http.get<DeviceTypeMappingsModel>(this.GET_DEVICE_TYPE_MAPPINGS_URL);
  }

  public updateNinjaURL(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_NINJA_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public toggleDeviceSyncDeletion(data: any): Observable<any> {
    return this._http.post<any>(this.TOGGLE_DEVICE_SYNC_DELETION_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public toggleSiteSyncUpdate(data: any): Observable<any> {
    return this._http.post<any>(this.TOGGLE_SITE_SYNC_UPDATE_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}

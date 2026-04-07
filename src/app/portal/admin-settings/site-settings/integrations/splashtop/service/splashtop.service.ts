import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SplashtopModel } from '../models/splashtop.model';
import { SiteMappingModel } from '../models/site-mappings.model';

@Injectable()
export class SplashtopService {
  private readonly GET_SETTINGS_URL = this._config.config.p5apiURL + '/api/admin/integrations/splashtop/settings';
  private readonly UPDATE_SETTINGS_URL = this._config.config.p5apiURL + '/api/admin/integrations/splashtop/settingsupdate';
  private readonly GET_SITE_MAPPING_URL = this._config.config.p5apiURL + '/api/admin/integrations/splashtop/sitemappings';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.p5apiURL + '/api/admin/integrations/splashtop/sitemappingsupdate';
  private readonly IMPORT_DEVICES_URL = this._config.config.p5apiURL + '/api//admin/integrations/splashtop/importdevices?GroupID=';
  private readonly TEST_SETTING_URL = this._config.config.p5apiURL + '/api/admin/integrations/splashtop/testsplashtop'
  private readonly GET_ALL_MAPPING_SITE = this._config.config.p5apiURL + '/api/admin/integrations/splashtop/getallmappedsites';
  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getSettings(): Observable<SplashtopModel> {
    return this._http.get<SplashtopModel>(this.GET_SETTINGS_URL);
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

  public importDevices(GroupID: any): Observable<any> {
    return this._http.post<any>(this.IMPORT_DEVICES_URL + GroupID, {},this.getRequestHeaders());
  }

  public getAllMappedSites(): Observable<any> {
    return this._http.get<any>(this.GET_ALL_MAPPING_SITE);
  }


  testSetting(data): Observable<any> {
    return this._http.post<any>(this.TEST_SETTING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }
}

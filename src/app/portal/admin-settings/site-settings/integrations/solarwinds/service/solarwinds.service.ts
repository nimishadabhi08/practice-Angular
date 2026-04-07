import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { SolarwindsSettingsModel } from '../models/solarwinds-settings.model';
import { SiteMappingsModel, MappedSite, MappedFacility } from '../models/site-mappings.model';

@Injectable()
export class SolarwindsService {
  private readonly GET_SOLARWINDS_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=SolarWindsSettings';
  private readonly GET_SOLARWINDS_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=SolarWindsSiteMappings';
  private readonly TEST_SOLARWINDS_URL = this._config.config.apiURL + '/admin/integrations/?rID=TestSolarWinds';
  private readonly IMPORT_SOLARWINDS_DEVICES_URL = this._config.config.apiURL + '/admin/integrations/?rID=SolarWindsImportDevices';
  private readonly UPDATE_SOLARWINDS_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rID=SolarWindsSettingsUpdate';
  private readonly GET_SITES_URL = this._config.config.apiURL + '/updates/dropdowns/?rID=SiteList&ClientID=';
  private readonly GET_FACILITIES_URL = this._config.config.apiURL + '/updates/dropdowns/?rID=SiteFacility';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=SolarWindsSiteMappingsUpdate';
  private readonly UPDATE_SITE_SITE_SYNC = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';
  
  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getSolarwindsSettings(): Observable<SolarwindsSettingsModel> {
    return this._http.get<SolarwindsSettingsModel>(this.GET_SOLARWINDS_SETTINGS_URL);
  }

  public getSiteMappings(): Observable<SiteMappingsModel> {
    return this._http.get<SiteMappingsModel>(this.GET_SOLARWINDS_SITE_MAPPING_URL);
  }

  public testSolarwinds(data: any): Observable<any> {
    return this._http.post<any>(this.TEST_SOLARWINDS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public importSolarwindsDevices(data: any): Observable<any> {
    return this._http.post<any>(this.IMPORT_SOLARWINDS_DEVICES_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateSolarwindsSettings(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_SOLARWINDS_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getSitesByCompanyId(id): Observable<MappedSite[]> {
    return this._http.get<MappedSite[]>(this.GET_SITES_URL + id);
  }

  public getFacilitiesBySiteIdAndCompanyId(siteId, companyId): Observable<MappedFacility[]> {
    const params = {
      SiteID: siteId.toString(),
      ClientID: companyId.toString()
    };

    return this._http.get<MappedFacility[]>(this.GET_FACILITIES_URL, { params: params });
  }

  public updateSiteMapping(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_SITE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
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

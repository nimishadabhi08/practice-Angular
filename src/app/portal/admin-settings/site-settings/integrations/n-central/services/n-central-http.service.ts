import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { AppConfig } from './../../../../../../app.config';
import { catchError, tap } from 'rxjs/operators';
import { throwError, Observable, of } from 'rxjs';
import { NCCSettingsResponse } from '../models/nccsettings-response';
import { NCCSettingsUpdateRequest } from '../models/nccsettings-update-request';
import { TestingResult } from '../models/testing-result';
import { NcentralDeviceTypeMappingsResponse } from '../models/ncentral-device-type-mappings-response';
import { NcentralUpdateDeviceTypeRequest } from '../models/ncentral-update-device-type-request';
import { UpdateSiteMappingRequest } from '../models/update-site-mapping-request';

@Injectable({
  providedIn: 'root'
})
export class NCentralHttpService {
  private readonly _apiUrl = this._config.config.apiURL;
  private readonly _GET_SETTING_URL = this._apiUrl + '/admin/integrations/?rID=NCCSettings';
  private readonly _UPDATE_SETTINGS = this._apiUrl + '/admin/integrations/?rID=NCCSettingsUpdate';

  private readonly _GET_TYPE_MAPPINGS = this._apiUrl + '/admin/integrations/?rID=NCCTypeMappings';
  private readonly _IMPORT_DEVICES = this._apiUrl + '/admin/integrations/?rID=NCCImportDevices';
  private readonly _UNMAP_SITE = this._apiUrl + '/admin/integrations/?rID=NCCUnmapSite';
  private readonly _TESTURL = this._apiUrl + '/admin/integrations/?rID=TestNCC';
  private readonly _UPDATEURL = this._apiUrl + '/admin/integrations/?rID=NCCSettingsUpdate';
  private readonly UPDATE_SITE_SITE_SYNC = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';
  private readonly UPDATE_DEVICE_SYNC_DELETION = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationSyncDeviceDeletion';
  private readonly UPDATE_NCCUSEDISCOVEREDNAMEUPDATE = this._config.config.apiURL + '/admin/integrations/?rID=NCCUseDiscoveredNameUpdate';
  private readonly GET_NCCImportDevicesCustomers = this._config.config.apiURL + '/admin/integrations/?rID=NCCImportDevicesCustomers';
  private readonly NCCImportDevicesFinalDeletion_URL = this._config.config.apiURL + '/admin/integrations/?rID=NCCImportDevicesFinalDeletion';


  private _NCentralConfiguration: NCCSettingsResponse;

  get TestURL() { return this._TESTURL }
  get UpdateURL() { return this._UPDATEURL }

  constructor(
    private _config: AppConfig,
    protected _http: HttpClient
  ) { }

  getConfiguration(): Observable<NCCSettingsResponse> {

    return this._http.get<NCCSettingsResponse>(this._GET_SETTING_URL)
      .pipe(
        tap(configuration => this._NCentralConfiguration = configuration)
      );
  }

  testConfiguration(request: NCCSettingsUpdateRequest): Observable<TestingResult> {

    return this._http.post<TestingResult>(this.TestURL, { Data: request });
  }

  updateConfiguration(request: NCCSettingsUpdateRequest): Observable<TestingResult> {

    return this._http.post<TestingResult>(this._UPDATE_SETTINGS, { Data: request });
  }

  importDevicesFinalDeletion(data): Observable<TestingResult> {

    return this._http.post<any>(this.NCCImportDevicesFinalDeletion_URL, data);
  }

  getSiteMappings(tabIndex = 1): Observable<NcentralDeviceTypeMappingsResponse> {

    return this._http.get<NcentralDeviceTypeMappingsResponse>(this._tabURL(tabIndex));
  }

  getTypeMappings(tabIndex = 2): Observable<NcentralDeviceTypeMappingsResponse> {

    return this._http.get<NcentralDeviceTypeMappingsResponse>(this._tabURL(tabIndex));
  }

  getNCCImportDevicesCustomers(): Observable<any> {

    return this._http.post<any>(this.GET_NCCImportDevicesCustomers, { Data: {} });
  }

  importDevices(data): Observable<any> {
    return this._http.post<any>(this._IMPORT_DEVICES, data);
  }

  updateDeviceTypeMappings(request: NcentralUpdateDeviceTypeRequest) {

    return this._http.post<NcentralDeviceTypeMappingsResponse>('/api/portal4/admin/Integrations/?rID=NCCDeviceTypeMappingsUpdate', { Data: request });
  }

  updateSiteMappings(request: UpdateSiteMappingRequest, Map = 'true') {

    return this._http.post<NcentralDeviceTypeMappingsResponse>('/api/portal4/admin/Integrations/?rID=NCCSiteMappingsUpdate', { Data: request });
  }

  private _tabURL(tabindex: number) {
    const tab = this._NCentralConfiguration.Tabs[tabindex];

    return this._apiUrl + "/" + (tab.URL.replace("/api/portal4/", "") || tab.ImportURL.replace("/api/portal4/", ""));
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
    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateDeviceSyncDeletion(data: any): Observable<any> {
    const endpoint = `${this.UPDATE_DEVICE_SYNC_DELETION}`;
    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  public updatenccUseDiscoveredName(data: any): Observable<any> {
    const endpoint = `${this.UPDATE_NCCUSEDISCOVEREDNAMEUPDATE}`;
    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }
}

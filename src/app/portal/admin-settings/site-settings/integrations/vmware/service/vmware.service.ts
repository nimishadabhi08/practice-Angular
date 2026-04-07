import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { VmwareModel } from '../models/vmware.model';
import { Site, AccessError } from '../models/site.model';
import { DownloadAgentPostDataStruct } from '../models/download-agent.model';

@Injectable()
export class VmwareService {
  private readonly GET_SETTINGS_URL = this._config.config.apiURL + '/admin/integrations/?rid=VMWareSettings';
  private readonly GET_SITES_URL = this._config.config.apiURL + '/updates/dropdowns/?rID=SiteList&ClientID=';
  private readonly DOWNLOAD_AGENT_URL = this._config.config.apiURL + '/admin/integrations/?rID=VMWareAgentDownload';
  
  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getSettings(): Observable<VmwareModel> {
    return this._http.get<VmwareModel>(this.GET_SETTINGS_URL);
  }

  public getSites(clientId: string): Observable<Site[] | AccessError> {
    return this._http.get<Site[] | AccessError>(this.GET_SITES_URL + clientId);
  }

  public downloadAgent(data: DownloadAgentPostDataStruct): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return this._http.post<any>(this.DOWNLOAD_AGENT_URL, JSON.stringify(data), { headers, responseType: 'text' as 'json' });
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}

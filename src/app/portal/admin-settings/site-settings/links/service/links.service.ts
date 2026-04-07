import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError,Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { LinksModel } from '../models/links.model';

@Injectable()
export class LinksService {
  private readonly GET_LINKS_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/externallinks/externallinks';
  //private readonly ADD_EDIT_LINK_URL = this._config.config.apiURL + '/admin/submit/sitesettings/?rID=ExternalLinks';
  private readonly ADD_EDIT_LINK_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/externallinks/saveexternallink';
  //private readonly DELETE_LINK_URL = this._config.config.apiURL + '/admin/delete/?rID=DeleteExternalLinks';
  private readonly DELETE_LINK_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/externallinks/deleteexternallink';
  private readonly UPDATE_LINK_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/externallinks/changeexternallinkorder';
  private readonly GET_EXTERNAL_LINK_GROUPS = this._config.config.p5apiURL + '/api/admin/sitesettings/externallinks/externallinkgroups';
  private readonly ADD_EDIT_EXTERNAL_LINK_GROUPS_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/externallinks/saveexternallinkgroup';
  private readonly DELETE_EXTERNAL_LINK_GROUPS_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/externallinks/deleteexternallinkgroup';
  private readonly CHANGE_EXTERNAL_LINK_ORDER = this._config.config.p5apiURL + '/api/admin/sitesettings/externallinks/changeexternallinkorder';
  private readonly CHANGE_EXTERNAL_LINK_GROUP_ORDER = this._config.config.p5apiURL + '/api/admin/sitesettings/externallinks/changeexternallinkgrouporder';

  constructor(
    private _http: HttpClient,
    private _config: AppConfig) {

  }
  public addExternalGroup(data: any): Observable<any> {
    return this._http.post<any>(this.ADD_EDIT_EXTERNAL_LINK_GROUPS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  getExternalLinkGroups(): Observable<any> {
    return this._http.get<Observable<any>>(this.GET_EXTERNAL_LINK_GROUPS);
  }

  public deleteLinkExternalGroup(data: any): Observable<any> {
    return this._http.post<any>(this.DELETE_EXTERNAL_LINK_GROUPS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getLinks(): Observable<LinksModel> {
    return this._http.get<LinksModel>(this.GET_LINKS_URL);
  }

  //public addLink(data: any): Observable<any> {
  //  return this._http.post<any>(this.ADD_EDIT_LINK_URL, JSON.stringify(data), this.getRequestHeaders());
  //}
  public addLink(data: any): Observable<any> {
    return this._http.post<any>(this.ADD_EDIT_LINK_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public deleteLink(data: any): Observable<any> {
    return this._http.post<any>(this.DELETE_LINK_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public editLink(data: any): Observable<any> {
    return this._http.post<any>(this.ADD_EDIT_LINK_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateLinkOrder(data: any): Observable<any> {
    let endpoint = this.UPDATE_LINK_URL;
    if (data.Data.LinkOrderOld) {
      endpoint += `&Old=${data.Data.LinkOrderOld}`;
    }
    if (data.Data.LinkOrderNew) {
      endpoint += `&New=${data.Data.LinkOrderNew}`;
    }
    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  changeExternalLinkOrder(data: any): Observable<any> {
    return this._http.post<any>(this.CHANGE_EXTERNAL_LINK_ORDER, JSON.stringify(data), this.getRequestHeaders());
  }

  changeExternalLinkGroupOrder(data: any): Observable<any> {
    return this._http.post<any>(this.CHANGE_EXTERNAL_LINK_GROUP_ORDER, JSON.stringify(data), this.getRequestHeaders());
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}

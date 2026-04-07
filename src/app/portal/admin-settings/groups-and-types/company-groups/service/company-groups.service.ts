import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class CompanyGroupsService {
  private readonly GET_COMPANY_GROUPS_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getobjectgroups?ItemType=Company&LM=0&GID=';
  private readonly GET_GROUP_MEMBERS_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getobjectgroups?ItemType=Company&LM=1';
  private readonly ADD_GROUP_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/saveobjectgroup';
  private readonly DELETE_GROUP_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/deleteobjectgroup';
  private readonly EDIT_GROUP_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getobjectgroupmembers?ItemType=Company&GroupID=';
  private readonly EDIT_GROUP_SELECTED_MEMBERS_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getobjectgroupselectedmembers?ItemType=Company&GroupID=';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient) {
  }

  getCompanyGroups(): Observable<any> {
    return this._http.get<any>(this.GET_COMPANY_GROUPS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getGroupMembers(listID?: string): Observable<any> {
    // const endpoint = viewURL ? viewURL : this.GET_GROUP_MEMBERS_URL;
    const endpoint = listID ? this.EDIT_GROUP_URL + listID : this.GET_GROUP_MEMBERS_URL;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getGroupSelectedMembers(listID?: string): Observable<any> {
    // const endpoint = viewURL ? viewURL : this.GET_GROUP_MEMBERS_URL;
    const endpoint = listID ? this.EDIT_GROUP_SELECTED_MEMBERS_URL + listID : this.GET_GROUP_MEMBERS_URL;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveGroup(data: any): Observable<any> {
    return this._http.post<any>(this.ADD_GROUP_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteCompanyGroup(data: any): Observable<any> {
    return this._http.post<any>(this.DELETE_GROUP_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}

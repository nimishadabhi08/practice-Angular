import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class SecurityGroupsService {
  private readonly baseURL = this._config.config.p5apiURL;
  private readonly GET_ALL = this.baseURL + '/api/admin/security/getgroups?ItemType=Security&Dynamic=false&LM=1&ItemID=';
  private readonly EDIT_URL = this.baseURL + '/api/admin/security/getgroupmembers?ItemType=Security&ItemID=';
  private readonly SAVE_URL = this.baseURL + '/api/admin/security/savegroup';
  private readonly DELETE_URL = this.baseURL + '/api/delete/entity?Type=SecurityGroup&ID=';

  constructor(
      private _config: AppConfig, 
      protected http: HttpClient) { 

  }

  getSecurityGroups(): Observable<any> {
    const endpoint = this.GET_ALL;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSingleSecurityGroup(id: string): Observable<any> {
    const endpoint = this.EDIT_URL + id + '&Dynamic=false&All=1';
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(data): Observable<any> {
    return this.http.post<any>(this.SAVE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteSecurityGroup(id): Observable<any> {
    const endpoint = this.DELETE_URL + id;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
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

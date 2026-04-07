import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class IpAccessService {
  private readonly GET_ALL_URL = this._config.config.p5apiURL + '/api/admin/security/ipaccess/getipaccess';
  private readonly ENABLE_DISABLE_IP_LIST_URL = this._config.config.p5apiURL + '/api/admin/security/ipaccess/enabledisableipaccess';
  private readonly PROCESS_DENIALS_ONLY_URL = this._config.config.p5apiURL + '/api/admin/security/ipaccess/enabledisableipaccess';
  private readonly ALLOW_DISALLOW_ONE_TIME_PASS_URL = this._config.config.p5apiURL + '/api/admin/security/ipaccess/rotp';
  private readonly ALLOW_DISALLOW_PORTAL_AUTH_URL = this._config.config.p5apiURL + '/api/admin/security/ipaccess/pauth';
  private readonly ALLOW_DISALLOW_GOOGLE_AUTH_URL = this._config.config.p5apiURL + '/api/admin/security/ipaccess/gotp';
  private readonly ADD_IP_RANGE_URL = this._config.config.p5apiURL + '/api/admin/security/ipaccess/saveipaccessrange';
  private readonly DELETE_IP_RANGE_URL = this._config.config.p5apiURL + '/api/delete/entity?Type=IPRange&ID=';

  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {

  }

  getIpAccess(): Observable<any> {
    return this.http.get<any>(this.GET_ALL_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  enableDisableIPList(data: any): Observable<any> {
    return this.http.post<any>(this.ENABLE_DISABLE_IP_LIST_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  processDenialsOnly(data: any): Observable<any> {
    return this.http.post<any>(this.PROCESS_DENIALS_ONLY_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  allowDisallowOneTimePass(data: any): Observable<any> {
    return this.http.post<any>(this.ALLOW_DISALLOW_ONE_TIME_PASS_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  allowDisallowPortalAuth(data: any): Observable<any> {
    return this.http.post<any>(this.ALLOW_DISALLOW_PORTAL_AUTH_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  allowDisallowGoogleAuthenticator(data: any): Observable<any> {
    return this.http.post<any>(this.ALLOW_DISALLOW_GOOGLE_AUTH_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addIpRange(data: any): Observable<any> {
    return this.http.post<any>(this.ADD_IP_RANGE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteIPRange(id): Observable<any> {
    const endpoint = this.DELETE_IP_RANGE_URL + id;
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

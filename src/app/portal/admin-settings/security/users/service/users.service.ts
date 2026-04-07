import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class UsersService {
  private readonly API_URL = this._config.config.p5apiURL;
  private readonly GET_USERS_URL = this.API_URL + '/api/admin/security/userlist?version=2';
  private readonly SINGLE_USER_URL = this.API_URL + '/api/admin/security/user?ItemID=';
  private readonly SAVE_URL = this.API_URL + '/api/admin/security/saveuser';
  private readonly DELETE_URL = this.API_URL + '/api/delete/entity?Type=User&ID=';
  private readonly RESET_2FA_URL = this.API_URL + '/api/admin/security/reset2fa';
  private readonly SWITCH_DISABLED_URL = this.API_URL + '/api/admin/security/updateuserdisabled';
  private readonly CHECK_USERNAME_URL = this.API_URL + '/api/admin/security/checkuser';

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient) { 
  }

  getUsers(): Observable<any> {
    return this.http.get<any>(this.GET_USERS_URL, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSingleUser(id: number) {
    const endpoint = `${this.SINGLE_USER_URL}${id}`;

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

  deleteUser(itemId: number) {
    const endpoint = `${this.DELETE_URL}${itemId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  ResetMFA(data): Observable<any> {
    return this.http.post<any>(this.RESET_2FA_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  switchDisabled(data): Observable<any> {
    return this.http.post<any>(this.SWITCH_DISABLED_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public checkUsername(data): Observable<any> {
    return this.http.post<any>(this.CHECK_USERNAME_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    return { headers: headers };
  }
  
}

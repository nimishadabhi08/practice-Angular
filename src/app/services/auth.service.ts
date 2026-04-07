import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AppConfig } from '../app.config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = this._config.config.apiURL + '/login';
  config: any;
  document: any;

  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
  ) {
    this.config = _config.getConfig();
  }

  public checkPreviousLogin(): Observable<any> {
    const endpoint = `${this.API_URL}/?rID=Login`;

    return this.http.post<any>(endpoint, null, {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded'
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public isLoginError(obj: any): boolean {
    if (obj && obj.hasOwnProperty('Login') && obj.Login === 'Failed') {
      return true;
    }

    return false;
  }

  public isKickoutError(obj: any): boolean {
    if (obj && (obj.hasOwnProperty('Error') && obj.Error!=null) && obj.Error.search('logged') !== -1) {
      return true;
    }

    return false;
  }

  public isUTFDisableError(obj: any): boolean {
    if (obj && obj.hasOwnProperty('UTFCharDenied')) {
      return true;
    }

    return false;
  }

  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });
    return { headers: headers };
  }
}


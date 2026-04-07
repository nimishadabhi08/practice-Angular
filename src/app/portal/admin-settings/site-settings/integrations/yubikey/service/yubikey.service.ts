import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class YubiKeyService {
  private readonly GET_SETTING_URL = this._config.config.p5apiURL + '/api/admin/integrations/yubikey/settings';
  private readonly SAVE_URL = this._config.config.p5apiURL + '/api/admin/integrations/yubikey/settingsupdate';
  private readonly DELETE_AUTH_SETTING_URL = this._config.config.p5apiURL + '/api/admin/integrations/yubikey/deleteauthsettings';

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient) { 
  }

  getSetting(): Observable<any> {
    return this.http.get<any>(this.GET_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(data): Observable<any> {
    const endpoint = `${this.SAVE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  delAuthSetting(data): Observable<any> {
    const endpoint = `${this.DELETE_AUTH_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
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

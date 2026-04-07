import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class RadiusService {

  private readonly GET_SETTING_URL = this._config.config.p5apiURL + '/api/admin/integrations/radius/settings';
  private readonly SAVE_URL = this._config.config.p5apiURL + '/api/admin/integrations/radius/settingsupdate';
  private readonly TEST_SETTING_URL = this._config.config.p5apiURL + '/api/admin/integrations/radius/testradius';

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

  testSetting(data): Observable<any> {
    const endpoint = `${this.TEST_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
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

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }
  
}

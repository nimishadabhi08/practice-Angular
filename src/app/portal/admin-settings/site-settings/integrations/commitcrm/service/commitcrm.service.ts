import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { AppConfig } from '../../../../../../app.config';

@Injectable()
export class CommitCRMService {
  private readonly GET_SETTING = this._config.config.p5apiURL + '/api/admin/integrations/rangermsp/commitcrmsettings';
  private readonly SAVE_URL = this._config.config.p5apiURL + '/api/admin/integrations/rangermsp/commitcrmsettingsupdate';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient) {

  }

  getSetting(): Observable<any> {
    const endpoint = this.GET_SETTING;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(data): Observable<any> {
    const endpoint = `${this.SAVE_URL}`;
    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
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

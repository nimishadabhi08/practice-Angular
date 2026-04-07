import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class DisableITPortalService {
  private readonly DISABLE_IT_PORTAL_URL = this._config.config.p5apiURL + '/api/admin/security/disableportal';
  private readonly SAVE_DISABLE_IT_PORTAL_URL = this._config.config.p5apiURL + '/api/admin/security/enabledisableportal';

  constructor(
      private _config: AppConfig, 
      protected http: HttpClient) { 

  }

  getDisableITPortal(): Observable<any> {
    return this.http.get<any>(this.DISABLE_IT_PORTAL_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveDisableITPortal(data): Observable<any> {
    return this.http.post<any>(this.SAVE_DISABLE_IT_PORTAL_URL, JSON.stringify(data), this.getRequestHeaders())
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

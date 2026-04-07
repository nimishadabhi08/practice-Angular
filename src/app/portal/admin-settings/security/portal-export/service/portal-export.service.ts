import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class PortalExportService {
  private readonly PORTAL_EXPORT_URL = this._config.config.p5apiURL + '/api/admin/security/portalexport/getportalexport';
  private readonly SWITCH_APPROVED_URL = this._config.config.p5apiURL + '/api/admin/security/portalexport/portalexportapproval';

  constructor(
      private _config: AppConfig, 
      protected http: HttpClient) { 

  }

  getPortalExport(): Observable<any> {
    return this.http.get<any>(this.PORTAL_EXPORT_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  switchApproved(data): Observable<any> {
    return this.http.post<any>(this.SWITCH_APPROVED_URL, JSON.stringify(data), this.getRequestHeaders())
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

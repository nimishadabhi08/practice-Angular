import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class CompanyInfoService {
  private readonly COMPANY_INFO_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/companyinfo/companyinfo';
  private readonly SAVE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/companyinfo/savecompanyinfo';

  constructor(
      private _config: AppConfig, 
      protected http: HttpClient) { 

  }

  getCompanyInfo(): Observable<any> {
    return this.http.get<any>(this.COMPANY_INFO_URL)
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

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }
  
}

import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class GenerateApiKeyService {
  private readonly API_URL = this._config.config.p5apiURL + '/api/admin/security/api20key';
  private readonly DELETE_URL = this._config.config.p5apiURL + '/api/admin/security/deleteapi20key';
  private readonly GENERATE_URL = this._config.config.p5apiURL + '/api/admin/security/generateapi20key';
  private readonly ALLOW_SAME_NAMES = this._config.config.p5apiURL + '/api/admin/security/updateapi20allowsamenames';

  constructor(
      private _config: AppConfig, 
      protected http: HttpClient) { 

  }

  getApiKeys(): Observable<any> {
    const endpoint = `${this.API_URL}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteAPIKey(data): Observable<any> {
    return this.http.post<any>(this.DELETE_URL, data, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  generateAPIKey(data): Observable<any> {
    return this.http.post<any>(this.GENERATE_URL, data, this.getRequestHeaders())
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

  allowSameName(data): Observable<any> {
    return this.http.post<any>(this.ALLOW_SAME_NAMES, data, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
}

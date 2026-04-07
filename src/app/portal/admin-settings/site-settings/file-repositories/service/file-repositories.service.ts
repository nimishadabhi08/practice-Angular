import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class FileRepositoriesService {
  private readonly API_URL = this._config.config.p5apiURL;
  private readonly FILE_REPOSITORIES_URL = this.API_URL + '/api/admin/sitesettings/filerepositories/filerepositories';
  private readonly SAVE_URL = this.API_URL + '/api/admin/sitesettings/filerepositories/savefilerepository';
  private readonly DELETE_URL = this.API_URL + '/api/delete/entity?Type=Repository&ID=';
  private readonly TEST_URL = this.API_URL + '/api/admin/sitesettings/testfilepath';

  constructor(
      private _config: AppConfig, 
      protected http: HttpClient) { 

  }

  getFileRepositories(): Observable<any> {
    return this.http.get<any>(this.FILE_REPOSITORIES_URL)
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

  delete(id): Observable<any> {
    const endpoint = this.DELETE_URL + id;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testFileRepository(data): Observable<any> {
    return this.http.post<any>(this.TEST_URL, JSON.stringify(data), this.getRequestHeaders())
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

import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class SharePointRepositoryService {

  private readonly GET_REPOSITORY_CONFIGURATION_URL = this._config.config.apiURL + '/repositories/?rID=GetSharepointRepositoryConfiguration';

  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {
  }

  getConfiguration(RepositoryId: any): Observable<any> {
    return this.http.get<any>(this.GET_REPOSITORY_CONFIGURATION_URL + "&RepositoryId=" + RepositoryId)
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

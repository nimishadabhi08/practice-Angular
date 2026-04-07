import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { User } from '../../../../../login/login.model';

@Injectable()
export class TestAccessService {
  private readonly TEST_ACCESS_URL = this._config.config.p5apiURL + '/api/admin/security/testaccess';
  private readonly TEST_ACCESS_GET_OBJECTS_URL = this._config.config.p5apiURL + '/api/admin/security/testaccess/getobjects';
  private readonly GET_TEST_ACCESS_URL = this._config.config.p5apiURL + '/api/admin/security/testaccess/gettestaccess';

  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {
  }

  getSettings(): Observable<any> {
    return this.http.get<any>(this.TEST_ACCESS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTestAccessGetObjects(clientID) {
    return this.http.get<any>(this.TEST_ACCESS_GET_OBJECTS_URL + "?ClientID=" + clientID)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTestAccess(itemType, userID,clientID) {

    const data = {
      ItemType: itemType,
      Data: {
        "userID": userID,
        "ClientID": clientID
      }
    };

    return this.http.post<any>(this.GET_TEST_ACCESS_URL, data, this.getRequestHeaders())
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

import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class RecoveryAndPurgeService {
  private readonly API_URL = this._config.config.p5apiURL;
  private readonly RECOVERY_AND_PURGE_URL = this.API_URL + '/api/admin/recoverypurge/';
  private readonly RECOVERY_AND_PURGE_DELETE_URL = this._config.config.apiURL + '/admin/submit/recoverypurge/';

  constructor(private _config: AppConfig, protected http: HttpClient) { 

  }

  getObjects(type: string, type2: string, objectNameInSingular?: string): Observable<any> {
    let endpoint = `${this.RECOVERY_AND_PURGE_URL}${`getdeleted?Type=${type}&Type2=${type2}`}`;

    if (objectNameInSingular === 'Cabinet') {
      endpoint += '&Cabinet=1';
    }

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteObject(clientID: number, type: string, type2: string, objectID: number, objectNameInSingular?: string): Observable<any> {
    let computedClientId = clientID.toString();
    if (objectNameInSingular === 'Company') {
      computedClientId = '0';
    }

    if (clientID === 0) {
      computedClientId = '0';
    }

    let endpoint = `${this.RECOVERY_AND_PURGE_URL}${`delete?ClientID=${computedClientId}&type=${type}&Type2=${type2}&ID=${objectID}&Action=Del`}`;

    if (objectNameInSingular === 'Cabinet') {
      endpoint += '&Cabinet=1';
    }

    const obj = {
      ClientID: computedClientId,
      type: type,
      Type2: type2,
      ID: objectID,
      Action: 'Del'
    };

    return this.http.post<any>(endpoint, obj, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  recoverObject(clientID: number, type: string, type2: string, objectID: number, objectNameInSingular?: string): Observable<any> {
    let computedClientId = clientID.toString();
    if (objectNameInSingular === 'Company') {
      computedClientId = '0';
    }

    if (clientID === 0) {
      computedClientId = '0';
    }

    const endpoint = `${this.RECOVERY_AND_PURGE_URL}${`recover?ClientID=${computedClientId}&type=${type}&Type2=${type2}&ID=${objectID}&Action=Recover`}`;

    let obj = {
      ClientID: "",
      type: type,
      Type2: type2,
      ID: objectID,
      Action: 'Recover'
    }

    return this.http.post<any>(endpoint, obj, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteAllObject(clientID: number, type: string, type2: string, objectNameInSingular?: string): Observable<any> {
    let computedClientId = clientID.toString();
    if (objectNameInSingular === 'Company') {
      computedClientId = '';
    }

    if (clientID === 0) {
      computedClientId = '';
    }

    const endpoint = `
      ${this.RECOVERY_AND_PURGE_DELETE_URL}${`?rID=Deleted&ClientID=&Type=${type}&Type2=${type2}&Action=Del&Del=ALL`}
    `;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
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

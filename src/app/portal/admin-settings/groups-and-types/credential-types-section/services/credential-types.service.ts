import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AppConfig } from '../../../../../app.config';

@Injectable({
  providedIn: 'root'
})
export class CredentialTypesService {

  constructor(
    private config: AppConfig,
    private http: HttpClient,
  ) {

  }

  /**
   * Obtains a list of credential types for a given item type.
   * 
   * @param itemType is the item type to obtain the credentials from
   * @returns an Observable of this HTTP call (GET).
   */
  getCredentialTypes(itemType: string): Observable<any> {
    if (!itemType || itemType.length === 0) {
      const error = 'Credential types needs an item type to be retrieved.';
      console.error(error);
      return throwError(error);
    }

    const url = this.config.config.p5apiURL + `/api/admin/groupstypes/getcredentialtypes?ItemType=${itemType}&CredentialType=Local&FieldType=Type`;
    return this.http.get<any>(url)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * 
   * @param data is the data to be posted to the endpoint. It has the shape of:
   * ```javascript
   * {
   *    Data: {
   *       CredentialType: "Local",
   *       CredentialTypeField: "Type",
   *       CredentialTypeValueNew: "---new value>--",
   *       CredentialTypeValueOld: "123",
   *    },
   *    ItemType: "Account",
   * }
   * ```
   * @returns an Observable of this HTTP call (POST)
   */
  updateCredential(data): Observable<any> {
    const url = this.config.config.p5apiURL + `/api/admin/groupstypes/savecredentialtype`;
    return this.http.post<any>(url, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Removes a credential
   * 
   * @param data is the data to be sent to the endpoint.
   * @returns an Observable of this HTTP call (POST).
   */
  removeCredential(data): Observable<any> {
    const url = this.config.config.p5apiURL + `/api/admin/groupstypes/deletecredentialtype`;
    return this.http.post<any>(url, JSON.stringify(data), this.getRequestHeaders())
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

import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { id } from '@swimlane/ngx-datatable';

@Injectable()
export class AuthenticationService {
  private readonly GET_URL = this._config.config.p5apiURL + '/api/admin/security/authenticate/authentication';
  private readonly SUBMIT_URL = this._config.config.p5apiURL + '/api/admin/security/authenticate/saveadauthentication';
  private readonly SAVE_SAML_URL = this._config.config.p5apiURL + '/api/admin/security/authenticate/savesamlauthentication';
  private readonly UPLOAD_IDP_URL = this._config.config.apiURL + '/uploads/?rID=UploadSAMLDomainSettingsForm&DomainID=';
  private readonly SAVE_IDP_SETTINGS_URL = this._config.config.p5apiURL + '/api/admin/security/authenticate/savesamldomainsettings';
  private readonly GET_SAML_SETTINGS_URL = this._config.config.p5apiURL + '/api/admin/security/authenticate/getsamldomainsettings?ItemID=';
  private readonly DELETE_DOMAIN_URL = this._config.config.p5apiURL + '/api/delete/entity?Type=Domain&ID=';
  private readonly UPDATE_SAML_AUTOCREATEUSER_URL = this._config.config.p5apiURL + '/api/admin/security/authenticate/updatesamlautocreateusers';

  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {

  }

  getAuthentication(): Observable<any> {
    return this.http.get<any>(this.GET_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  submit(data: any): Observable<any> {
    return this.http.post<any>(this.SUBMIT_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteDomain(id: string): Observable<any> {
    const endpoint = this.DELETE_DOMAIN_URL + id;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addDomain(data: any): Observable<any> {
    return this.http.post<any>(this.SAVE_SAML_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSAMLSettings(id: number): Observable<any> {
    const endpoint = this.GET_SAML_SETTINGS_URL + id;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  uploadIDPSigningCertificate(domainId: number, formData: FormData): Observable<any> {
    const endpoint = this.UPLOAD_IDP_URL + domainId;
    return this.http.post<any>(endpoint, formData, {
      headers: new HttpHeaders({
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveIDPSettings(data: any): Observable<any> {
    return this.http.post<any>(this.SAVE_IDP_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateSAMLAutoCreateUsers(allowAutoCreateUsers): Observable<any> {
    return this.http.post<any>(this.UPDATE_SAML_AUTOCREATEUSER_URL + "?autoCreateUsers=" + allowAutoCreateUsers, null, this.getRequestHeaders())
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

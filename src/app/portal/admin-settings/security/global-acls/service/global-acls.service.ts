import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class GlobalAclsService {
  private readonly GLOBAL_SETTING_URL = this._config.config.p5apiURL + '/api/admin/security/globalacl/getglobalaclsettings';
  private readonly DELETE_ACL_URL = this._config.config.p5apiURL + '/api/admin/security/globalacl/deleteglobalacl';
  private readonly CHANGE_ACL_URL = this._config.config.p5apiURL + '/api/admin/security/globalacl/changeglobalacl';
  private readonly SAVE_URL = this._config.config.p5apiURL + '/api/admin/security/globalacl/addglobalacl';
  private readonly GLOBAL_ACL_WIZARD_OBJECT_TYPES = this._config.config.apiURL + '/admin/views/security/?rID=GlobalACLWizardObjectTypes';
  private readonly ACCESS_BASE_ALLOW = this._config.config.p5apiURL + '/api/admin/security/accessbasedenumorationallow';
  private readonly ACCESS_BASE_DISALLOW = this._config.config.p5apiURL + '/api/admin/security/accessbasedenumorationdisallow';
  private readonly GLOBAL_EDIT_ACL_SETTING_URL = this._config.config.apiURL + '/admin/views/security/?rID=GlobalEditACLSettings';
  private readonly GLOBAL_DELETE_ACL_SETTING_URL = this._config.config.apiURL + '/admin/views/security/?rID=GlobalDeleteACLSettings';
  private readonly SAVE_GLOBAL_EDIT_ACL_URL = this._config.config.apiURL + '/admin/submit/security/?rID=AddGlobalEditACL';
  private readonly SAVE_GLOBAL_DELETE_ACL_URL = this._config.config.apiURL + '/admin/submit/security/?rID=AddGlobalDeleteACL';
  private readonly CHANGE_GLOBAL_EDIT_ACL_URL = this._config.config.apiURL + '/admin/updates/security/?rID=ChangeGlobalEditACL';
  private readonly CHANGE_GLOBAL_DELETE_ACL_URL = this._config.config.apiURL + '/admin/updates/security/?rID=ChangeGlobalDeleteACL';
  private readonly DELETE_EDIT_DELETE_ACL_URL = this._config.config.apiURL + '/admin/delete/?rID=DeleteGlobalACL';
  private readonly GLOBAL_ADD_ACL_SETTING_URL = this._config.config.apiURL + '/admin/views/security/?rID=GlobalAddACLSettings';
  private readonly SAVE_GLOBAL_ADD_ACL_URL = this._config.config.apiURL + '/admin/submit/security/?rID=AddGlobalAddACL';
  private readonly CHANGE_GLOBAL_ADD_ACL_URL = this._config.config.apiURL + '/admin/updates/security/?rID=ChangeGlobalAddACL';
  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {
  }

  getSettings(): Observable<any> {
    return this.http.get<any>(this.GLOBAL_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteACL(query, ACLType): Observable<any> {
    var endpoint = this.DELETE_ACL_URL + "?" + query
    if (ACLType == 'Edit' || ACLType == 'Delete' || ACLType == 'Add')
      var endpoint = this.DELETE_EDIT_DELETE_ACL_URL + "&" + query

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  changeACL(query, ACLType): Observable<any> {
    var endpoint = this.CHANGE_ACL_URL + "?" + query;
    if (ACLType == 'Edit')
      endpoint = this.CHANGE_GLOBAL_EDIT_ACL_URL + "&" + query;
    else if (ACLType == 'Delete')
      endpoint = this.CHANGE_GLOBAL_DELETE_ACL_URL + "&" + query;
    else if (ACLType == 'Add')
      endpoint = this.CHANGE_GLOBAL_ADD_ACL_URL + "&" + query;

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getGlobalACLWizardObjectTypes(itemType) {
    return this.http.get<any>(this.GLOBAL_ACL_WIZARD_OBJECT_TYPES + "&ItemType=" + itemType)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(data, ACLType): Observable<any> {
    var endpoint = `${this.SAVE_URL}`;
    if (ACLType == 'Edit')
      endpoint = `${this.SAVE_GLOBAL_EDIT_ACL_URL}`;
    else if (ACLType == 'Delete')
      endpoint = `${this.SAVE_GLOBAL_DELETE_ACL_URL}`;
    else if (ACLType == 'Add')
      endpoint = `${this.SAVE_GLOBAL_ADD_ACL_URL}`;

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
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

  accessBasedEnumorationAllow(data): Observable<any> {
    const endpoint = `${this.ACCESS_BASE_ALLOW}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  accessBasedEnumorationDisallow(data): Observable<any> {
    const endpoint = `${this.ACCESS_BASE_DISALLOW}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getGlobalEditACLSettings(): Observable<any> {
    return this.http.get<any>(this.GLOBAL_EDIT_ACL_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getGlobalDeleteACLSettings(): Observable<any> {
    return this.http.get<any>(this.GLOBAL_DELETE_ACL_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  getGlobalAddACLSettings(): Observable<any> {
    return this.http.get<any>(this.GLOBAL_ADD_ACL_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

 
}

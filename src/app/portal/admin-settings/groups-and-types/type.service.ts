import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { AppConfig } from '../../../app.config';
import { Status } from './company-statuses/models/status.model';
import { FieldTypeAttributesModel } from './models/field-type-attrs.model';

@Injectable()
export class TypeService {
  private readonly GET_ALL_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/gettypes?ItemType=';
  private readonly GET_ATTRIBUTE_OPTIONS_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getattributeoptions?ItemType=';
  private readonly GET_SUB_TYPES_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getsubtypes?ItemType=';
  private readonly GET_CLASS_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getobjecttypeclasses?ItemType=';
  private readonly GET_TABS_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getobjecttypetabs?ItemType=';
  private readonly GET_FIELD_ATTRIBUTES_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getobjectfieldattributes?ItemType=';
  private readonly GET_OBJECT_TYPE_FIELD_ATTRIBUTES_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getobjecttypefieldattributes';
  private readonly SAVE_TYPE_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/saveobjecttype';
  private readonly SAVE_ATTRIBUTE_OPTION_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/saveattributesoptions';
  private readonly SAVE_SUB_TYPE_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/saveobjectsubtype';
  private readonly DELETE_TYPE_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/deleteobjecttype';
  private readonly DELETE_ATTRIBUTE_OPTION_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/deleteattributesoptions';
  private readonly DELETE_SUB_TYPE_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/deleteobjectsubtype';
  private readonly DELETE_CLASS_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/deleteobjecttypeclass';
  private readonly SAVE_CLASS_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/saveobjecttypeclass';
  private readonly UPDATE_TAB_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/updateobjecttypetab';
  private readonly GET_STATUSES_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getliststatuses';
  private readonly SAVE_STATUS_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/updateliststatuses?Type=Update';
  private readonly SAVE_OBJECT_TYPE_FIELD_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/updateobjecttypefieldoptions';
  private readonly GET_COMPANY_CONTACT_TYPE_URL = this._config.config.apiURL + '/admin/views/groupstypes/?rID=CompanyContactTypes';
  private readonly GET_OBJECT_FIELD_VALUES_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/getobjectfieldvalues?ItemType=';
  private readonly UPDATE_OBJECT_FIELD_VALUES_URL = this._config.config.p5apiURL + '/api/admin/groupstypes/updateobjecttypefieldvalues';
  private readonly DELETE_COMPANY_STATUS = this._config.config.p5apiURL + '/api/admin/groupstypes/deletecompanystatus';
  constructor(
    private _config: AppConfig,
    private _http: HttpClient) {

  }

  getTypes(type: string): Observable<any> {
    const endpoint = this.GET_ALL_URL + type;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getObjectFieldValues(type: string, fieldType: string): Observable<any> {
    const endpoint = this.GET_OBJECT_FIELD_VALUES_URL + type + "&FieldType=" + fieldType;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAttributeOptions(type: string): Observable<any> {
    const endpoint = this.GET_ATTRIBUTE_OPTIONS_URL + type;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSubTypes(type: string): Observable<any> {
    const endpoint = this.GET_SUB_TYPES_URL + type;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getClasses(type: string): Observable<any> {
    const endpoint = this.GET_CLASS_URL + type;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTabs(type: string): Observable<any> {
    const endpoint = this.GET_TABS_URL + type;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFieldAttributes(type: string): Observable<any> {
    const endpoint = this.GET_FIELD_ATTRIBUTES_URL + type;
    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
  getObjectTypeFieldAttrs(itemType: string, itemId: string, itemTypeName: string): Observable<FieldTypeAttributesModel> {
    let endpoint = this.GET_OBJECT_TYPE_FIELD_ATTRIBUTES_URL;
    if (itemType) {
      endpoint += `?ItemType=${itemType}`;
    }
    if (itemId) {
      endpoint += `&ItemTypeID=${itemId}`;
    }
    if (itemTypeName) {
      endpoint += `&ItemTypeName=${encodeURIComponent(itemTypeName)}`;
    }

    return this._http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveType(data): Observable<any> {
    return this._http.post<any>(this.SAVE_TYPE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateObjectFieldValue(data): Observable<any> {
    return this._http.post<any>(this.UPDATE_OBJECT_FIELD_VALUES_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveAttributeOption(data): Observable<any> {
    return this._http.post<any>(this.SAVE_ATTRIBUTE_OPTION_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveSubType(data): Observable<any> {
    return this._http.post<any>(this.SAVE_SUB_TYPE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveClass(data): Observable<any> {
    return this._http.post<any>(this.SAVE_CLASS_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteType(data): Observable<any> {
    return this._http.post<any>(this.DELETE_TYPE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteAttributeOption
  (data): Observable<any> {
    return this._http.post<any>(this.DELETE_ATTRIBUTE_OPTION_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteSubType(data): Observable<any> {
    return this._http.post<any>(this.DELETE_SUB_TYPE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteClass(data): Observable<any> {
    return this._http.post<any>(this.DELETE_CLASS_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  switchTab(data): Observable<any> {
    return this._http.post<any>(this.UPDATE_TAB_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getStatuses(): Observable<Status[]> {
    return this._http.get<Status[]>(this.GET_STATUSES_URL);
  }

  public updateStatus(data: any): Observable<any> {
    return this._http.post<any>(this.SAVE_STATUS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public saveObjectTypeField(data: any): Observable<any> {
    return this._http.post<any>(this.SAVE_OBJECT_TYPE_FIELD_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  getCompanyContactTypes(): Observable<any> {
    const endpoint = this.GET_COMPANY_CONTACT_TYPE_URL;
    return this._http.get<any>(endpoint)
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

  deleteCompanyStatus(data): Observable<any> {
    return this._http.post<any>(this.DELETE_COMPANY_STATUS, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

}

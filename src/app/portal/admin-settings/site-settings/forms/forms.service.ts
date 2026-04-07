import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError, pipe } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import HttpStatusCode from '../../../../services/http-status-code.enum';
import { User } from '../../../../login/login.model';
import { AppConfig } from '../../../../app.config';
import { FormModel, FormTypesModel } from './models/form.model';
import { SectionsModel } from './models/sections.model';
import { Companies } from './models/companies.model';
import { FieldsModel } from './models/fields.model';
import { AddEditFieldModel } from './models/add-edit-field.model';

@Injectable()
export class FormsService {
  private readonly API_URL = this._config.config.apiURL;
  private readonly P5_API_URL = this._config.config.p5apiURL;
  private readonly GET_FORM_URL = this.P5_API_URL + '/api/object/form?ItemType=Form';
  private readonly SAVE_FORM_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/saveform';
  private readonly GET_SECTIONS_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/formsectionlist?ItemType=Form&ItemID=';
  private readonly ADD_SECTION_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/saveformsection';
  private readonly DELETE_SECTION_URL = this.P5_API_URL + '/api/delete/entity?Type=FormSection&ID=';
  private readonly DELETE_FIELD_URL = this.P5_API_URL + '/api/delete/entity?Type=FormField&ID=';
  private readonly GET_FIELDS_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/formfieldlist?ItemType=Form&ItemID=';
  private readonly REORDER_SECTION_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/changeformSectionorder';
  private readonly REORDER_FIELD_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/changeformsectionfieldorder';
  private readonly GET_COMPANY_LIST_URL = this.API_URL + '/updates/dropdowns/?rid=PortalObject&ItemType=Company&ItemID=0';//old
  private readonly DELETE_NOTIFICATION_URL = this.P5_API_URL + '/api/delete/entity?Type=Notification&ID=';
  private readonly GET_FORM_TYPES_URL = this.P5_API_URL + '/api/dropdowns/portaltype?ItemType=Form';
  private readonly ADD_NOTIFICATION_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/addnotification';
  private readonly GET_NOTIFICATIONs_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/notificationlist?ItemType=Form&ItemID=';
  private readonly GET_FIELD_INFO_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/addEditformfield';
  private readonly SAVE_FIELD_URL = this.P5_API_URL + '/api/admin/sitesettings/forms/saveformfield';
  config: any;

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient, 
    public router: Router) {
    this.config = _config.getConfig();
  }

  getFormsList(ClientID, queryprms): Observable<any> {
    let endpoint = `${this.P5_API_URL}${'/api/admin/sitesettings/forms/formlist?clientId=0'}`;
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }
    if (queryprms) {
      endpoint += queryprms;
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  getForm(itemId: string, clientId: string, method: string): Observable<FormModel> {
    const params = {
      ItemID: itemId,
      ClientID: clientId,
      Method: method
    };

    return this.http.get<FormModel>(this.GET_FORM_URL, { params: params });
  }

  getSections(itemId: string): Observable<SectionsModel> {
    return this.http.get<SectionsModel>(this.GET_SECTIONS_URL + itemId);
  }

  getFields(itemId: string): Observable<FieldsModel> {
    return this.http.get<FieldsModel>(this.GET_FIELDS_URL + itemId);
  }

  addEditSection(data: any): Observable<any> {
    return this.http.post<any>(this.ADD_SECTION_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  reOrderSection(data: any): Observable<any> {
    return this.http.post<any>(this.REORDER_SECTION_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  reOrderField(data: any): Observable<any> {
    return this.http.post<any>(this.REORDER_FIELD_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  getCompanyList(): Observable<Companies> {
    return this.http.get<Companies>(this.GET_COMPANY_LIST_URL);
  }

  deleteSection(id): Observable<any> {
    return this.http.get<any>(this.DELETE_SECTION_URL + id);
  }

  deleteField(id): Observable<any> {
    return this.http.get<any>(this.DELETE_FIELD_URL + id);
  }

  deleteNotification(id): Observable<any> {
    return this.http.get<any>(this.DELETE_NOTIFICATION_URL + id);
  }

  saveForm(data: any): Observable<any> {
    return this.http.post<any>(this.SAVE_FORM_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  getFormTypes(): Observable<FormTypesModel> {
    return this.http.get<FormTypesModel>(this.GET_FORM_TYPES_URL);
  }

  addNotification(data): Observable<any> {
    return this.http.post<any>(this.ADD_NOTIFICATION_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  getNotifications(itemId: string): Observable<any> {
    return this.http.get<any>(this.GET_NOTIFICATIONs_URL + itemId, this.getRequestHeaders());
  }

  getFieldInfo(itemId, sectionId, fieldId): Observable<AddEditFieldModel> {
    let endpoint = this.GET_FIELD_INFO_URL + '?ItemType=Form';
    if (itemId)
      endpoint += `&ItemID=${itemId}`;
    if (sectionId)
      endpoint += `&SectionID=${sectionId}`;
    if (fieldId)
      endpoint += `&FieldID=${fieldId}`;

    return this.http.get<AddEditFieldModel>(endpoint)
  }

  saveField(data: any): Observable<any> {
    return this.http.post<any>(this.SAVE_FIELD_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  deleteForm(ItemID: number, ClientID: number) {
    let endpoint = `${this.P5_API_URL}/api/delete/object?ItemType=Form`;
    if (ItemID) {
      endpoint += `&ItemID=${ItemID}`;
    }
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }
    return this.http.post<any>(endpoint, {})
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}


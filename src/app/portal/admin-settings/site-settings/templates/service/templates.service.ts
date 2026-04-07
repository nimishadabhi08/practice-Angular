import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { MoveSectionRequest } from '../models/request/move-section-request.model';

@Injectable()
export class TemplatesService {
  private readonly API_URL_P5 = this._config.config.p5apiURL;
  private readonly API_URL = this._config.config.apiURL;
  private readonly GET_TEMPLATES_URL = this.API_URL_P5 + '/api/datagrids/templatelist';
  private readonly DELETE_TEMPLATE_URL = this.API_URL_P5 + '/api/delete/entity?Type=Template&ID=';
  private readonly SAVE_TEMPLATE_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/savetemplate';
  private readonly ADD_EDIT_TEMPLATE_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/template?ItemID=';
  private readonly ADD_SECTION_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/savetemplatesection';
  private readonly EDIT_SECTION_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/savetemplatesection';
  private readonly DELETE_SECTION_URL = this.API_URL_P5 + '/api/delete/entity?Type=TemplateSection&ID=';
  private readonly EDIT_ORDER_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/changetemplatesectionorder';
  private readonly DELETE_FIELD_URL = this.API_URL_P5 + '/api/delete/entity?Type=Field&ID=';
  private readonly EDIT_FIELD_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/templatefield?';
  private readonly CHANGE_FIELD_ORDER_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/changetemplatesectionfieldorder';
  private readonly DELETE_APPLIESTO_URL = this.API_URL_P5 + '/api/delete/entity?Type=AppliesTo&ID=';
  private readonly APPLIESTO_CHANGE_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/appliestochange';
  private readonly APPLIESTO_SAVE_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/savetemplateappliesto';
  private readonly SAVE_FIELD_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/savetemplatesectionfield';
  private readonly GET_FIELDS_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/templatefields?ItemID=';
  private readonly GET_SECTIONS_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/templatesections?ItemID=';
  private readonly GET_APPLIES_TO_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/templateappliesto?ItemID=';
  private readonly DELETE_FIELD_OPTION_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/deletetemplateformfieldoption';
  private readonly EDIT_FIELD_OPTION_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/renametemplateformfieldoption';
  private readonly MOVE_SECTION_URL = this.API_URL_P5 + '/api/admin/sitesettings/template/movetemplatesection';
  private readonly TEMPLATE_FORM_PORTAL_OBJECT = this.API_URL + '/updates/?rID=TemplateFormPortalObjectFilterObjectOptions&Type=Template';//old

  constructor(
      private _config: AppConfig, 
      protected http: HttpClient) { 

  }

  getTemplates(): Observable<any> {
    return this.http.get<any>(this.GET_TEMPLATES_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTemplate(id: number): Observable<any> {
    const endpoint = this.ADD_EDIT_TEMPLATE_URL + id;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFields(templateId: number): Observable<any> {
    return this.http.get<any>(this.GET_FIELDS_URL + templateId)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSections(templateId: number): Observable<any> {
    return this.http.get<any>(this.GET_SECTIONS_URL + templateId)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAppliesTo(templateId: number): Observable<any> {
    return this.http.get<any>(this.GET_APPLIES_TO_URL + templateId)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteTemplate(id): Observable<any> {
    const endpoint = this.DELETE_TEMPLATE_URL + id;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteSection(id: number): Observable<any> {
    const endpoint = this.DELETE_SECTION_URL + id;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteAppliesTo(id: number): Observable<any> {
    const endpoint = this.DELETE_APPLIESTO_URL + id;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveTemplate(data): Observable<any> {
    return this.http.post<any>(this.SAVE_TEMPLATE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addSection(data): Observable<any> {
    return this.http.post<any>(this.ADD_SECTION_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  editSection(data): Observable<any> {
    return this.http.post<any>(this.EDIT_SECTION_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  editOrder(data): Observable<any> {
    return this.http.post<any>(this.EDIT_ORDER_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  changeFieldOrder(data): Observable<any> {
    return this.http.post<any>(this.CHANGE_FIELD_ORDER_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFieldInfo(fieldId: number, templateId: number): Observable<any> {
    const endpoint = `${this.EDIT_FIELD_URL}ItemID=${fieldId}&TemplateID=${templateId}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteField(id): Observable<any> {
    const endpoint = this.DELETE_FIELD_URL + id;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  editField(data): Observable<any> {
    return this.http.post<any>(this.SAVE_FIELD_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  appliesToChange(data): Observable<any> {
    return this.http.post<any>(this.APPLIESTO_CHANGE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addAppliesTo(data): Observable<any> {
    return this.http.post<any>(this.APPLIESTO_SAVE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public deleteFieldOption(data: any): Observable<any> {
    return this.http.post<any>(this.DELETE_FIELD_OPTION_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public editFieldOption(data: any): Observable<any> {
    return this.http.post<any>(this.EDIT_FIELD_OPTION_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public moveSection(data: MoveSectionRequest): Observable<any> {
    return this.http.post<any>(this.MOVE_SECTION_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  getTemplateFormPortalObjectFilterObjectOptions(TypeID: any, FieldID: any): Observable<any> {
    const endpoint = `${this.TEMPLATE_FORM_PORTAL_OBJECT}&TypeID=${TypeID}&FieldID=${FieldID}`;
    return this.http.get<any>(endpoint)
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

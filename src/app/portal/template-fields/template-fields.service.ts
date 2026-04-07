import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { from, Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { AppConfig } from '../../app.config';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { TemplateFieldModel } from './models/template-field.model';
import { TemplateFieldValuesModel } from './models/template-field-values';

@Injectable()
export class TemplateFieldService {
  config: any;

  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,) {
    this.config = _config.getConfig();
  }

  private readonly API_URL = this._config.config.apiURL;

  getTemplateFieldsList(templateId: string | number, clientId: string | number): Observable<TemplateFieldModel[]> {
    let endpoint = `${this.API_URL}/dashboard/?rID=TemplateItems`;

    if (templateId > 0) {
      endpoint += `&TemplateID=${templateId}`;
    }
    if (clientId > 0) {
      endpoint += `&ClientID=${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTemplateFieldValues(templateId: string | number, clientId: string | number, fieldId: string | number): Observable<TemplateFieldValuesModel[]> {
    let endpoint = `${this.API_URL}/dashboard/?rID=TemplateValues`;

    if (templateId) {
      endpoint += `&TemplateID=${templateId}`;
    }
    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }
    if (fieldId) {
      endpoint += `&FieldID=${fieldId}`;
    }

    return this.http.get<any>(endpoint).pipe(
      catchError(err => throwError(err))
    );
  }

  /**
   * Saves a field value from the given field and template field models.
   * It will determine if the call would be insert or update the value.
   * 
   * @param value is the new value of the field
   * @param field is the original field to be updated
   * @param templateField is the template field data to be used
   * @returns an Observable that is called for saving the data.
   */
  saveTemplateFieldValueFromField(value: any, field: TemplateFieldValuesModel, templateField: TemplateFieldModel) {
    const isUpdate: boolean = field.ItemValue !== null && field.ItemValue !== undefined;

    // Send the template field id if it is an insert because we don't have the field's field ID property as it is not created yet.
    const fieldId = isUpdate ? field.fieldID : templateField.fieldid;

    return this.saveTemplateFieldValue(isUpdate, fieldId, templateField.fieldType, field.objecttype, field.itemname, value, field.itemID, field.itemname, templateField.clientid);
  }

  /**
   * Saves a template field value indicating the fields.
   * 
   * @param isUpdate indicates whether this is an update or insert
   * @param fieldId is the field id
   * @param fieldType is the field type
   * @param itemType is the item type
   * @param itemName is the item name
   * @param fieldValue is the value
   * @param itemId is the item id
   * @param objectTypeName is the object type name
   * @param clientId is the client id
   * @returns an Observable that comes from the call to update or insert the value on backend.
   */
  private saveTemplateFieldValue(isUpdate: boolean, fieldId: string | number, fieldType: string, itemType: string, itemName: string, fieldValue: string | number, itemId: string | number, objectTypeName: string = '', clientId: string | number = '') {
    let endpoint = '';
    let body: any = {}
    if (isUpdate) {
      endpoint = `${this.API_URL}/dashboard/?rID=UpdateTemplateField`;
    }
    else {
     endpoint = `${this.API_URL}/dashboard/?rID=InsertTemplateField`;
    }

    body = {
      Data: {
        ItemType: itemType,
        ItemName: itemName,
        ItemID: itemId,
        FieldID: fieldId,
        FieldType: fieldType,
        FieldValue: fieldValue,
        companyid: clientId,
        objecttypename: objectTypeName,
      }
    };

    return this.http.post<any>(endpoint, JSON.stringify(body), this.getRequestHeaders())
      .pipe(
        catchError(err => throwError(err))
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


import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from './../../app.config';

@Injectable({ providedIn: 'root', })
export class CustomTemplateService {
  config: any;
  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager) {
    this.config = _config.getConfig();
  }
  private readonly API_URL = this._config.config.apiURL;

  uploadFile(ClientID, ID, fileInfo, isPublic) {
    var endpoint = `${this.API_URL}${'/uploads/?rID=UploadForm'}`;
    if (isPublic) {
      endpoint = `${this.API_URL}${'/public/?rID=UploadForm'}`;
    }
    endpoint += `${'&Type=Field'}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    if (ID)
      endpoint += `${'&ID='}${ID}`;
    return this.http.post<any>(endpoint, fileInfo, {
      headers: new HttpHeaders({
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addObject(initialObjectId, FieldID, objectInfo, isPublic?) {
    let endpoint = `${this.API_URL}/template/?rID=SaveTemplatePortalObject&ObjectID=0&ItemType=${objectInfo.ItemType}`;
    if (isPublic)
      endpoint = `${this.API_URL}/public/?rID=SaveTemplatePortalObject&ObjectID=0&ItemType=${objectInfo.ItemType}`;

    if (initialObjectId)
      endpoint += `&ItemID=${initialObjectId}`;
    if (FieldID)
      endpoint += `&FieldID=${FieldID}`;
    if (objectInfo.ObjectItemType)
      endpoint += `&ObjectItemType=${objectInfo.ObjectItemType}`;
    if (objectInfo.ObjectItemID)
      endpoint += `&ObjectItemID=${objectInfo.ObjectItemID}`;
    if (objectInfo.ObjectItemName)
      endpoint += `&ObjectItemName=${encodeURIComponent(objectInfo.ObjectItemName)}`;
    if (objectInfo.ObjectItemClientID) {
      endpoint += `&ObjectItemClientID=${objectInfo.ObjectItemClientID}`;
    }

    return this.http.get<any>(endpoint, {
      headers: new HttpHeaders({
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  removeObject(ObjectID, ItemType, isPublic?, permalink?) {
    let endpoint = `${this.API_URL}/template/?rID=DeleteTemplatePortalObject`;
    if (isPublic)
      endpoint = `${this.API_URL}/public/?rID=DeleteTemplateFormPortalObject`;

    if (ItemType == "FormInstance")
      endpoint += "&ItemType=" + ItemType

    if (ObjectID)
      endpoint += `&ObjectID=${ObjectID}`;

    if (isPublic)
      endpoint += `&Permalink=${permalink}`;

    return this.http.get<any>(endpoint, {
      headers: new HttpHeaders({
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFieldPassword(ItemID, ItemType, Type, FieldID, UniCode, Key) {
    let endpoint = `${this.API_URL}/credentials/?rID=GetFieldPassword`;

    endpoint += "&ItemID=" + ItemID;
    endpoint += "&ItemType=" + ItemType;
    endpoint += "&Type=" + Type;
    endpoint += "&FieldID=" + FieldID;
    endpoint += "&unicode=" + UniCode;
    endpoint += "&Key=" + Key;

    return this.http.get<any>(endpoint, {
      headers: new HttpHeaders({
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  editField(data): Observable<any> {
    let endpoint = `${this.API_URL}/admin/submit/sitesettings/?rID=SaveTemplateSectionField`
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
}

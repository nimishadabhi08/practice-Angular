import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import HttpStatusCode from '../services/http-status-code.enum';
import { catchError } from 'rxjs/operators';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { AppConfig } from '../app.config';
import { Router } from '@angular/router';
import { GlobalConstants } from '../core/helpers/global-constants';

@Injectable({
  providedIn: 'root'
})
export class PublicService {
  config: any;

  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager) {
    this.config = _config.getConfig();
  }

  public API_URL = this._config.config.apiURL;

  getPublicObjectList(itemType: string): Observable<any> {
    let endpoint = `${this.API_URL}${'/public/?rID=PublicObjectList&Version=2'}`;

    if (itemType)
      endpoint += `${'&ItemType='}${itemType}`;
    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;

    return this.http.post<any>(endpoint, JSON.stringify(this.getPostData()), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPublicObject(itemType: string, id: string): Observable<any> {
    let endpoint = `${this.API_URL}${'/public/?rID=PublicObject&DDOut=JStr'}`;

    if (itemType)
      endpoint += `${'&ItemType='}${itemType}`;
    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;
    if (id)
      endpoint += `${'&Data='}${id}`;

    return this.http.post<any>(endpoint, JSON.stringify(this.getPostData()), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getKBPermalink(ClientID, KBID): Observable<any> {
    let endpoint = `${this.API_URL}${'/public/?rID=KBPermalink&ItemType=KB'}`;

    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;
    if (KBID)
      endpoint += `${'&KBID='}${KBID}&${'&ItemId='}${KBID}`;

    return this.http.post<any>(endpoint, JSON.stringify(this.getPostData()), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSharedCredentialDetails(id: string): Observable<any> {
    let endpoint = `${this.API_URL}${'/public/?rID=PublicPassword'}`;

    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;
    if (id)
      endpoint += `${'&Data='}${id}`;

    return this.http.post<any>(endpoint, JSON.stringify(this.getPostData()), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPublicFolder(): Observable<any> {
    let endpoint = `${this.API_URL}${'/public/?rID=GetPublicFolder'}`;

    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;

    return this.http.post<any>(endpoint, JSON.stringify(this.getPostData()), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFolders(itemType: string, id: string): Observable<any> {
    let endpoint = `${this.API_URL}${'/public/?rID=Folders'}`;

    if (itemType)
      endpoint += `${'&ItemType='}${itemType}`;
    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;
    if (id)
      endpoint += `${'&Data='}${id}`;

    return this.http.post<any>(endpoint, JSON.stringify(this.getPostData()), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public downloadFolderFile(itemId: string, folderId: string, folderFileId :string, clientID, fileName, itemType: string) {
    let endpoint = `${this.API_URL}${'/public/?rID=FolderFile'}`;

    if (itemType)
      endpoint += `${'&ItemType='}${itemType}`;
    if (itemId)
      endpoint += `${'&ItemID='}${itemId}`;
    if (folderId)
      endpoint += `${'&FolderID='}${folderId}`;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;
    if (folderFileId)
      endpoint += `${'&FolderFileID='}${folderFileId}`;

    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;

    return this.http.post(endpoint, JSON.stringify(this.getPostData()), {
      responseType: "blob",
      headers: new HttpHeaders().append("Content-Type", "application/json")
    }).subscribe(resp => {
      //Resp: file stream
      this.downloadFile(resp,fileName);
    })
  }

  downloadFile(data,fileName) {
    const downloadURL = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = downloadURL;
    link.download = fileName;
    link.click();

    setTimeout(() => {
      link.remove();
    });
  }

  getRevisions(url: any): Observable<any> {
    let endpoint = url;

    return this.http.post<any>(endpoint, JSON.stringify(this.getPostData()), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFormDetails(id: string): Observable<any> {
    let endpoint = `${this.API_URL}${'/public/?rID=AddFormInstance&ItemType=Form'}`;

    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;
    if (id)
      endpoint += `${'&Data='}${id}`;

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addViewForms(ClientID, Value) {
    let endpoint = `${this.API_URL}/public/?rID=SubmitInfoFormInstance&ItemType=FormInstance&Method=Edit`;

    if (ClientID)
      endpoint += `&CLientID=${ClientID}`;

    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;

    return this.http.post(endpoint, Value.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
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

  getFoldersForView(ClientID: string,ItemID: string): Observable<any> {
    let endpoint = `${this.API_URL}${'/public/?rID=Folders&ItemType=KB'}`;

    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    if (GlobalConstants.public.permalink)
      endpoint += `${'&Permalink='}${GlobalConstants.public.permalink}`;
    if (ItemID)
      endpoint += `${'&KBID='}${ItemID}${'&ItemId='}${ItemID}`;

    return this.http.post<any>(endpoint, JSON.stringify(this.getPostData()), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  // SET HEADERS
  protected getPostData() {
    const data = {
      Data: {
        GlobalPublicPassword: GlobalConstants.public.globalpublicPassword,
        EncryptionKey: GlobalConstants.public.encryptionKey,
        PublicPassword: GlobalConstants.public.publicPassword
      }
    };

    return data;
  }

}


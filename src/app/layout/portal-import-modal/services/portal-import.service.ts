import { Injectable, NgZone } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject, of, throwError, iif, from } from 'rxjs';
import { ImportStateSuccessResponse } from '../models/responses/import-state-success-response';
import { tap, catchError, filter, mergeMap, map } from 'rxjs/operators';
import { ImportKey } from '../models/import-key';
import { Router } from '@angular/router';
import { AppConfig } from './../../../app.config';
import { ToastrService } from 'ngx-toastr';
import { HttpHeaders } from '@angular/common/http';
import { HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class PortalImportService {
  public loginError$ = new Subject<void>();

  private readonly API_URL = this._config.config.apiURL;


  constructor(
    private _router: Router,
    private _ngZone: NgZone,
    private _http: HttpClient,
    private _config: AppConfig,
    private _toastr: ToastrService
  ) { }

  get clientID(): string {
    var current_user = JSON.parse(localStorage['current_user']);
    if (current_user.AccessLevel == 0) {
      return current_user.AccessLevelIntValue;
    }
    else {
      return current_user.CompanyID;
    }
  }

  get handleLoginFail() {
    return tap((response: any) => {
      if (response && response.Login && (response.Login === 'Failed' || response.Login.toString().indexOf('Failed') > -1)) {
        this.loginError$.next();
        this._ngZone.run(() => this._router.navigate(['/login']));
      }
    });
  }

  get catchFailedRequest() {
    return catchError((error: HttpErrorResponse) => {
      if (error && error.statusText) {
        this._toastr.error(error.statusText);
      }

      return of(error);
    });
  }

  generalInfo(type: string): Observable<ImportStateSuccessResponse> {
    return this._http.get<ImportStateSuccessResponse>(`${this.API_URL}/import/?rID=Import&Type=${type}`)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  confirmUploaded(type: string): Observable<any> {
    return this._http.get<any[]>(`${this.API_URL}/import/?rID=Import2&Type=${type}`)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }


  importFile(type: string, overwrite?: boolean, isCompanyImport?: boolean): Observable<{ Import: string }> {

    let url = `${this.API_URL}/import/?rID=Import3&Type=${type}`;

    if ((isCompanyImport == undefined || isCompanyImport == false) && type == "Contacts") {
      url = `${this.API_URL}/import/?rID=Import3&Type=${type}&clientID=${this.clientID}&TemplateFieldsTo=Contact`;
    }

    else if (isCompanyImport === true && type == "Contacts") {
      url = `${this.API_URL}/import/?rID=Import3&Type=${type}&clientID=${this.clientID}&TemplateFieldsTo=Company`;
    }


    let body = new HttpParams();
    body = body.set('overwrite', '1');

    if (overwrite != undefined) {
      if (overwrite) {
        body = body.set('overwrite', '1');
      }
      else {
        body = body.set('overwrite', '0');
      }
    } else {
      body = body.set('overwrite', '0');
    }
    return this._http.post<void>(url, body)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  uploadLogs(file: File, extraFields = {}): Observable<any> {

    let url = `${this.API_URL}/uploads/?rID=Import&Type=Agent`;

    const request = new FormData();

    request.set('FILE1', file, file.name);

    if (extraFields) {
      for (let key in extraFields) {
        request.set(key, extraFields[key]);
      }
    }

    return this._http.post<void>(url, request)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  uploadDocument(path: string, file: File, extraFields = {}): Observable<any> {
    const request = new FormData();

    request.set('FILE1', file, file.name);

    if (extraFields) {
      for (let key in extraFields) {
        request.set(key, extraFields[key]);
      }
    }

    return this._http.post<void>(path, request)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  uploadExtraFiles(type: string, file: File): Observable<any> {
    const request = new FormData();

    request.set('file', file, file.name);

    return this._http.post<void>(`${this.API_URL}/uploads/?rID=UploadImportForm&Type=${type}&clientID=${this.clientID}`, request)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail
      );
  }

  addDeviceCollector(request: AddCollectorParams, fileName: string, fileExtension: string) {

    return this._http.get(`/portal3/ajax-updates/devices/?rID=AddAPICollector`, {
      withCredentials: true,
      responseType: 'blob' as 'json',
      params: { ...request },
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9'
      }
    })
      .pipe(
        this.handleLoginFail,
        this.catchFailedRequest,
        tap((response: Blob) => response instanceof HttpErrorResponse || this._downloadFile(response, fileName, fileExtension)),
        mergeMap((response: Blob) => from(response['text']())),
        map((decoded: any) => {
          try {
            const json = JSON.parse(decoded);
            return json;
          }
          catch (err) {
            return null;
          }
        }),
      );
  }

  addADSyncCollector(request: AddCollectorParams, fileName: string, fileExtension: string, typePoint = 'AddAPICollector') {
    const body = new URLSearchParams();
    body.set('ClientID', request.ClientID);
    body.set('ContactTypeID', request.ContactTypeID);
    body.set('AccountTypeID', request.AccountTypeID);
    body.set('SiteID', request.SiteID);
    body.set('AgentName', request.AgentName);
    body.set('txt', request.txt);
    body.set('NoEmail', request.NoEmail);
    body.set('ExcludeUserNames', request.ExcludeUserNames);
    body.set('ExcludeEmailAddresses', request.ExcludeEmailAddresses);
    body.set('DistinguishedName', request.DistinguishedName);
    body.set('DefaultPasswordType', request.DefaultPasswordType);
    body.set('UpdateContactTypeForExistingContact', request.UpdateContactTypeForExistingContact);
    body.set('EncryptionKey', request.EncryptionKey);
    body.set('UpdateAccountTypeForExistingAccount', request.UpdateAccountTypeForExistingAccount);
    body.set('ServiceAccontDistinguishedName', request.ServiceAccontDistinguishedName);
    return this._http.post(`/api/portal4/import/?rID=${typePoint}`, body.toString(), {
      withCredentials: true,
      responseType: 'blob' as 'json',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9'
      }
    })
      .pipe(
        this.handleLoginFail,
        this.catchFailedRequest,
        tap((response: Blob) => response instanceof HttpErrorResponse || this._downloadADsyncFile(response, fileName, fileExtension)),
        mergeMap((response: Blob) => from(response['text']())),
        map((decoded: any) => {
          try {
            const json = JSON.parse(decoded);
            return json;
          }
          catch (err) {
            return null;
          }
        }),
      );
  }

  addCollector(request: AddCollectorParams, fileName: string, fileExtension: string, typePoint = 'AddAPICollector') {
    return this._http.get(`/api/portal4/import/?rID=${typePoint}`, {
      withCredentials: true,
      responseType: 'blob' as 'json',
      params: { ...request },
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9'
      }
    })
      .pipe(
        this.handleLoginFail,
        this.catchFailedRequest,
        tap((response: Blob) => response instanceof HttpErrorResponse || this._downloadFile(response, fileName, fileExtension)),
        mergeMap((response: Blob) => from(response['text']())),
        map((decoded: any) => {
          try {
            const json = JSON.parse(decoded);
            return json;
          }
          catch (err) {
            return null;
          }
        }),
      );
  }

  downloadADSyncUninstallAgent() {
    return this._http.get(`/api/portal4/import/?rID=DownloadUninstallADPasswordSyncAgent`, {
      withCredentials: true,
      responseType: 'blob' as 'json',
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9'
      }
    })
      .pipe(
        this.handleLoginFail,
        this.catchFailedRequest,
        tap((response: Blob) => response instanceof HttpErrorResponse || this._downloadFile(response, "uninstall-ad-password-sync", "txt")),
        mergeMap((response: Blob) => from(response['text']())),
        map((decoded: any) => {
          try {
            const json = JSON.parse(decoded);
            return json;
          }
          catch (err) {
            return null;
          }
        }),
      );
  }

  downloadNetworkDiscoveryAgent(request: AddCollectorParams, fileName: string, fileExtension: string) {
    const body = new URLSearchParams();
    body.set('Credentials', request.snmpCredentials);
    var endpoint = `/api/portal4/import/?rID=AddNetworkDiscoveryAgent&DDOut=JStr&ClientID=${request.ClientID}&SiteID=${request.SiteID}&AgentName=${request.AgentName}&IPFirst=${request.snmpStart}&IPLast=${request.snmpEnd}&IP=${request.strlimitedInfo}&Port=${request.snmpPort}&Protocol=${request.snmpProtocol}&Timeout=${request.snmpTimeout}&txt=${request.txt}&Community=${request.snmpCommunity}`;
    if (request.Offline) {
      endpoint += '&Offline=1';
    }
    return this._http.post(endpoint, body.toString(), {
      withCredentials: true,
      responseType: 'blob' as 'json',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9'
      }
    })
      .pipe(
        this.handleLoginFail,
        this.catchFailedRequest,
        tap((response: Blob) => response instanceof HttpErrorResponse || this._downloadADsyncFile(response, fileName, fileExtension)),
        mergeMap((response: Blob) => from(response['text']())),
        map((decoded: any) => {
          try {
            const json = JSON.parse(decoded);
            return json;
          }
          catch (err) {
            return null;
          }
        }),
      );
  }


  updateCollector(request: AddCollectorParams, collectorID) {

    var data = {
      Data: request
    }

    const endpoint = `${'/api/portal4/updates/?rID=UpdateCollector&ID=' + collectorID}`;
    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteKey(description: string) {
    return this._http.get(`${this.API_URL}/import/?rID=APIImportKeyDelete&KeyDescription=${description}`)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  sitesList(ClientID: string, rID = 'SiteList'): Observable<any> {
    return this._http.get(`${this.API_URL}/updates/dropdowns/?rID=${rID}&ClientID=${ClientID}`)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  devicesList(): Observable<any> {
    return this._http.get(`${this.API_URL}/updates/dropdowns/?rID=Types&ItemType=Device`)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  contactsList(): Observable<any> {
    return this._http.get(`${this.API_URL}/updates/dropdowns/?rID=Types&ItemType=Contact`)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  accountList(): Observable<any> {
    return this._http.get(`${this.API_URL}/updates/dropdowns/?rID=Types&ItemType=Account`)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  importKeys(): Observable<ImportKey[]> {
    return this._http.get<ImportKey[]>(`${this.API_URL}/import/?rID=APIImportKeys`)
      .pipe(
        this.catchFailedRequest,
        this.handleLoginFail,
      );
  }

  private _downloadADsyncFile(data: Blob, fileName: string, ext: string) {
    {

      var doDownload = function () {
        const downloadURL = window.URL.createObjectURL(data);
        const link = document.createElement('a');
        link.href = downloadURL;
        link.download = `${fileName}.${ext}`;
        link.click();

        setTimeout(() => {
          link.remove();
        });

      }

      let reader = new FileReader();
      reader.addEventListener("load", () => {
        try {
          var result = atob(reader.result.toString().replace("data:text/html;base64,", ""));
          try {
            var resJson = JSON.parse(result);
            if (resJson.Success == false) {
              this._toastr.error(resJson.Message);
            }
          }
          catch {
            doDownload();
          }
        }
        catch {
          doDownload();
        }
      }, false);

      reader.readAsDataURL(data);
    }
  }

  private _downloadFile(data: Blob, fileName: string, ext: string) {
    const downloadURL = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = downloadURL;
    link.download = `${fileName}.${ext}`;
    link.click();

    setTimeout(() => {
      link.remove();
    });
  }

  addPortalRotateCollector(request: any, fileName: string, fileExtension: string, typePoint = 'AddAPICollector') {
    const body = new URLSearchParams();
    body.set('ClientID', request.ClientID);
    body.set('ContactTypeID', request.ContactTypeID ? request.ContactTypeID : 0);
    body.set('TypeName', request.TypeName);
    body.set('TypeID', request.TypeID);
    body.set('SiteID', request.SiteID);
    body.set('AgentName', request.AgentName);
    body.set('txt', request.txt);
    body.set('NoEmail', request.NoEmail);
    body.set('ExcludeUserNames', request.ExcludeUserNames);
    body.set('ExcludeEmailAddresses', request.ExcludeEmailAddresses);
    body.set('DistinguishedName', request.DistinguishedName);
    body.set('DefaultPasswordType', request.DefaultPasswordType);
    body.set('UpdateContactTypeForExistingContact', request.UpdateContactTypeForExistingContact);
    body.set('EncryptionKey', request.EncryptionKey);
    body.set('UpdateAccountTypeForExistingAccount', request.UpdateAccountTypeForExistingAccount);
    body.set('ServiceAccontDistinguishedName', request.ServiceAccontDistinguishedName);
    body.set('PasswordPolicy', request.PasswordPolicy);
    return this._http.post(this.API_URL + `/import/?rID=AddPortalRotateCollector`, body.toString(), {
      withCredentials: true,
      responseType: 'blob' as 'json',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9'
      }
    })
      .pipe(
        this.handleLoginFail,
        this.catchFailedRequest,
        tap((response: Blob) => response instanceof HttpErrorResponse || this._downloadADsyncFile(response, fileName, fileExtension)),
        mergeMap((response: Blob) => from(response['text']())),
        map((decoded: any) => {
          try {
            const json = JSON.parse(decoded);
            return json;
          }
          catch (err) {
            return null;
          }
        }),
      );

  }

  getContactsAccounts() {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=Types&ItemType=ContactsAccounts`;

    return this._http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updatePortalRotateCollector(request: any, ClientID: any) {
    var data = {
      Data: request
    }

    const endpoint = `${'/api/portal4/view/collectors/?rID=EditPortalRotateCollector&ClientID=' + ClientID}`;
    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  savePortalRotateSetting(data) {
    const endpoint = `${this._config.config.apiURL + '/admin/Integrations/?rID=Office365AuthSettingPortalRotateUpdate'}`;

    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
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

}


export interface AddCollectorParams {
  ClientID?: string;
  SiteID?: string;
  AgentName?: string;
  txt?: string;
  LCase?;
  Quite?;
  Type?: string;
  KeyName?: string;
  DeviceTypeID?: string;
  ContactTypeID?: string;
  NoEmail?: string;
  strAsPowerShell?: string;
  ExcludeUserNames?: string;
  ExcludeEmailAddresses?: string;
  DistinguishedName?: string;
  DefaultPasswordType?: string;
  UpdateContactTypeForExistingContact?: string;
  UpdateAccountTypeForExistingAccount?: string;
  EncryptionKey?: string;
  AccountTypeID?: string;
  ServiceAccontDistinguishedName?: string;
  Offline?: string;
  strlimitedInfo?: string;
  snmpPort?: string;
  snmpProtocol?: string;
  snmpTimeout?: string;
  snmpStart?: string;
  snmpEnd?: string;
  snmpCommunity?: string;
  snmpCredentials?: string;
  RefreshAD?: string;
}

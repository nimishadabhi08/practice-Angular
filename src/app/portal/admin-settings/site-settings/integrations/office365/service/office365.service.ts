import { Injectable } from '@angular/core';
import { catchError, concatMap, delay, map, take, takeUntil } from 'rxjs/operators';
import { throwError, Observable, from, Subject } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class Office365Service {
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365Settings';
  private readonly GET_EDITOR_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365EditorSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365SettingsUpdate';
  private readonly SAVE_EDITOR_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365EditorSettingsUpdate';
  private readonly ADD_AUTH_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365AuthSettingAdd';
  private readonly DELETE_AUTH_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365DeleteAuthSettings';
  private readonly AUTH_SETTING_DETAIL_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365AuthSettingDetails';
  private readonly UPDATE_AUTH_SETTING_DETAIL_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365AuthSettingDetailsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestOffice365AuthSettings';
  private readonly IMPORT_AGREEMENT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365ImportAgreements';
  private readonly IMPORT_CONTACT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365ImportContacts';
  private readonly IMPORT_ADMIN_LINK_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365ImportAdminLinks';
  private readonly IMPORT_LICENSES_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365ImportLicenses';
  private readonly TEST_SHAREPOINT_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestOffice365SharePointAuthSettings';
  private readonly IMPORT_DEVICES_URL = this._config.config.p5apiURL + '/admin/integrations/office365/importdevices';
  private readonly GET_OPEN_AI_SETTING_URL = this._config.config.p5apiURL + '/admin/integrations/office365/openaisettings';
  private readonly SAVE_OPEN_AI_SETTING_URL = this._config.config.p5apiURL + '/admin/integrations/office365/updateopenaisettings';
  private readonly TEST_OPEN_AI_SETTING_URL = this._config.config.p5apiURL + '/admin/integrations/office365/testopenaisettings';
  private readonly GET_UNINDEX_FILE_LIST = this._config.config.apiURL + '/admin/Integrations/?rID=Office365UnIndexFileListForOpenAIIndex';
  private readonly SUBMIT_INDEX_FILE = this._config.config.apiURL + '/admin/Integrations/?rID=Office365SubmitOpenAIIndexFileRequest';
  private readonly SYNC_USERS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365SyncUsers';
  private readonly UPDATE_AUTH_PORTAL_ROTATE_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365AuthSettingPortalRotateUpdate';
  private readonly EMAIL_AUTH_SETTING_ADD_URL = this._config.config.p5apiURL + '/admin/integrations/office365/emailauthsettingadd';
  private readonly EMAIL_AUTH_SETTING_LIST_URL = this._config.config.p5apiURL + '/admin/integrations/office365/emailauthsettinglist';
  private readonly DELETE_EMAIL_AUTH_SETTING_URL = this._config.config.p5apiURL + '/admin/integrations/office365/deleteemailauthsettings';
  private readonly EMAIL_AUTH_SETTING_DETAILS_URL = this._config.config.p5apiURL + '/admin/integrations/office365/emailauthsettingdetails';
  private readonly EMAIL_AUTH_SETTING_DETAILS_UPDATE_URL = this._config.config.p5apiURL + '/admin/integrations/office365/emailauthsettingdetailsupdate';

  public stopFileInxedProcess = new Subject();

  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {
  }

  getSetting(): Observable<any> {
    return this.http.get<any>(this.GET_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getEditorSetting(): Observable<any> {
    return this.http.get<any>(this.GET_EDITOR_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getOpenAISetting(): Observable<any> {
    return this.http.get<any>(this.GET_OPEN_AI_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAuthSettingDetails(authSettingID): Observable<any> {
    return this.http.get<any>(this.AUTH_SETTING_DETAIL_URL + "&SettingID=" + authSettingID)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testSetting(data): Observable<any> {
    const endpoint = `${this.TEST_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testSharePointSetting(data): Observable<any> {
    const endpoint = `${this.TEST_SHAREPOINT_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(data): Observable<any> {
    const endpoint = `${this.SAVE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveOpenAISetting(data): Observable<any> {
    const endpoint = `${this.SAVE_OPEN_AI_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testOpenAISetting(data): Observable<any> {
    const endpoint = `${this.TEST_OPEN_AI_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateEditorSettings(data): Observable<any> {
    const endpoint = `${this.SAVE_EDITOR_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateAuthSettingDetails(data): Observable<any> {
    const endpoint = `${this.UPDATE_AUTH_SETTING_DETAIL_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  savePortalRotateSetting(data): Observable<any> {
    const endpoint = `${this.UPDATE_AUTH_PORTAL_ROTATE_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addAuthSetting(data): Observable<any> {
    const endpoint = `${this.ADD_AUTH_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  delAuthSetting(data): Observable<any> {
    const endpoint = `${this.DELETE_AUTH_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  importContacts(): Observable<any> {
    return this.http.get<any>(this.IMPORT_CONTACT_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  importAgreements(AuthSettingID): Observable<any> {
    return this.http.get<any>(this.IMPORT_AGREEMENT_URL + "&AuthSettingID=" + AuthSettingID)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  importAdminLinks(): Observable<any> {
    return this.http.get<any>(this.IMPORT_ADMIN_LINK_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  syncUsers(authSettingID): Observable<any> {
    return this.http.get<any>(this.SYNC_USERS_URL + "&AuthSettingID=" + authSettingID)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  importLicenses(): Observable<any> {
    return this.http.get<any>(this.IMPORT_LICENSES_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  importDevices(): Observable<any> {
    return this.http.get<any>(this.IMPORT_DEVICES_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testEditor(): Observable<any> {
    var url = window.location.protocol + "//" + window.location.hostname + (window.location.port ? ':' + window.location.port : '')
    const endpoint = "https://www.siportal.net/portal3/tools/api/?apiID=TestOnPrem&URL=" + url;

    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*'
    });

    return this.http.get<any>(endpoint, headers)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  submitIndexFileRequest(data: any): Observable<any> {
    return this.http.post<any>(this.SUBMIT_INDEX_FILE, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getUnindexFileList(): Observable<any> {
    return this.http.get<any>(this.GET_UNINDEX_FILE_LIST)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Executes the process of File Index.
   *
   * @returns the execution result as an Observable
   */
  public executeFileIndexProcess() {
    let count: number = 0;
    let maxObjects: number = 0;
    let fileName: string = "";
    // First obtain the password objects to migrate
    return this.getUnindexFileList().pipe(
      take(1),
      // Split array and emit for every element
      concatMap(objects => {
        maxObjects = objects.Files.length;
        return from(objects.Files);
      }),
      // every 300 ms
      delay(300),
      // Call migrateObjectPasswords for every object
      concatMap((object: any) => {
        fileName = object.FileName;
        count++;
        // Map the response to an object that will contain the progress.
        return this.submitIndexFileRequest({ Data: object }).pipe(
          map(indexResponse => {
            return { response: indexResponse, count, currentItem: object, maxObjects, fileName: fileName };
          })
        );
      }),
      takeUntil(this.stopFileInxedProcess),
      catchError(err => {
        return throwError(err);
      }),
    )
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  emailAuthSettingAdd(data): Observable<any> {
    const endpoint = `${this.EMAIL_AUTH_SETTING_ADD_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  emailAuthSettingList(): Observable<any> {
    return this.http.get<any>(this.EMAIL_AUTH_SETTING_LIST_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteEmailAuthSetting(data): Observable<any> {
    const endpoint = `${this.DELETE_EMAIL_AUTH_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  emailAuthSettingDetails(authSettingID): Observable<any> {
    return this.http.get<any>(this.EMAIL_AUTH_SETTING_DETAILS_URL + "?SettingID=" + authSettingID)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  emailAuthSettingDetailsupdate(data): Observable<any> {
    const endpoint = `${this.EMAIL_AUTH_SETTING_DETAILS_UPDATE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

}

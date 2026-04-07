import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable, of } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class LicensingService {
  private readonly GET_LICENSING_URL = this._config.config.apiURL + '/admin/views/sitesettings/?rID=Licensing';
  private readonly CHECK_USAGE_URL = this._config.config.apiURL + '/admin/updates/sitesettings/?rID=LicenseCountDetails';
  private readonly TEST_CUSTOMER_ID_URL = this._config.config.apiURL + '/admin/updates/sitesettings/?rID=TestCustomerID';
  private readonly UPDATE_SETTINGS_URL = this._config.config.apiURL + '/admin/submit/sitesettings/?rID=SaveLicensing';
  private readonly UPLOAD_LICENSE_FILE_URL = this._config.config.apiURL + '/uploads/?rID=UploadPortalLicenseFile';
  private readonly CHECK_FOR_UPDATES_URL = this._config.config.apiURL + '/admin/updates/sitesettings/?rID=PortalUpdates';
  private readonly RESTORE_PREVIOUS_VERSION_URL = this._config.config.apiURL + '/admin/updates/sitesettings/?rID=RestoreConfig';
  private readonly CHANGE_GET_UPDATES_URL = this._config.config.apiURL + '/admin/updates/sitesettings/?rID=UpdateNotifyUpdates';
  private readonly UPDATE_STEP_1_URL = this._config.config.apiURL + '/admin/updates/sitesettings/?rID=BackupConfig';
  private readonly UPDATE_STEP_2_URL = this._config.config.apiURL + '/admin/updates/sitesettings/?rID=UpgradeConfig';
  private readonly UPGRADE_SCHEMA_URL = '/portal3/ajax-upgrade/?v4=1';
  private readonly UPGRADE_LOGS_URL = this._config.config.apiURL.replace("/portal4","") + '/ps/upgrade/';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient) {

  }

  getLicensing(): Observable<any> {
    return this._http.get<any>(this.GET_LICENSING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkUsage(data): Observable<any> {
    return this._http.post<any>(this.CHECK_USAGE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testCustomerId(data): Observable<any> {
    return this._http.post<any>(this.TEST_CUSTOMER_ID_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateSettings(data): Observable<any> {
    return this._http.post<any>(this.UPDATE_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  uploadLicenseFile(formData: FormData): Observable<any> {
    return this._http.post<any>(this.UPLOAD_LICENSE_FILE_URL, formData, {
      headers: new HttpHeaders({
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkForUpdates(data): Observable<any> {
    return this._http.post<any>(this.CHECK_FOR_UPDATES_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  restorePreviousVersion(data): Observable<any> {
    return this._http.post<any>(this.RESTORE_PREVIOUS_VERSION_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  changeGetUpdates(data): Observable<any> {
    return this._http.post<any>(this.CHANGE_GET_UPDATES_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateStep1(data): Observable<any> {
    return this._http.post<any>(this.UPDATE_STEP_1_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateStep2(data): Observable<any> {
    return this._http.post<any>(this.UPDATE_STEP_2_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  readUpgradeLogs(): Observable<string> {
    return this._http.get(this.UPGRADE_LOGS_URL, { responseType: 'text' })
      .pipe(
        catchError(err => {
          return of("");
        })
      );
  }

  upgradeSchema(): Observable<any> {
    return this._http.get<any>(this.UPGRADE_SCHEMA_URL, this.getRequestHeaders())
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

  protected getTextRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'text/plain; charset=utf-8'
    });
    return { headers: headers };
  }

}

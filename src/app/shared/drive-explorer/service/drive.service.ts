import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class DriveService {

  private readonly GET_DATA_URL = this._config.config.apiURL + '/sharepoint/?rID=GetData';
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=Office365Settings';
  private readonly GET_SITES_URL = this._config.config.apiURL + '/sharepoint/?rID=GetSites';
  private readonly GET_SITE_DRIVES_URL = this._config.config.apiURL + '/sharepoint/?rID=GetSiteDrives';
  private readonly GET_SITE_DRIVES_ROOT_ITEMS_URL = this._config.config.apiURL + '/sharepoint/?rID=GetSiteDriveRootItems';
  private readonly GET_SITE_DRIVES_CHILDREN_ITEMS_URL = this._config.config.apiURL + '/sharepoint/?rID=GetSiteDriveChildrenItems';

  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {
  }

  getData(data: any): Observable<any> {
    return this.http.post<any>(this.GET_DATA_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getO365Setting(): Observable<any> {
    return this.http.get<any>(this.GET_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSites(AuthSettingID): Observable<any> {
    return this.http.get<any>(this.GET_SITES_URL + "&AuthSettingID=" + AuthSettingID)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSiteDriveList(AuthSettingID,SiteId): Observable<any> {
    return this.http.get<any>(this.GET_SITE_DRIVES_URL + "&AuthSettingID=" + AuthSettingID + "&SiteId=" + SiteId)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSiteDriveRootItems(AuthSettingID, DriveId, skipToken): Observable<any> {
    return this.http.get<any>(this.GET_SITE_DRIVES_ROOT_ITEMS_URL + "&AuthSettingID=" + AuthSettingID + "&DriveId=" + DriveId + "&skipToken=" + skipToken)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSiteDriveChildrenItems(AuthSettingID, DriveId, DriveItemId, skipToken): Observable<any> {
    return this.http.get<any>(this.GET_SITE_DRIVES_CHILDREN_ITEMS_URL + "&AuthSettingID=" + AuthSettingID + "&DriveId=" + DriveId + "&DriveItemId=" + DriveItemId + "&skipToken=" + skipToken)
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

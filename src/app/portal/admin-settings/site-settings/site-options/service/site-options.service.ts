import { Injectable } from '@angular/core';
import { catchError, concatMap, delay, map, take, takeUntil } from 'rxjs/operators';
import { throwError, Observable, from, Subject } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { DeviceType } from '../../../groups-and-types/device-types/models/response/device-types.model';

@Injectable()
export class SiteOptionsService {
  private readonly GET_SITE_OPTIONS_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/siteoptions/siteoptions';
  private readonly UPDATE_SITE_OPTIONS_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/siteoptions/savesiteoptions';
  private readonly CREATE_COMPANY_CONTACT_TYPE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/siteoptions/createcompanycontacttype';
  private readonly UPDATE_COMPANY_CONTACT_TYPE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/siteoptions/updatecompanycontacttype';
  private readonly DELETE_COMPANY_CONTACT_TYPE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/siteoptions/deletecompanycontacttype';
  private readonly CHANGE_COMPANY_CONTACT_DISPLAY_ORDER_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/siteoptions/changecompanycontacttypeorder';
  private readonly GET_DEVICE_TYPES = this._config.config.p5apiURL + '/api/admin/groupstypes/gettypes?ItemType=Device';
  private readonly GET_UNINDEX_FILE_LIST = this._config.config.p5apiURL + '/api/admin/sitesettings/siteoptions/unindexfilelist';
  private readonly SUBMIT_INDEX_FILE = this._config.config.apiURL + '/admin/submit/sitesettings/?rID=SubmitIndexFileRequest';


  public stopFileInxedProcess = new Subject();

  constructor(
      private _config: AppConfig,
      protected http: HttpClient) { 

  }

  getUnindexFileList(): Observable<any> {
    return this.http.get<any>(this.GET_UNINDEX_FILE_LIST)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSiteOptions(): Observable<any> {
    return this.http.get<any>(this.GET_SITE_OPTIONS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateSettings(data: any): Observable<any> {
    return this.http.post<any>(this.UPDATE_SITE_OPTIONS_URL, JSON.stringify(data), this.getRequestHeaders())
    .pipe(
      catchError(err => {
        return throwError(err);
      })
    );
  }

  SubmitClientContactType(data: any): Observable<any> {
    let endpoint = this.CREATE_COMPANY_CONTACT_TYPE_URL;
    if (data.Data.ID != "0")
      endpoint = this.UPDATE_COMPANY_CONTACT_TYPE_URL;

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteCompanyContactType(data: any): Observable<any> {
    return this.http.post<any>(this.DELETE_COMPANY_CONTACT_TYPE_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  changeCompanyContactTypeOrder(data: any): Observable<any> {
    return this.http.post<any>(this.CHANGE_COMPANY_CONTACT_DISPLAY_ORDER_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Gets all the device types in an array when this observable has completed.
   * 
   * @returns an Observable of this HTTP call (GET)
   */
  getDeviceTypes(): Observable<DeviceType[]> {
    return this.http.get<any>(this.GET_DEVICE_TYPES)
      .pipe(
        catchError(err => {
          return throwError(err);
        }),
        map(response => response.DeviceTypes.slice(1)),
      );
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  submitIndexFileRequest(data: any): Observable<any> {
    return this.http.post<any>(this.SUBMIT_INDEX_FILE, JSON.stringify(data), this.getRequestHeaders())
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
            return { response: indexResponse, count, currentItem: object, maxObjects, fileName: fileName};
          })
        );
      }),
      takeUntil(this.stopFileInxedProcess),
      catchError(err => {
        return throwError(err);
      }),
    )
  }
}

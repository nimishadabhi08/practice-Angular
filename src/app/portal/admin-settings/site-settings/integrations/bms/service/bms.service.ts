import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class BMSService {
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=BMSSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=BMSSettingsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestBMS';
  private readonly DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=BMSDeviceTypeMappings';
  private readonly SITE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=BMSSiteMappings';
  private readonly IMPORT_DEVICE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=BMSImportDevices';
  private readonly IMPORT_CONTACT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=BMSImportContacts';
  private readonly DEVICE_TYPE_MAPPINGS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=BMSDeviceTypeRulesUpdate';
  private readonly DELETE_DEVICE_MAPPING_RULE = this._config.config.apiURL + '/admin/Integrations/?rID=DelMappingRule';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=BMSSiteMappingsUpdate';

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

  getDeviceTypeMappings(): Observable<any> {
    return this.http.get<any>(this.DEVICE_TYPE_MAPPINGS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSiteMappings(): Observable<any> {
    return this.http.get<any>(this.SITE_MAPPINGS_URL)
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

  updateDeviceTypeMappings(data): Observable<any> {
    const endpoint = `${this.DEVICE_TYPE_MAPPINGS_UPDATE_URL}`;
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

  importDevices(): Observable<any> {
    const endpoint = `${this.IMPORT_DEVICE_URL}`;
    const data = {
      ItemType :"BMS",
      Data: {
        
      }
    };
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  importContacts(): Observable<any> {
    const endpoint = `${this.IMPORT_CONTACT_URL}`;
    const data = {
      ItemType: "BMS",
      Data: {

      }
    };
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  delDeviceMappingRule(ruleID): Observable<any> {
    const endpoint = `${this.DELETE_DEVICE_MAPPING_RULE}`;
    const data = {
      Data: {
        Type: "Device",
        RuleID: ruleID
      }
    };
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public updateSiteMapping(data: any): Observable<any> {
    return this.http.post<any>(this.UPDATE_SITE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }
  
}

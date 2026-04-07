import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class PulsewayService {
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PulsewaySettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PulsewaySettingsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestPulseway';
  private readonly DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PulsewayDeviceTypeMappings';
  private readonly SITE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PulsewaySiteMappings';
  private readonly IMPORT_DEVICE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PulsewayImportDevices';
  private readonly DEVICE_TYPE_MAPPINGS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PulsewayDeviceTypeRulesUpdate';
  private readonly DELETE_DEVICE_MAPPING_RULE = this._config.config.apiURL + '/admin/Integrations/?rID=PulsewayDeviceTypeRulesDelete';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=PulsewaySiteMappingsUpdate';
  private readonly UPDATE_SITE_SITE_SYNC = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';
  private readonly UPDATE_SYNC_CUSTOM_FIELD = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationCustomFields';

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
        MappingRuleID: ruleID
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
  
  public updateDisableSiteSync(data: any): Observable<any> {
    const endpoint = `${this.UPDATE_SITE_SITE_SYNC}`;    
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateSyncCustomField(data: any): Observable<any> {
    const endpoint = `${this.UPDATE_SYNC_CUSTOM_FIELD}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }
}

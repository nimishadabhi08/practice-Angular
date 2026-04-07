import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class AteraService {

  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AteraSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AteraSettingsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestAtera';
  private readonly DEVICE_TYPE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AteraDeviceTypeMappings';
  private readonly SITE_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AteraSiteMappings';
  private readonly FOLDER_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AteraFolderMappings';
  private readonly IMPORT_DEVICE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AteraImportDevices';
  private readonly GET_IMPORT_DEVICE_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AteraImportDevicesSettings';
  private readonly IMPORT_CONTACT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AteraImportContacts';
  private readonly IMPORT_CONTRACT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=AteraImportContracts';
  private readonly UPDATE_SITE_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=AteraSiteMappingsUpdate';
  private readonly UPDATE_FOLDER_MAPPING_URL = this._config.config.apiURL + '/admin/integrations/?rID=AteraFolderMappingsUpdate';
  private readonly DEVICE_TYPE_MAPPINGS_UPDATE_URL = this._config.config.apiURL + '/admin/integrations/?rID=AteraDeviceTypeMappingsUpdate';

  private readonly TOGGLE_INTEGRATION_SYNC_DEVICE_DELETION_URL = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationSyncDeviceDeletion';
  private readonly TOGGLE_INTEGRATION_SYNC_SITE_URL = this._config.config.apiURL + '/admin/updates/?rID=ToggleIntegrationDisableSiteSync';
  private readonly TOGGLE_INTEGRATION_SYNC_SNMP_DEVICES_URL = this._config.config.apiURL + '/admin/updates/?rID=UpdateAteraSNMPDevicesSync';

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

  getImportDeviceSetting(): Observable<any> {
    return this.http.get<any>(this.GET_IMPORT_DEVICE_SETTING_URL)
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

  getFolderMappings(): Observable<any> {
    return this.http.get<any>(this.FOLDER_MAPPINGS_URL)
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

  importDevices(page): Observable<any> {
    var endpoint = `${this.IMPORT_DEVICE_URL}`;
    endpoint = endpoint + "&page=" + page;
    const data = {
      ItemType:"Atera",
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
      ItemType: "Atera",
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

  imprtContracts(): Observable<any> {
    const endpoint = `${this.IMPORT_CONTRACT_URL}`;
    const data = {
      ItemType: "Atera",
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

  public updateSiteMapping(data: any): Observable<any> {
    return this.http.post<any>(this.UPDATE_SITE_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateFolderMapping(data: any): Observable<any> {
    return this.http.post<any>(this.UPDATE_FOLDER_MAPPING_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  toggleIntegrationSyncDeviceDeletion(): Observable<any> {
    const endpoint = `${this.TOGGLE_INTEGRATION_SYNC_DEVICE_DELETION_URL}`;
    const data = {
      ItemType: "Atera",
      Data: {}
    };
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  toggleIntegrationSyncSite(data): Observable<any> {
    const endpoint = `${this.TOGGLE_INTEGRATION_SYNC_SITE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  toggleIntegrationSyncSNMPDevices(data): Observable<any> {
    const endpoint = `${this.TOGGLE_INTEGRATION_SYNC_SNMP_DEVICES_URL}`;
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

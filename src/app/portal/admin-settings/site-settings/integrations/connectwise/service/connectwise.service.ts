import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class ConnectWiseService {



  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseSettingsUpdate';
  private readonly TEST_INTEGRATION_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestConnectwiseIntegrator';
  private readonly TEST_KEY_URL = this._config.config.apiURL + '/admin/Integrations/?rID=TestConnectwiseKeys';

  private readonly GET_CALLBACK_API_URLS = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseCallbackAPIURLs';
  private readonly GET_ONEWAYSYNC_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseOneWaySyncSettings';
  private readonly GET_TWOWAYSYNC_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseTwoWaySyncSettings';
  private readonly GET_CONTACT_OPTION_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseContactOptions';
  private readonly GET_CONFIGURATION_MAPPINGS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseConfigurationMappings';
  private readonly GET_AGREEMENT_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseAgreementOptions';
  private readonly GET_SITE_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseSiteOptions';
  private readonly GET_DISPLAY_COMPANIES_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseDisplayCompanies';
  private readonly GET_KB_OPTION_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseKBOptions';

  private readonly ONE_WAY_SYNC_OPTIONS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseOneWaySyncSettingsUpdate';
  private readonly TWO_WAY_SYNC_OPTIONS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseTwoWaySyncSettingsUpdate';
  private readonly UPDATE_CONTACT_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseContactOptionsUpdate';
  private readonly UPDATE_KB_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseKBOptionsUpdate';
  private readonly UPDATE_AGREEMENT_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseAgreementOptionsUpdate';
  private readonly IMPORT_AGREEMENT_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseImportAgreements';

  private readonly UPDATE_SITE_OPTIONS_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseSiteOptionsUpdate';

  private readonly IMPORT_CUSTOMER_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseImportCompany';

  private readonly CONFIGURATION_MAPPINGS_UPDATE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseConfigurationMappingsUpdate';

  private readonly RESYNC_COMPANY_LIST_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseResyncCompanyList';
  private readonly RESYNC_COMPANY_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseResyncCompany';

  private readonly RESYNC_COMPANY_ITEM_URL = this._config.config.apiURL + '/admin/Integrations/?rID=ConnectwiseResyncCompanyItem';
  private readonly GET_PORTAL_SUBTYPE = this._config.config.apiURL + '/updates/dropdowns/?rID=PortalSubType&ItemType=KB';
  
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

  getResyncCompanyList(): Observable<any> {
    return this.http.get<any>(this.RESYNC_COMPANY_LIST_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getResyncCompany(foreignClientID): Observable<any> {
    return this.http.get<any>(this.RESYNC_COMPANY_URL + "&ForeignClientID=" + foreignClientID)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  resyncCompanyItem(data): Observable<any> {
    const endpoint = `${this.RESYNC_COMPANY_ITEM_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getConnectwiseCallbackAPIURLs(): Observable<any> {
    return this.http.get<any>(this.GET_CALLBACK_API_URLS)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getOneWaySyncOptions(): Observable<any> {
    return this.http.get<any>(this.GET_ONEWAYSYNC_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTwoWaySyncOptions(): Observable<any> {
    return this.http.get<any>(this.GET_TWOWAYSYNC_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getContactOptions(): Observable<any> {
    return this.http.get<any>(this.GET_CONTACT_OPTION_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAgreementOptions(): Observable<any> {
    return this.http.get<any>(this.GET_AGREEMENT_OPTIONS_URL)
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

  getConfigurationMappings(): Observable<any> {
    return this.http.get<any>(this.GET_CONFIGURATION_MAPPINGS_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getDisplayCompaniesSettings(): Observable<any> {
    return this.http.get<any>(this.GET_DISPLAY_COMPANIES_URL)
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

  testIntegrationURL(data): Observable<any> {
    const endpoint = `${this.TEST_INTEGRATION_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testKeyURL(data): Observable<any> {
    const endpoint = `${this.TEST_KEY_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateOneWaySyncOptions(data): Observable<any> {
    const endpoint = `${this.ONE_WAY_SYNC_OPTIONS_UPDATE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateTwoWaySyncOptions(data): Observable<any> {
    const endpoint = `${this.TWO_WAY_SYNC_OPTIONS_UPDATE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateContactOptions(data): Observable<any> {
    const endpoint = `${this.UPDATE_CONTACT_OPTIONS_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateAgreementOptions(data): Observable<any> {
    const endpoint = `${this.UPDATE_AGREEMENT_OPTIONS_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateSiteOptions(data): Observable<any> {
    const endpoint = `${this.UPDATE_SITE_OPTIONS_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  importAgreement(): Observable<any> {
    const endpoint = `${this.IMPORT_AGREEMENT_URL}`;

    var data = {
      Data: {}
    }

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  searchCompanies(FType: string, CTypeOper: string, CType: string, CStatusOper: string, CStatus: string, CNameOper: string, CTName: string, TerritoryOper: string, Territory: string): Observable<any> {
    return this.http.get<any>(this.GET_DISPLAY_COMPANIES_URL + "&FType=" + FType + "&CTypeOper=" + CTypeOper + "&CType=" + CType + "&CStatusOper=" + CStatusOper + "&CStatus=" + CStatus + "&CNameOper=" + CNameOper + "&CTName=" + CTName + "&TerritoryOper=" + TerritoryOper + "&Territory=" + Territory)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  importCustomers(data): Observable<any> {
    const endpoint = `${this.IMPORT_CUSTOMER_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateConfigurationMapping(data): Observable<any> {
    const endpoint = `${this.CONFIGURATION_MAPPINGS_UPDATE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getKBOptions(): Observable<any> {
    return this.http.get<any>(this.GET_KB_OPTION_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateKBOptions(data): Observable<any> {
    const endpoint = `${this.UPDATE_KB_OPTIONS_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPortalSubType(itemTypeID): Observable<any> {
    return this.http.get<any>(this.GET_PORTAL_SUBTYPE + "&ItemTypeID=" + itemTypeID)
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

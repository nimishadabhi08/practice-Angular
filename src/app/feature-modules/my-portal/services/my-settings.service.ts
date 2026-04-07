import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { MySettingsModel } from '../models/my-settings/my-settings.model';
import { RSSUpdateModel } from '../models/my-settings/rss-update-model';
import { EmailAlertModel } from '../models/my-settings/email-alert.model';
import { UpdateNotifyFrequencyModel } from '../models/my-settings/update-notify-frequency.model';
import { TestGAuthKeyModel } from '../models/my-settings/test-gauth-key.model';
import { GenerateSupportKeyModel } from '../models/my-settings/generate-support-key.model';
import { LogDetailsModel } from '../models/my-settings/log-details.model';
import { SwitchSupportKeyStateModel } from '../models/my-settings/switch-support-key-state.model';
import { UpdateUserSettingsModel } from '../models/my-settings/update-user-settings.model';
import { LanguageResponse } from '../models/my-settings/language-response.model';
import { catchError } from 'rxjs/operators';

@Injectable()
export class MySettingsService {
  private readonly MY_SETTINGS_URL: string = this._config.config.apiURL + '/admin/views/sitesettings/?rid=UserSettings';
  private readonly UPDATE_USER_SETTINGS_URL: string = this._config.config.apiURL + '/admin/submit/sitesettings/?rID=SaveUserSettings';
  private readonly SWITCH_RSS_URL: string = this._config.config.apiURL + '/admin/updates/usersettings/?rID=RSSUpdates&Type=';
  private readonly UPDATE_EMAIL_ALERT_URL: string = this._config.config.apiURL + '/admin/updates/usersettings/?rID=EmailAlert&Value=';
  private readonly UPDATE_NOTIFY_FREQ_URL: string = this._config.config.apiURL + '/admin/updates/usersettings/?rID=UpdateNotifyFrequency&Frequency=';
  private readonly TEST_GAUTH_URL: string = this._config.config.apiURL + '/admin/updates/usersettings/?rID=TestGAuth&Key=';
  private readonly GENERATE_SUPPORT_KEY_URL: string = this._config.config.apiURL + '/admin/updates/usersettings/?rID=GenerateSupportKey&TicketNumber=';
  private readonly GENERATE_CHROME_EXTENSION_KEY_URL: string = this._config.config.apiURL + '/chrome/?rID=GenerateChromeExtensionKey&name=';
  private readonly LOG_DETAILS_URL: string = this._config.config.apiURL + '/admin/views/sitesettings/?rID=GenerateSupportLogs&TicketNumber=';
  private readonly SWITCH_SUPPORT_KEY_STATE_URL: string = this._config.config.apiURL + '/admin/updates/?rID=EnableDisableSupportKey';
  private readonly DELETE_NOTIFICATION_URL: string = this._config.config.apiURL + '/admin/delete/?rID=DeleteNotification';

  private readonly SELECT_LANGUAGE_URL: string = this._config.config.apiURL + '/menu/?rID=Language&Language=';

  private readonly DEL_CHROME_EXTENSION_KEY_URL: string = this._config.config.apiURL + '/chrome/?rID=DelKey&id=';
  private readonly LOGOUT_CHROME_EXTENSION_URL: string = this._config.config.apiURL + '/chrome/?rID=Logout';
  private readonly COPY_CHROME_EXTENSION_KEY_URL: string = this._config.config.apiURL + '/chrome/?rID=CopyKey&id=';
  private readonly GET_CHROME_EXTENSION_KEY_LIST_URL: string = this._config.config.apiURL + '/chrome/?rID=GetChromeExtenstionKeyList';
  private readonly GET_Connectwise_EXTENSION_KEY_LIST_URL: string = this._config.config.apiURL + '/cwcontrol/?rID=GetCWControlExtenstionKeyList';
  private readonly GENERATE_Connectwise_EXTENSION_KEY_URL: string = this._config.config.apiURL + '/cwcontrol/?rID=GenerateExtensionKey&name=';
  private readonly LOGOUT_Connectwise_EXTENSION_URL: string = this._config.config.apiURL + '/cwcontrol/?rID=Logout';
  private readonly COPY_Connectwise_EXTENSION_KEY_URL: string = this._config.config.apiURL + '/cwcontrol/?rID=CopyKey&id=';
  private readonly DEL_Connectwise_EXTENSION_KEY_URL: string = this._config.config.apiURL + '/cwcontrol/?rID=DelKey&id=';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient) {
  }

  public getMySettings(): Observable<MySettingsModel> {
    return this._http.get<MySettingsModel>(this.MY_SETTINGS_URL);
  }

  public updateUserSettings(data: any): Observable<UpdateUserSettingsModel> {
    return this._http.post<UpdateUserSettingsModel>(this.UPDATE_USER_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public switchRSS(type: string, switchTo: boolean): Observable<RSSUpdateModel> {
    const endpoint = this.SWITCH_RSS_URL + type + '&Bool=' + switchTo;
    return this._http.get<RSSUpdateModel>(endpoint);
  }

  public updateEmailAlert(value: string): Observable<EmailAlertModel> {
    const endpoint = this.UPDATE_EMAIL_ALERT_URL + value;
    return this._http.get<EmailAlertModel>(endpoint);
  }

  public updateNotifyFrequency(value: string): Observable<UpdateNotifyFrequencyModel> {
    const endpoint = this.UPDATE_NOTIFY_FREQ_URL + value;
    return this._http.get<UpdateNotifyFrequencyModel>(endpoint);
  }

  public testGAuthKey(key: string): Observable<TestGAuthKeyModel> {
    const endpoint = this.TEST_GAUTH_URL + key;
    return this._http.get<TestGAuthKeyModel>(endpoint);
  }

  public generateSupportKey(key: string): Observable<GenerateSupportKeyModel> {
    const endpoint = this.GENERATE_SUPPORT_KEY_URL + key;
    return this._http.get<GenerateSupportKeyModel>(endpoint);
  }

  public generateChromeExtensionKey(name): Observable<any> {
    const endpoint = this.GENERATE_CHROME_EXTENSION_KEY_URL + name;
    return this._http.get<GenerateSupportKeyModel>(endpoint);
  }

  public delChromeExtensionKey(id): Observable<any> {
    const endpoint = this.DEL_CHROME_EXTENSION_KEY_URL + id;
    return this._http.get<GenerateSupportKeyModel>(endpoint);
  }

  public getChromeExtensionKeyList(): Observable<any> {
    const endpoint = this.GET_CHROME_EXTENSION_KEY_LIST_URL;
    return this._http.get<GenerateSupportKeyModel>(endpoint);
  }

  public copyChromeExtensionKey(id): Observable<any> {
    const endpoint = this.COPY_CHROME_EXTENSION_KEY_URL + id;
    return this._http.get<GenerateSupportKeyModel>(endpoint);
  }

  public logoutChromeExtension(id, loginCompany): Observable<any> {
    const endpoint = this.LOGOUT_CHROME_EXTENSION_URL + "&ID=" + id + "&LoginCompany=" + encodeURIComponent(loginCompany);
    return this._http.get<any>(endpoint);
  }

  public getLogDetails(ticketNumber: string): Observable<LogDetailsModel> {
    const endpoint = this.LOG_DETAILS_URL + ticketNumber;
    return this._http.get<LogDetailsModel>(endpoint);
  }

  public switchSupportKeyState(data: any): Observable<SwitchSupportKeyStateModel> {
    return this._http.post<SwitchSupportKeyStateModel>(this.SWITCH_SUPPORT_KEY_STATE_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public deleteNotification(data: any): Observable<any> {
    return this._http.post<any>(this.DELETE_NOTIFICATION_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public selectLanguage(languageCode: string): Observable<LanguageResponse> {
    return this._http.get<LanguageResponse>(this.SELECT_LANGUAGE_URL + languageCode);
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  public generateConnectwiseExtensionKey(name): Observable<any> {
    const endpoint = this.GENERATE_Connectwise_EXTENSION_KEY_URL + name;
    return this._http.get<GenerateSupportKeyModel>(endpoint);
  }

  public getConnectwiseExtensionKeyList(): Observable<any> {
    const endpoint = this.GET_Connectwise_EXTENSION_KEY_LIST_URL;
    return this._http.get<GenerateSupportKeyModel>(endpoint);
  }

  public logoutConnectwiseExtension(body): Observable<any> {
    const endpoint = this.LOGOUT_Connectwise_EXTENSION_URL;

    return this._http.post<any>(endpoint, body.toString(), {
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

  public copyCWExtensionKey(id): Observable<any> {
    const endpoint = this.COPY_Connectwise_EXTENSION_KEY_URL + id;
    return this._http.get<GenerateSupportKeyModel>(endpoint);
  }

  public delCwExtensionKey(id): Observable<any> {
    const endpoint = this.DEL_Connectwise_EXTENSION_KEY_URL + id;
    return this._http.get<GenerateSupportKeyModel>(endpoint);
  }

}

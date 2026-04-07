import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { LogsModel } from '../models/logs.model';
import { GenerateLogsModel } from '../models/generate-logs.model';

@Injectable()
export class LogsService {
  private readonly LOGS_URL = this._config.config.p5apiURL + '/api/admin/security/logs/getlogs?ItemType=';
  private readonly CLEAR_LOGS_URL = this._config.config.p5apiURL + '/api/admin/security/logs/clearlogs';
  private readonly GENERATE_LOGS_URL = this._config.config.p5apiURL + '/api/admin/security/logs/generatelogs?ItemType=';
  private readonly PWNED_LOGS_URL = this._config.config.p5apiURL + '/api/admin/security/logs/pwnedlogs';
  private readonly GENERATE_LOGS_URL_P4 = this._config.config.apiURL + '/admin/views/logs/?rID=GenerateLogs&ItemType=';


  constructor(
    private _config: AppConfig,
    private _http: HttpClient) {

  }

  public getLogs(type: string): Observable<LogsModel> {
    const endpoint = this.LOGS_URL + type;
    return this._http.get<LogsModel>(endpoint);
  }

  public getPwnedLogs(): Observable<any> {
    const endpoint = this.PWNED_LOGS_URL;
    return this._http.get<LogsModel>(endpoint);
  }

  public getLogsAsJson(type: string): Observable<LogsModel> {
    const endpoint = this.LOGS_URL + type;
    return this._http.get<LogsModel>(endpoint);
  }

  public clearLogsSubscription(data: any): Observable<any> {
    return this._http.post<any>(this.CLEAR_LOGS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public generateLogs(data: any): Observable<GenerateLogsModel> {
    const endpoint = this.GENERATE_LOGS_URL + data.itemType;
    const params = {
      ClientID: data.clientId,
      StartDate: data.startDate,
      EndDate: data.endDate,
      UserName: data.userName,
      UserID : data.userid,
      IPAddress: data.ipAddress,
      ObjectType: data.objectType,
      Title: data.title
    };

    return this._http.get<GenerateLogsModel>(endpoint, { params: params });
  }

  public generateAdminAccessLogs(data: any): Observable<GenerateLogsModel> {

    const endpoint = this.GENERATE_LOGS_URL + data.itemType;

    const params = {
      ClientID: data.clientId,
      StartDate: data.startDate,
      EndDate: data.endDate,
      UserId: data.userName,
      IPAddress: data.ipAddress,
      Title: data.title
    };

    return this._http.get<GenerateLogsModel>(endpoint, { params: params });
  }

  public generateLoginLogoutLogs(data: any): Observable<GenerateLogsModel> {
    const endpoint = this.GENERATE_LOGS_URL + data.itemType;

    const params = {
      LogType: data.logType,
      StartDate: data.startDate,
      EndDate: data.endDate,
      UserId: data.userName,
      IPAddress: data.ipAddress,
      ClientID: data.clientId,
    };

    return this._http.get<GenerateLogsModel>(endpoint, { params: params });
  }

  public generatePasswordAccessLogs(data: any): Observable<GenerateLogsModel> {
    const endpoint = this.GENERATE_LOGS_URL + data.itemType;

    const params = {
      ClientName: data.clientId,
      StartDate: data.startDate,
      EndDate: data.endDate,
      HostName: data.hostName,
      UserName: data.userName,
      LogType: data.hostType,
      IPAddress: data.ipAddress,
      Distinct: data.distinct
    };

    return this._http.get<GenerateLogsModel>(endpoint, { params: params });
  }

  public generatePasswordChangesLogs(data: any): Observable<GenerateLogsModel> {
    const endpoint = this.GENERATE_LOGS_URL + data.itemType;

    const params = {
      ClientID: data.clientId,
      StartDate: data.startDate,
      EndDate: data.endDate,
      HostName: data.hostName,
      UserName: data.userName,
      Title: data.title
    };

    return this._http.get<GenerateLogsModel>(endpoint, { params: params });
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}

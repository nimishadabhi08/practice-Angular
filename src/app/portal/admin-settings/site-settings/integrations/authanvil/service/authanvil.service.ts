import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthAnvilModel } from '../models/authanvil.model';

@Injectable()
export class AuthanvilService {
  private readonly GET_SETTINGS_URL = this._config.config.p5apiURL + '/api/admin/integrations/authanvil/settings';
  private readonly TEST_URL = this._config.config.p5apiURL + '/api/admin/integrations/authanvil/testauthanvil';
  private readonly UPDATE_SETTINGS_URL = this._config.config.p5apiURL + '/api/admin/integrations/authanvil/settingsupdate';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getSettings(): Observable<AuthAnvilModel> {
    return this._http.get<AuthAnvilModel>(this.GET_SETTINGS_URL);
  }

  public test(data: any): Observable<any> {
    return this._http.post<any>(this.TEST_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public updateSettings(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}

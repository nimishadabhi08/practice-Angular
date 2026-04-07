import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class ConnectWiseControlService {



  private readonly GET_SETTING_URL = this._config.config.p5apiURL + '/api/admin/integrations/connectwisecontrol/connectwisecontrolsettings';
  private readonly UPDATE_SETTINGS_URL = this._config.config.p5apiURL + '/api/admin/integrations/connectwisecontrol/updateconnectwisecontrolsettings';
  private readonly DEL_CONTROL_KEY_URL: string = this._config.config.apiURL + '/admin/integrations/?rID=CopyCWControlKey&id='; // not used
  private readonly LOGOUT_CONTROL_URL: string = this._config.config.apiURL + '/admin/integrations/?rID=Logout'; // not used
  private readonly COPY_CONTROL_KEY_URL: string = this._config.config.apiURL + '/admin/integrations/?rID=CopyCWControlKey&id='; // not used
  private readonly GET_CONTROL_KEY_LIST_URL: string = this._config.config.apiURL + '/admin/integrations/?rID=GetCWControlKeys'; // not used
  private readonly GENERATE_CONTROL_KEY_URL: string = this._config.config.apiURL + '/admin/integrations/?rID=GenerateConnectwiseControlKey&name='; // not used
  private readonly ENABLE_DISABLE_USER_ALLOW_CONNECTWISECONTROL_URL: string = this._config.config.p5apiURL + '/api/admin/integrations/connectwisecontrol/enabledisableuserconnectwisecontrol?userid=';
  private readonly ENABLE_DISABLE_ALL_USER_CONNECTWISECONTROL_URL: string = this._config.config.p5apiURL + '/api/admin/integrations/connectwisecontrol/enablealluserallowconnectwisecontrol';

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
         
  public updateSettings(data: any): Observable<any> {
    return this.http.post<any>(this.UPDATE_SETTINGS_URL, JSON.stringify(data), this.getRequestHeaders());
  }


  public generateControlKey(name): Observable<any> {
    const endpoint = this.GENERATE_CONTROL_KEY_URL + name;
    return this.http.get<any>(endpoint);
  }

  public enableDisableUserAccess(userid): Observable<any> {
    const endpoint = this.ENABLE_DISABLE_USER_ALLOW_CONNECTWISECONTROL_URL + userid;
    return this.http.get<any>(endpoint);
  }

  public enableForAllUsers(): Observable<any> {
    const endpoint = this.ENABLE_DISABLE_ALL_USER_CONNECTWISECONTROL_URL;
    return this.http.get<any>(endpoint);
  }

  public delControlKey(id): Observable<any> {
    const endpoint = this.DEL_CONTROL_KEY_URL + id;
    return this.http.get<any>(endpoint);
  }

  public getControlKeyList(): Observable<any> {
    const endpoint = this.GET_CONTROL_KEY_LIST_URL;
    return this.http.get<any>(endpoint);
  }

  public copyControlKey(id): Observable<any> {                                           
    const endpoint = this.COPY_CONTROL_KEY_URL + id;
    return this.http.get<any>(endpoint);
  }

  public logoutControlKey(id, loginCompany): Observable<any> {
    const endpoint = this.LOGOUT_CONTROL_URL + "&ID=" + id + "&LoginCompany=" + encodeURIComponent(loginCompany);
    return this.http.get<any>(endpoint);
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}

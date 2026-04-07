import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { MassRenameInfo } from '../models/mass-rename.model';

@Injectable()
export class MassRenameService {
  private readonly GET_MASS_RENAME_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/massrename/massrenameobjectattributes';
  private readonly SUBMIT_RENAME_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/massrename/savemassrenameobjectattributes';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getMassRenameInfo(): Observable<MassRenameInfo> {
    return this._http.get<MassRenameInfo>(this.GET_MASS_RENAME_URL);
  }

  public submitRename(data: any): Observable<any> {
    return this._http.post<any>(this.SUBMIT_RENAME_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }
}

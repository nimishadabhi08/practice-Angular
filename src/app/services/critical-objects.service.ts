import { Injectable } from '@angular/core';
import { AppConfig } from '../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CriticalObject } from '../shared/models/critical-object.model';

@Injectable({
  providedIn: 'root'
})
export class CriticalObjectsService {
  private readonly GET_CRITICAL_OBJECTS_URL: string = `${this._config.config.apiURL}/dashboard/?rID=CriticalObjects`;
  private readonly DELETE_CRITICAL_OBJECT_URL: string = `${this._config.config.apiURL}/delete/?rid=Entity&Type=CriticalObject&ID=`;
  private readonly SAVE_CRITICAL_OBJECT_URL: string = `${this._config.config.apiURL}/dashboard/?rid=SaveCriticalObject`;

  constructor(
    private _config: AppConfig,
    private _http: HttpClient
  ) { }

  public getCriticalObjects(clientId?): Observable<CriticalObject[]> {
    let endpoint = this.GET_CRITICAL_OBJECTS_URL;

    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }
    return this._http.get<CriticalObject[]>(endpoint);
  }

  public deleteCriticalObject(id: string): Observable<any> {
    return this._http.get<any>(this.DELETE_CRITICAL_OBJECT_URL + id);
  }

  public saveCriticalObject(data: any): Observable<any> {
    return this._http.post<any>(this.SAVE_CRITICAL_OBJECT_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }
}

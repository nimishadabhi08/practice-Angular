import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import HttpStatusCode from '../../services/http-status-code.enum';
import { catchError } from 'rxjs/operators';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from '../../app.config';
import { Router } from '@angular/router';
import { VMWareType } from '../../shared/models/enums/vmware-types.enum';

@Injectable({
  providedIn: 'root'
})
export class VMWareVMsService {
  config: any;
  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager) {
      this.config = _config.getConfig();
    }
  private readonly API_URL = this._config.config.apiURL;

  getQueryParam(type: string) {
    switch(type) {
      case VMWareType.vCenter:
        return '';
      case VMWareType.Cluster:
        return 'Cluster';
      case VMWareType.Datastore:
        return 'Datastore';
      case VMWareType.NetworkName:
        return 'NetworkName';
      case VMWareType.Host:
        return 'Host';
      case VMWareType.ResourcePool:
        return 'ResourcePool';
    }
  }

  getVMWareVMs(clientId: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/datagrids/?rID=WMwareWMList&version=2'}`;

    if (clientId != 0)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getVMWareVMsByType(type: string, value: string, vCenter: string, clientId: number): Observable<any> {
    let endpoint = `${this.API_URL}/view/devices/?rID=VMWareVMs&Type=${type}&VC=${vCenter}&${this.getQueryParam(type)}=${value}`;

    if (clientId != 0)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}


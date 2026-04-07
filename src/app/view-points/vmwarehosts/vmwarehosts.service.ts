import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import HttpStatusCode from '../../services/http-status-code.enum';
import { catchError } from 'rxjs/operators';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from '../../app.config';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class VMWareHostsService {
  config: any;
  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager) {
      this.config = _config.getConfig();
    }
  private readonly API_URL = this._config.config.apiURL;

  getVMWareHosts(clientId: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/datagrids/?rID=WMwareHostList&version=2'}`;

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


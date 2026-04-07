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
export class ServicesService {
  config: any;
  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager) {
      this.config = _config.getConfig();
    }
  private readonly API_URL = this._config.config.apiURL;

  getServiceList(id: number, clientId?: number, queryprms?: any): Observable<any> {
    let endpoint = `${this.API_URL}${'/datagrids/?rID=ServiceList&version=2'}`;

    if (id)
      endpoint += `${'&TypeID='}${id}`;
    if (queryprms)
      endpoint +=  queryprms;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getService(ItemID, Method) {
    let endpoint = `${this.API_URL}/view/Devices/?rID=Services&ItemType=Configuration`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (Method)
      endpoint += `&Method=${Method}`;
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


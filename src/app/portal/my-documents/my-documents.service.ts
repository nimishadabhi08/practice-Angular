import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { User } from '../../login/login.model';
import { AppConfig } from '../../app.config';
import { LocalStoreManager } from '../../services/local-store-manager.service';

@Injectable()
export class MyDocumentService {
  config: any;

  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager) {
    this.config = _config.getConfig();
  }

  private readonly API_URL = this._config.config.apiURL;

  getMyDocumentList(id: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/myportal/?rID=GetMyDocumentList'}`;
    if (id > 0)
      endpoint += `${'&DocumentTypeID='}${id}`;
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


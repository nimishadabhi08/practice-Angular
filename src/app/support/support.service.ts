import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../services/http-status-code.enum';
import { AppConfig } from '../app.config';


@Injectable()
export class SupportService {
  private readonly API_URL = this._config.config.apiURL;
  config: any;

  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
    public router: Router) {
    this.config = _config.getConfig();
  }

  getSupportPageSettings(): Observable<any> {
    var endpoint = `${this.API_URL}${'/help/?rID=SupportPageSettings'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      )
  }
 

  getSupportPageSearch(searchKey: string): Observable<any> {
    var endpoint = `${this.API_URL}${'/help/?rID=SupportPageSearch'}`;
    endpoint = endpoint + "&SearchKey=" + searchKey;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      )
  }

  kbSearch(searchKey): Observable<any> {
    var endpoint = `${this.API_URL}${'/help/?rID=SupportPageSearch&SearchKey='}${searchKey}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      )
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


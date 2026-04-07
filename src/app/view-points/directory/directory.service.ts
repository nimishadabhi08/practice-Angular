import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { from, Observable, of, throwError, forkJoin } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from '../../app.config';
import { Router } from '@angular/router';
import { SharedService } from '../../shared/shared.service';
import { ParsingUtils } from '../../portal/utils/parsing.utils';

@Injectable({
  providedIn: 'root'
})
export class DirectoryService {
  config: any;
  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
    public router: Router,
    private storageManager: LocalStoreManager,
    private sharedService: SharedService,
  ) {
    this.config = _config.getConfig();
  }
  private readonly API_URL = this._config.config.apiURL;

  getDirectory() {
    let endpoint = `${this.API_URL}${'/datagrids/?rID=ContactList&version=2&Directory=1'}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((response) => ParsingUtils.parseJsonObjects(response)),
        catchError(err => {
          return throwError(err);
        })
      );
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

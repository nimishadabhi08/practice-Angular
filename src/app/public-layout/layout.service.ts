import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap,retry } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../services/http-status-code.enum';
import { AppConfig } from '../app.config';
import { LocalStoreManager } from '../services/local-store-manager.service';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  private readonly API_URL = this._config.config.apiURL;
  private readonly ADMIN_MENU_URL = this._config.config.apiURL + '/admin/menu/?Rid=AdminSettingsMenu';

  private emitChangeSource = new Subject<any>();
  changeEmitted$ = this.emitChangeSource.asObservable();

  // Customizer
  private emitCustomizerSource = new Subject<any>();
  customizerChangeEmitted$ = this.emitCustomizerSource.asObservable();
  config: any;

  // customizer - compact menu
  private emitCustomizerCMSource = new Subject<any>();
  customizerCMChangeEmitted$ = this.emitCustomizerCMSource.asObservable();

  // customizer - compact menu
  private emitNotiSidebarSource = new Subject<any>();
  notiSidebarChangeEmitted$ = this.emitNotiSidebarSource.asObservable();

  user: any;

  public settings: any;

  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager) {
    this.config = _config.getConfig();
  }

  private _cachedObjectList: Observable<any>;


  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  logout() {
    const endpoint = `${this.API_URL}/login/?rID=Logout`;
    return this.http.get<any>(endpoint)
      .pipe(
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
      // 'Access-Control-Allow-Origin': '*'
    });
    return { headers: headers };
  }

  emitChange(change: any) {
    this.emitChangeSource.next(change);
  }

  emitCustomizerChange(change: any) {
    this.emitCustomizerSource.next(change);
  }

  emitCustomizerCMChange(change: any) {
    this.emitCustomizerCMSource.next(change);
  }

  emitNotiSidebarChange(change: any) {
    this.emitNotiSidebarSource.next(change);
  }

  getSettings(Permalink) {
    if (this.settings) {
      return of(this.settings);
    }

    const urlParams = '/public/?rID=Settings&Permalink=' + Permalink;
    const endpoint = `${this.API_URL}${urlParams}`;

    return this.http.get<any>(endpoint)
      .pipe(
        tap((res) => this.settings = res),
        catchError(err => {
          return throwError(err);
        })
      );
  }
}

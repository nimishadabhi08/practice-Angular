import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError, BehaviorSubject } from 'rxjs';
import { catchError, tap,retry, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../services/http-status-code.enum';
import { AppConfig } from '../app.config';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { ImportType } from './portal-import-modal/models/import-type';
import { AdminMenuModel } from './models/admin-menu.model';
import { SharedService } from '../shared/shared.service';
import { KEYS } from '../services/keys';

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

  public importTypes$ = new BehaviorSubject<ImportType[]>([]);
  user: any;

  settings: any;

  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager,
    private sharedService: SharedService) {
    this.config = _config.getConfig();
  }

  search(term, typeofitem, method = 'quick', company?): Observable<any> {
    let endpoint;
    if (method == null)
      method = "quick";
    if (method == 'quick') {
      endpoint = `${this.API_URL}${'/search/?'}`;
      if (term)
        endpoint += `${'SearchKey='}${encodeURIComponent(term)}`;
      if (typeofitem)
        endpoint += `${'&SearchType='}${typeofitem}`;
    } else if (method == 'crawl' || method == 'oneTimeCrawl') {
      endpoint = `${this.API_URL}${'/crawl/?'}`;
      if (term)
        endpoint += `${'CrawlKey='}${encodeURIComponent(term)}`;
      if (typeofitem)
        endpoint += `${'&CrawlType='}${typeofitem}`;
    }
    this.user = JSON.parse(localStorage.getItem("current_user"));
    if (company && this.user.CompanyPullDown === 'Current') {
      endpoint += `${'&ClientID='}${company}`;
      if (method == 'quick')
        endpoint += `${'&GlobalSearch='}${0}`;
    }
    else {
      if (method == 'quick')
        endpoint += `${'&GlobalSearch='}${1}`;
    }
    endpoint += `${'&DefaultSearchType='}${method}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          // if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  private _cachedObjectList: Observable<any>;

  getImportTypesList(forceCall: boolean=false, types): Observable<ImportType[]> {
    const endpoint = `${this.API_URL}/dashboard/?rID=AddObjectList`;
    const key = this.config.settings.cacheKeys.addObjectLinks;
    //if (forcCall) {
    //  return this.http.get<ImportType[]>(endpoint, this.getRequestHeaders())
    //    .pipe(
    //      catchError(err => {
    //        return throwError(err);
    //      }),
    //      tap(response => response.length ? this._cachedObjectList = of(response) : null)
    //    );
    //} else {
    //  return this._cachedObjectList || this.http.get<ImportType[]>(endpoint, this.getRequestHeaders())
    //    .pipe(
    //      catchError(err => {
    //        return throwError(err);
    //      }),
    //      tap(response => response.length ? this._cachedObjectList = of(response) : null)
    //    );
    //}

    if (types && !forceCall) {
      return of(types);
    } else if(sessionStorage.getItem(key) && forceCall == false) {
      return of(JSON.parse(sessionStorage.getItem(key)))
    }
    else {
      return this.http.get<ImportType[]>(endpoint, this.getRequestHeaders())
        .pipe(
          catchError(err => {
            return throwError(err);
          }),
          tap(response => response.length ? this._cachedObjectList = of(response) : null)
        );
    }
  }

  getObjects(): Observable<any> {
    const endpoint = `${this.API_URL}/dashboard/?rID=AddObject`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAdminMenu(): Observable<AdminMenuModel> {
    const key = this.config.settings.cacheKeys.adminSettingMenu;
    if (sessionStorage.getItem(key)) {
      return of(JSON.parse(sessionStorage.getItem(key)))
    }
    else {
      return this.http.get<any>(this.ADMIN_MENU_URL)
        .pipe(
          retry(3),
          catchError(err => {
            return throwError(err);
          })
        );
    }

    
  }

  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  logout() {
    const endpoint = `${this.API_URL}/?rID=Logout`;
    const endpointP5 = `${this._config.config.p5apiURL}/user/logout`;

    var currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (currentUser != null && currentUser != undefined) {
      if (currentUser.P5SetupRequired != undefined
        && currentUser.P5SetupRequired != null
        && currentUser.P5SetupRequired == false) {
        return this.http.get<any>(endpoint).pipe(
          switchMap(res => this.http.post<any>(endpointP5, null, this.getRequestHeaders()).pipe(
            catchError(err => {
              return of(false);
            }
            )),
          ));
      }
      else {
        return this.http.get<any>(endpoint)
          .pipe(
            catchError(err => {
              return throwError(err);
            })
          );
      }
    }
    else {
      return this.http.get<any>(endpoint)
        .pipe(
          catchError(err => {
            return throwError(err);
          })
        );
    }
  }

  toggleHelpImport(bool) {
    let endpoint = `${this.API_URL}/help/`;

    if (bool) {
      endpoint += `?rID=HelpImportOn`;
    } else {
      endpoint += `?rID=HelpImportOff`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err)
        })
      )
  }

  saveAllSettings(data): Observable<any> {
    const endpoint = `${this._config.config.apiURL}${'/config/?rID=SetWidgetSettings'}`;
    return this.http.post<any>(endpoint, data, this.getRequestHeaders())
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

  /**
   * Emits a customizer change to propagate the theme changes in real time.
   * It can also save the settings for this user via an endpoint call.
   * 
   * @param change is the change to be published
   * @param saveToDatabase indicates whether it should be saved to the database (endpoint call)
   */
  emitCustomizerChange(change: any, saveToDatabase = true) {
    this.emitCustomizerSource.next(change);
    if (saveToDatabase) {
      this.saveToDatabase(change);
    }
  }

  emitCustomizerCMChange(change: any) {
    this.emitCustomizerCMSource.next(change);
  }

  emitNotiSidebarChange(change: any) {
    this.emitNotiSidebarSource.next(change);
  }

  private saveToDatabase(change) {
    this.sharedService.UpdateTeamplateConfiguration(JSON.stringify(change))
      .subscribe(response => {
      }, (error) => {
        console.log("Error: ", error)
      });

    //this.storageManager.localStorageSetItem('themeSettings', JSON.stringify(change));
  }

  getSettings(forceGet=false) {
    if (this.settings && !forceGet) {
      return of(this.settings);
    }

    const key = this.config.settings.cacheKeys.settings;
    if (sessionStorage.getItem(key) && forceGet == false) {
      return of(JSON.parse(sessionStorage.getItem(key)))
    }
    else {
      const urlParams = '/login/?rID=Settings';
      const endpoint = `${this.API_URL}${urlParams}`;

      return this.http.get<any>(endpoint, this.getRequestHeaders())
        .pipe(
          tap((res) => {
            this.settings = res;
            this.storageManager.sessionStorageSetItem(key, res);
          }),
          catchError(err => {
            return throwError(err);
          })
        );
    }

    
  }

  /**
   * Sets the default company for a user.
   * 
   * @param clientId is the client Id to set
   * @returns an Observable containing the request
   */
  setDefaultCompany(clientId: string | number) {
    let endpoint = `${this.API_URL}/config/?rID=SetDefaultCompany`;
    
    if (clientId) {
      endpoint += `&DefaultClientID=${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => throwError(err)
      )
    );
  }

  getloadLogsFeeds(clientId: string) {
    let endpoint = `${this.API_URL}/view/logs/?rID=LogsFeed`;

    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  searchOpenAI(keyword: string) {
    var endpoint = `${this._config.config.p5apiURL}/admin/integrations/office365/office365openaisearch`;

    endpoint = endpoint + "?input=" + encodeURIComponent(keyword);

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

}

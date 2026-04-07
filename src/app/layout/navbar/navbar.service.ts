import { Injectable } from '@angular/core';
import { Subject, BehaviorSubject, Observable, ReplaySubject } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ExternalLinksModel } from '../models/navbar/external-links.model';
import { AppConfig } from '../../app.config';
import { LanguageResponse } from '../models/navbar/language-response.model';
import { of } from "rxjs";

@Injectable()
export class NavbarService {
  private readonly EXTERNAL_LINKS_URL: string = this._config.config.apiURL + '/dashboard//?rID=ExternalLinks';
  private readonly EXTERNAL_GROUPS_URL: string = this._config.config.apiURL + '/dashboard//?rID=ExternalLinkGroups';
  searchPopupOpen: Subject<boolean> = new BehaviorSubject<boolean>(false);
  searchMethod: Subject<string> = new BehaviorSubject<string>('quick');
  keyWordSearchMethod: Subject<boolean> = new BehaviorSubject<boolean>(false);
  refreshExternalLinks = new ReplaySubject();
  updateSettings = new ReplaySubject();

  private readonly SELECT_LANGUAGE_URL: string = this._config.config.apiURL + '/menu/?rID=Language&Language=';
  private readonly NOTIFICATIONS_URL = `${this._config.config.apiURL}/datagrids/?rID=NotificationList`;
  private readonly EXPIRATIONS_URL = `${this._config.config.apiURL}/dashboard/?rID=Expirations`;
  private readonly ADD_OBJECT_EXTERNAL_LINKS_ADMIN_MENU_LIST  = `${this._config.config.apiURL}/menu/?rID=AddObjectExternalLinksAdminMenuList`;
  private generatePasswordSubject = new Subject<any>();
  generatePassword$ = this.generatePasswordSubject.asObservable();

  constructor(
    private _http: HttpClient,
    private _config: AppConfig
  ) { }

  public openSearchPoup() {
    this.searchPopupOpen.next(true);
  }

  public closeSearchPoup() {
    this.searchPopupOpen.next(false);
  }

  public getSearchPopupOpenSubject() {
    return this.searchPopupOpen;
  }

  public setSearchMethod(method: 'quick' | 'crawl') {
    this.searchMethod.next(method);
  }

  public getSearchMethod() {
    return this.searchMethod;
  }

  public setKeywordSearchMethod(method) {
    console.log(method);
    this.keyWordSearchMethod.next(method);
  }

  public getKeywordSearchMethod() {
    return this.keyWordSearchMethod;
  }

  public getExternalLinks(): Observable<any> {
    const key = this._config.config.settings.cacheKeys.externalLinks;
    if (sessionStorage.getItem(key)) {
      return of(JSON.parse(sessionStorage.getItem(key)))
    }
    else {
      return this._http.get<any>(this.EXTERNAL_LINKS_URL);
    }
  }

  public selectLanguage(languageCode: string): Observable<LanguageResponse> {
    return this._http.get<LanguageResponse>(this.SELECT_LANGUAGE_URL + languageCode);
  }

  /**
   * Gets the current expirations for the given client id.
   * 
   * @param clientId is the client id of the company
   * @returns an Observable of this HTTP call (GET).
   */
  public getExpirations(clientId?: string | number) {
    let endpoint = this.EXPIRATIONS_URL;

    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }

    return this._http.get<any>(endpoint, this.getRequestHeaders());
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  public getExternalGroups(): Observable<any> {
    return this._http.get<any>(this.EXTERNAL_GROUPS_URL);
  }

  public updateGeneratePassword(newValue) {
    this.generatePasswordSubject.next(newValue);
  }

  public getAddObjectExternalLinksAdminMenuList() {
    return this._http.get<any>(this.ADD_OBJECT_EXTERNAL_LINKS_ADMIN_MENU_LIST);
  }
}

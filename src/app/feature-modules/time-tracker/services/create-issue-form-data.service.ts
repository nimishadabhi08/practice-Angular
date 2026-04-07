import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GetCompaniesRequest } from '../models/get-companies-request';
import { Observable, BehaviorSubject, Subject } from 'rxjs';
import { CompanyItem } from '../models/company-item';
import { EngineerItem } from '../models/engineer-item';
import { IssueStatusItem } from '../models/issue-status-item';
import { tap, switchMap } from 'rxjs/operators';
import { SelectListItem } from '../models/select-list-item';
import { AppConfig } from './../../../../app/app.config';

@Injectable({
  providedIn: 'root'
})
export class CreateIssueFormDataService {

  public companies$ = new BehaviorSubject<SelectListItem<CompanyItem>[]>([]);

  public engineers$ = new BehaviorSubject<SelectListItem[]>([]);

  public statuses$ = new BehaviorSubject<SelectListItem[]>([]);

  public initDataRequest$ = new Subject();

  public initCompanySearchRequest$ = new Subject<string>();

  private readonly API_URL = this._config.config.apiURL;

  constructor(
    private _http: HttpClient,
    private _config: AppConfig
  ) {

    this.initCompanySearchRequest$
      .pipe(
        switchMap((query) => this.getCompanies(new GetCompaniesRequest(query))),
        tap((companies) => this.companies$.next(companies.map(c => this._transformToSelect(CompanyItem, c)))),
      ).subscribe(() => {
        
      });

    this.initDataRequest$
      .pipe(
        switchMap(() => this.getEngineers()),
        tap((engeniers) => this.engineers$.next(engeniers.map(e => this._transformToSelect(EngineerItem, e)))),
        switchMap(() => this.getStatuses()),
        tap((statuses) => this.statuses$.next(statuses.map(s => this._transformToSelect(IssueStatusItem, s)))),
      ).subscribe(
        () => {

        },
        () => {

        }
      );

    this.initDataRequest$.next();
  }

  public getCompanies(request: GetCompaniesRequest): Observable<CompanyItem[]> {
    return this._http.get<CompanyItem[]>(this.API_URL + '/search/', {
      params: {
        ...request
      }
    });
  }

  public getEngineers(): Observable<EngineerItem[]> {
    return this._http.get<EngineerItem[]>(this.API_URL + '/tt/?rID=GetEngineers');
  }

  public getStatuses(): Observable<IssueStatusItem[]> {
    return this._http.get<IssueStatusItem[]>(this.API_URL + '/tt/?rID=GetStatuses');
  }

  private _transformToSelect(processingClass: { toSelect: Function }, data): SelectListItem<CompanyItem> {
    return processingClass.toSelect(data);
  }

}

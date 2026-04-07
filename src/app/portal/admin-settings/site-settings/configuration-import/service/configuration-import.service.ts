import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { ConfigurationImportModel } from '../models/configuration-import.model';
import { ImportRulesModel } from '../models/import-rules.model';
import { QueueModel } from '../models/queue.model';
import { LogsModel } from '../models/logs.model';
import { ClausesModel } from '../models/clauses.model';

@Injectable()
export class ConfigurationImportService {
  private readonly GET_CONFIGURATION_IMPORT_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/getconfigurationimport';
  private readonly DELETE_FILE_REPOSITORY_URL = this._config.config.p5apiURL + '/api/delete/entity?Type=Repository&ID=';
  private readonly USE_THIS_REPOSITORY_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/importconfigurationsrepo?RepoID=';
  private readonly IMPORT_CONFIGURATIONS_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/importconfigurations';
  private readonly TEST_REPOSITORY_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/testfilepath';
  private readonly CREATE_REPOSITORY_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/filerepositories/savefilerepository';
  private readonly GET_IMPORT_RULES_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/getconfigurationimportrules';
  private readonly DELETE_IMPORT_RULE_URL = this._config.config.p5apiURL + '/api/delete/entity?Type=ConfigurationImportRule&ID=';
  private readonly ADD_IMPORT_RULE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/addimportrule';
  private readonly GET_QUEUE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/getconfigurationimportqueue';
  private readonly DELETE_QUEUE_FILE_URL = this._config.config.p5apiURL + '/api/delete/entity?Type=DeleteFailedFile&ID=';
  private readonly RETRY_SINGLE_FILE_IN_QUEUE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/importconfigurationsrs?FileID=';
  private readonly RETRY_ALL_FILES_IN_QUEUE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/importconfigurationsretry';
  private readonly GET_LOGS_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/getconfigurationimportlogs';
  private readonly GET_CLAUSES_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/getimportruleclause?RuleID=';
  private readonly DELETE_CLAUSE_URL = this._config.config.p5apiURL + '/api/delete/entity?Type=DeleteImportRuleClause&ID=';
  private readonly SAVE_CLAUSE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/addimportruleclause';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient) {
  }

  public getConfigurationImport(): Observable<ConfigurationImportModel> {
    return this._http.get<ConfigurationImportModel>(this.GET_CONFIGURATION_IMPORT_URL);
  }

  public deleteFileRepository(id: string): Observable<any> {
    return this._http.get<any>(this.DELETE_FILE_REPOSITORY_URL + id);
  }

  public useThisRepository(id: number): Observable<any> {
    return this._http.get<any>(this.USE_THIS_REPOSITORY_URL + id);
  }

  public importConfigurations(): Observable<any> {
    return this._http.get<any>(this.IMPORT_CONFIGURATIONS_URL);
  }

  public testRepository(data: any): Observable<any> {
    return this._http.post<any>(this.TEST_REPOSITORY_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public createRepository(data: any): Observable<any> {
    return this._http.post<any>(this.CREATE_REPOSITORY_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getImportRules(): Observable<ImportRulesModel> {
    return this._http.get<ImportRulesModel>(this.GET_IMPORT_RULES_URL);
  }

  public deleteImportRule(id: string): Observable<any> {
    return this._http.get<any>(this.DELETE_IMPORT_RULE_URL + id);
  }

  public addImportRule(data: any): Observable<any> {
    return this._http.post<any>(this.ADD_IMPORT_RULE_URL, JSON.stringify(data), this.getRequestHeaders());
  }
  
  public getQueue(): Observable<QueueModel> {
    return this._http.get<QueueModel>(this.GET_QUEUE_URL);
  }

  public retrySingleFileInQueue(id: number): Observable<any> {
    return this._http.get<any>(this.RETRY_SINGLE_FILE_IN_QUEUE_URL + id);
  }

  public retryAllFilesInQueue(): Observable<any> {
    return this._http.get<any>(this.RETRY_ALL_FILES_IN_QUEUE_URL);
  }

  public deleteQueueFile(id: string): Observable<any> {
    return this._http.get<any>(this.DELETE_QUEUE_FILE_URL + id);
  }

  public getLogs(): Observable<LogsModel> {
    return this._http.get<LogsModel>(this.GET_LOGS_URL);
  }

  public getClauses(id: number): Observable<ClausesModel> {
    return this._http.get<ClausesModel>(this.GET_CLAUSES_URL + id);
  }

  public itemSearch(searchKey) {
    let endpoint = `${this._config.config.apiURL}/search/?`;
    if (searchKey)
      endpoint += `${'SearchKey='}${searchKey}`;
    endpoint += `${'&SearchType=Device'}`;
    return this._http.post<any>(endpoint, this.getRequestHeaders());
  }

  public deleteClause(id: string): Observable<any> {
    return this._http.get<any>(this.DELETE_CLAUSE_URL + id);
  }

  public saveClause(data: any): Observable<any> {
    return this._http.post<any>(this.SAVE_CLAUSE_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}

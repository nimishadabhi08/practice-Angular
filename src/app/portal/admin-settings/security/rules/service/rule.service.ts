import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { RuleModal } from '../models/rule-model';
import { ClausesModel } from '../models/clauses.model';

@Injectable()
export class RuleService {

  private readonly GET_RULES_URL = this._config.config.p5apiURL + '/api/admin/security/rules/getrules';
  private readonly GET_RULES_BREACHES_LOGS_URL = this._config.config.p5apiURL + '/api/admin/security/rules/getrulebreachlogs';
  private readonly DELETE_RULE_URL = this._config.config.p5apiURL + '/api/admin/security/rules/deleterule?RuleID=';
  private readonly ADD_RULE_URL = this._config.config.p5apiURL + '/api/admin/security/rules/submitrule';
  private readonly GET_CLAUSES_URL = this._config.config.p5apiURL + '/api/admin/security/rules/getruleclauses?RuleID=';
  private readonly DELETE_CLAUSE_URL = this._config.config.p5apiURL + '/api/admin/security/rules/deleteruleclause?RuleClauseID=';
  private readonly SAVE_CLAUSE_URL = this._config.config.p5apiURL + '/api/admin/security/rules/submitruleclause';
  private readonly GET_RULES_BREACHES_LOGS_INFO = this._config.config.p5apiURL + '/api/admin/security/rules/getsecurityrulebreachloginformation';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient) {
  }

  public getRules(): Observable<RuleModal> {
    return this._http.get<RuleModal>(this.GET_RULES_URL);
  }

  public getRulesBreachLogs(ruleID): Observable<any> {
    return this._http.get<any>(this.GET_RULES_BREACHES_LOGS_URL + "?RuleID=" + ruleID);
  }

  public deleteRule(id: string): Observable<any> {
    return this._http.get<any>(this.DELETE_RULE_URL + id);
  }

  public addRule(data: any): Observable<any> {
    return this._http.post<any>(this.ADD_RULE_URL, JSON.stringify(data), this.getRequestHeaders());
  }
  
  public getClauses(id: number): Observable<ClausesModel> {
    return this._http.get<ClausesModel>(this.GET_CLAUSES_URL + id);
  }

  public deleteClause(id: string): Observable<any> {
    return this._http.get<any>(this.DELETE_CLAUSE_URL + id);
  }

  public saveClause(data: any): Observable<any> {
    return this._http.post<any>(this.SAVE_CLAUSE_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getLogInformation(ruleBreachLogId): Observable<any> {
    return this._http.get<RuleModal>(this.GET_RULES_BREACHES_LOGS_INFO + "?RuleBreachLogId=" + ruleBreachLogId);  
  }

  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

}

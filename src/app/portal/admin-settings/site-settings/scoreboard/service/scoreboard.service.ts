import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { ScoreboardModel } from '../models/scoreboard.model';
import { ScoreboardResponseModel } from '../../scoreboards/models/scoreboard-response.model';
import { ScoreboardPostModel } from '../../scoreboards/models/scoreboard-add.model';
import { catchError } from 'rxjs/operators';

@Injectable()
export class ScoreboardService {
  private readonly GET_SCOREBOARD_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/scoreboard';
  private readonly GET_ASSIGNED_SCOREBOARDS_URL = this._config.config.apiURL + '/dashboard/?rid=Scoreboard';
  private readonly GET_SCOREBOARDS_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/scoreboardlist';
  private readonly GET_SCOREBOARD_ITEM_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/getscoreboardquery';
  private readonly DELETE_SCOREBOARD_ITEM_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/delscoreboardquery';
  private readonly DELETE_SCOREBOARD_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/deletescoreboard';
  private readonly UPDATE_SCOREBOARD_ITEM_ORDER_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/updatescoreboardorder';
  private readonly SAVE_SCOREBOARD_ITEM_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/submitscoreboardquery';
  private readonly SAVE_COMPANY_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/submitscoreboardquery';
  private readonly ADD_EDIT_SCOREBOARD_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/savescoreboard';
  private readonly COPY_SCOREBOARD_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/scoreboard/copyscoreboard';

  constructor(
    private _config: AppConfig,
    private _http: HttpClient) {
  }

  public getScoreboard(scoreboardId?: string): Observable<ScoreboardModel> {
    let endpoint = this.GET_SCOREBOARD_URL;

    if (scoreboardId) {
      endpoint += `?ItemID=${scoreboardId}`;
    }

    return this._http.get<ScoreboardModel>(endpoint);
  }

  public getScoreboards(): Observable<ScoreboardResponseModel> {
    return this._http.get<ScoreboardResponseModel>(this.GET_SCOREBOARDS_URL);
  }

  public getAssignedScoreboards(): Observable<any> {
    let endpoint = this.GET_ASSIGNED_SCOREBOARDS_URL;
    return this._http.get<any>(endpoint);
  }

  public deleteScoreboard(data: any): Observable<any> {
    return this._http.post<any>(this.DELETE_SCOREBOARD_URL, JSON.stringify(data), this.getRequestHeaders());
  } 

  public deleteScoreboardItem(data: any): Observable<any> {
    return this._http.post<any>(this.DELETE_SCOREBOARD_ITEM_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getScoreboardItem(queryId: string): Observable<any> {
    const params = {
      qid: queryId,
      sid: '1'
    };

    return this._http.get<any>(this.GET_SCOREBOARD_ITEM_URL, { params: params });
  }

  public updateScoreboardItemOrder(data: any): Observable<any> {
    return this._http.post<any>(this.UPDATE_SCOREBOARD_ITEM_ORDER_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public saveScoreboardItem(data: any): Observable<any> {
    return this._http.post<any>(this.SAVE_SCOREBOARD_ITEM_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public addEditScoreboard(data: ScoreboardPostModel): Observable<any> {
    return this._http.post<any>(this.ADD_EDIT_SCOREBOARD_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public copyScoreboard(data: any): Observable<any> {
    return this._http.post<any>(this.COPY_SCOREBOARD_URL, JSON.stringify(data), this.getRequestHeaders());
  }


  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  saveCompany(data) {
    let endpoint = `${this._config.config.p5apiURL}${'/api/admin/sitesettings/scoreboard/submitscoreboardeditcompany'}`;
    return this._http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

}

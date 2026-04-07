import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin, of, throwError, from } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { User } from '../../login/login.model';
import { AppConfig } from '../../app.config';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { CompanyPrintModel } from './models/company-print.model';
import { Company } from '../../shared/models/company.model';
import { Tab } from '../../shared/models/tab.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { SharedService } from '../../shared/shared.service';
import { ParsingUtils } from '../utils/parsing.utils';

@Injectable({
  providedIn: 'root'
})
export class CompanyDashboardService {
  private readonly API_URL = this._config.config.apiURL;
  private readonly COPY_COMPANY_URL = `${this.API_URL}/updates/?rID=CopyCompany`;
  config: any;

  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
    public router: Router,
    private storageManager: LocalStoreManager,) {
    this.config = _config.getConfig();
  }


  getCompanyList(typeId: number, listId: number, queryprms?: any, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=CompanyList&version=2`;
    if (listId)
      endpoint += `&ListID=${listId}`;
    //if (typeId)
    //  endpoint += `&TypeID=${typeId}`;
    if (queryprms)
      endpoint += queryprms;
    if (showHideOutOfServiceObject == false)
      endpoint += `&O=0`;
    if (showHideOutOfServiceObject == true)
      endpoint += `&O=1`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getCompanyListToMove(): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=CompanyList`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getCompany(ClientID, Method) {
    let endpoint = `${this.API_URL}/view/?rID=Object&ItemType=Company`;
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}&ItemID=${ClientID}`;
    }
    if (Method) {
      endpoint += `&Method=${Method}`;
    }

    // To avoid number parsing and truncation we should specify that JSON parsing should be skipped.
    endpoint += `&Format=text`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((response) => ParsingUtils.parseJsonObjects(response)),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getRevisions(ClientID: number) {
    let endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=Company`;
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getRelationShips(clientId) {
    let endpoint = `${this.API_URL}${'/view/?rID=Relationships'}`;
    endpoint += `${'&ItemType=Company'}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}&ItemID=${clientId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {

          return throwError(err);
        })
      );
  }

  getSecurity(ItemID: number, clientId) {
    let endpoint = `${this.API_URL}${'/security/?rID=SecurityTab'}`;
    endpoint += `${'&ItemType=Company'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addUser(ItemID: number, SectionName, UserID) {
    let endpoint = `${this.API_URL}${'/security/?rID=AddACL'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    endpoint += `${'&ItemType=Company'}`;
    if (SectionName)
      endpoint += `${'&SectionName='}${SectionName}`;
    if (UserID)
      endpoint += `${'&UserID='}${UserID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  addGroup(ItemID: number, SectionName, GroupID) {
    let endpoint = `${this.API_URL}${'/security/?rID=AddACL'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    endpoint += `${'&ItemType=Company'}`;
    if (SectionName)
      endpoint += `${'&SectionName='}${SectionName}`;
    if (GroupID)
      endpoint += `${'&GroupID='}${GroupID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  save(saveId, clientId, accountData) {
    let endpoint = `${this.API_URL}${'/submit/?rID=SubmitEditCompany'}`;
    if (saveId)
      endpoint += `${'&Save='}${saveId}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    return this.http.post<any>(endpoint, accountData.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSynopsis(clientId): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=Synopsis'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getExpirations(clientId): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=Expirations'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getOutOfService(clientId): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=OutOfService'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFollowUp(clientId,userId): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=FollowUps'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }
    if (clientId) {
      endpoint += `${'&UserID='}${userId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTemplates(clientId): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=Templates'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getHistory(date, clientId): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=History'}`;

    if (date) {
      endpoint += `${'&Date='}${date}`;
    }

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getUserActivity(clientId): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=UserActivity'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getRecentActivity(clientId): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=RecentActivity'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getChangePassword(clientId) {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=PasswordChanges'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getInteractions(clientId): Observable<any> {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=Interactions'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getRecentLogins(clientId) {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=RecentLogins'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkCompany(companyName) {
    let endpoint = `${this.API_URL}/updates/companies/?rID=CheckCompany`;
    if (companyName)
      endpoint += `&Company=${encodeURIComponent(companyName)}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  showHideDashboard(clientId, show) {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=ShowHideScoreboard'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    if (show == true) {
      endpoint += "&show=1";
    }
    else
      endpoint += "&show=0";

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getScoreboard(clientId) {
    let endpoint = `${this.API_URL}${'/view/?rID=ObjectScoreBoard'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  scoreboardQueryComplete(clientId, queryId) {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=ScoreboardQueryComplete'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    if (queryId) {
      endpoint += `${'&QueryID='}${queryId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  scoreboardQueryUnMark(clientId, queryId) {
    let endpoint = `${this.API_URL}${'/dashboard/?rID=ScoreboardQueryUnmark'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    if (queryId) {
      endpoint += `${'&QueryID='}${queryId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAgents(clientId, type): Observable<any> {
    let endpoint = `${this.API_URL}${'/view/collectors/?rID=GetCollectors'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    if (type) {
      endpoint += `${'&Type='}${type}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteAgent(collectorID): Observable<any> {
    let endpoint = `${this.API_URL}${'/view/collectors/?rID=DeleteCollector'}`;

    if (collectorID) {
      endpoint += `${'&ID='}${collectorID}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public copyCompany(newCompanyName: string, clientId: string | number): Observable<any> {
    const endpoint = `${this.COPY_COMPANY_URL}&NewName=${newCompanyName}&ClientID=${clientId}`;
    return this.http.get<any>(endpoint);
  }
  public setMinimizeCompanyGeneral(MinimizeCompanyGeneral: string | number): Observable<any> {
    const endpoint = `${this.API_URL}${'/updates/?rID=MinimizeCompanyGeneral&MinimizeCompanyGeneral='}${MinimizeCompanyGeneral}`;
    return this.http.get<any>(endpoint);
  }

  public getEngineeringTeamMembers(clientId: string | number, ClientContactTypeId: number): Observable<any> {
    var endpoint = `${this.API_URL}${'/view/?rID=EngineeringTeam&ClientID='}${clientId}`;
    endpoint = endpoint + "&ClientContactTypeId=" + ClientContactTypeId;
    return this.http.get<any>(endpoint);
  }

  getCustomTemplates(templateID, itemID, ItemType) {
    let endpoint = `${this.API_URL}${'/view/?rID=TemplateFieldsValues'}`;
    if (templateID)
      endpoint += `${'&TemplateID='}${templateID}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (itemID)
      endpoint += `${'&ItemID='}${itemID}`;
    return this.http.post<any[]>(endpoint, {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getRelatedForms(Type, ItemID, ClientID) {
    let endpoint = `${this.API_URL}/view/?rID=RelatedForms`;
    if (Type)
      endpoint += `&ItemType=${Type}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public printReport(printableObjects: CompanyPrintModel[]) {
    return from(printableObjects).pipe(
      concatMap(datagridItem => this.getCompany(datagridItem.ClientID, 'View')
        .pipe(delay(1000))
      ),
      concatMap((company: Company) =>
        forkJoin({
          object: of(company),
          folders: of(null),
          relationships: company.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.getRelationShips(company.ClientID).pipe(
              catchError(error => of(null))
            )
            : of(null),
          interactions: of(null),
          credentials: of(null),
          customTemplates: from(company.Tabs.filter(t => t.TabType === 'Templates')).pipe(
            concatMap((tab: Tab) => this.getCustomTemplates(tab.TabID, company.ClientID, 'Company').pipe(
              map((sections: CustomTemplateSection[]) => {
                const customTemplate: PrintableCustomTemplate = {
                  title: tab.TabName,
                  sections: sections
                };

                return customTemplate;
              }),
              catchError(error => of(null))
            )),
            toArray()
          ),
          skills: of(null),
          contactDevices: of(null),
          contactConfigurations: of(null),
          notes: of(null),
          services: of(null),
          networkInterfaces: of(null),
          relatedForms: company.Tabs.find((t: Tab) => t.TabName === 'Forms')
            ? this.getRelatedForms('Company', company.ClientID, company.ClientID).pipe(
              map(rf => rf.Forms),
              catchError(error => of(null))
            )
            : of(null)
        })),
      toArray()
    );
  }

  /**
   * Checks if a company exists for adding into ConnectWise or Autotask.
   * 
   * @param type is the type of the company
   * @param company is the name of the company
   * @returns the Observable of the HTTP call (GET)
   */
  checkCompanyByType(type: 'CW' | 'AT', company: string) {
    let endpoint = `${this.API_URL}/import/`;

    switch (type) {
      case 'CW':
        endpoint += '?rID=ConnectwiseCheckCompany';
        break;
      case 'AT':
        endpoint += '?rID=CheckAT';
        break;
    }

    if (company) {
      endpoint += `&Company=${encodeURIComponent(company)}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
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
    });
    return { headers: headers };
  }

  getCompanyGroupList(ClientID: any): Observable<any> {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=CompanyGroups`;
    endpoint += `&ClientID=${ClientID}&DDOut=JStr`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getCollectors(clientId): Observable<any> {
    let endpoint = `${this.API_URL}${'/view/collectors/?rID=GetCollectors&Type=PortalRotate'}`;

    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPortalRotateUsers(clientId,collectorsId): Observable<any> {
    let endpoint = `${this.API_URL}${'/view/collectors/?rID=PortalRotateUsers'}`;

    if (collectorsId) {
      endpoint += `${'&ID='}${collectorsId}`;
    }
    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }


    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  UpdatePortalRotateUsers(collectorID,clientId,selectedRecord) {
    const data = {
      Data: {
        "IDs": selectedRecord,
        "ClientID": clientId,
        "CollectorID": collectorID
      }
    };
    let endpoint = `${this.API_URL}/view/collectors/?rID=UpdatePortalRotateUsers`;
    if (collectorID) {
      endpoint += `${'&ID='}${collectorID}`;
    }
    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }
    return this.http.post<any>(endpoint, data, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  portalRotateNightlySync(collectorsId, clientId, enable, selectedRecord): Observable<any> {
    const data = {
      Data: {
        "IDs": selectedRecord
      }
    };
    let endpoint = `${this.API_URL}${'/view/collectors/?rID=PortalRotateNightlySync'}`;

    if (collectorsId) {
      endpoint += `${'&ID='}${collectorsId}`;
    }
    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }
    endpoint += `${'&Enable='}${enable}`;

    return this.http.post<any>(endpoint,data, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPortalRotateSearch(clientId,SearchKey): Observable<any> {
    let endpoint = `${this.API_URL}${'/search/?SearchType=PortalRotate'}`;
    endpoint += `${'&SearchKey='}${SearchKey}`;
    if (clientId) {
      endpoint += `${'&ClientID='}${clientId}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  portalRotateMapping(PasswordRotateID,ItemType,Id,ClientID): Observable<any> {
    const data = {
      Data: {
        "PasswordRotateID": PasswordRotateID,
        "itemType": ItemType,
        "id": Id
      }
    };
    let endpoint = `${this.API_URL}${'/view/collectors/?rID=PortalRotateMapping'}`;

    if (ClientID) {
      endpoint += `${'&ClientID='}${ClientID}`;
    }

    return this.http.post<any>(endpoint, data, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getLogs(id, clientId?: number) {
    let endpoint = `${this.API_URL}/view/?rID=Logs`;
    if (id)
      endpoint += `&ItemID=${id}`;
    endpoint += `&ItemType=Company`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getManageCompanyObjectServices(ClientID) {
    let endpoint = `${this.API_URL}/updates/?rID=ManageCompanyObjectServices`;
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((response) => ParsingUtils.parseJsonObjects(response)),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getDiaplayCompanyObjectServices(ObjectID,ObjectCategory,ClientID) {
    let endpoint = `${this.API_URL}/updates/?rID=DiaplayCompanyObjectServices`;
    if (ClientID) 
      endpoint += `&ClientID=${ClientID}`;
    if (ObjectCategory)
      endpoint += `&Type=${ObjectCategory}`;
    if (ObjectID)
      endpoint += `&ID=${ObjectID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((response) => ParsingUtils.parseJsonObjects(response)),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateServiceQuickChange(ClientID, Type, ID, ServiceNameID, ServiceDescription) {
    let endpoint = `${this.API_URL}/updates/?rID=UpdateServiceQuickChange`;

    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (Type)
      endpoint += `&Type=${Type}`;
    if (ID)
      endpoint += `&ID=${ID}`;
    if (ServiceNameID)
      endpoint += `&ServiceNameID=${ServiceNameID}`;
    if (ServiceDescription)
      endpoint += `&ServiceDescription=${ServiceDescription}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((response) => ParsingUtils.parseJsonObjects(response)),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateServiceDescriptionQuickChange(ClientID, Type, ID, ServiceNameID, ServiceDescription) {
    let endpoint = `${this.API_URL}/updates/?rID=UpdateServiceDescriptionQuickChange`;

    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (Type)
      endpoint += `&Type=${Type}`;
    if (ID)
      endpoint += `&ID=${ID}`;
    if (ServiceNameID)
      endpoint += `&ServiceNameID=${ServiceNameID}`;
    if (ServiceDescription)
      endpoint += `&ServiceDescription=${ServiceDescription}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((response) => ParsingUtils.parseJsonObjects(response)),
        catchError(err => {
          return throwError(err);
        })
      );
  }
}


import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { from, Observable, of, throwError, forkJoin } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { AppConfig } from '../../app.config';
import { KBSubCategoriesModel } from './models/kb-subcategories.model';
import { KbPrintModel } from './models/kb-print.model';
import { Kb } from '../../shared/models/kb.model';
import { Tab } from '../../shared/models/tab.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { SharedService } from '../../shared/shared.service';

@Injectable()
export class KbListService {
  private readonly baseURL = this._config.config.rootURL;
  private readonly API_URL = this._config.config.apiURL;
  private readonly KB_SUB_CATEGORY_URL = this._config.config.apiURL + '/updates/dropdowns/?rID=PortalSubType&ItemType=Kb&ItemTypeID=';
  private config: any;

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient, 
    public router: Router,
    private sharedService: SharedService,
  ) {
    this.config = _config.getConfig();
  }

  getKb(id: any, clientId?: any, method?: string) {
    let endpoint = `${this.API_URL}/view/?rID=Object`;
    endpoint += '&ItemType=KB';
    if (id)
      endpoint += `&ItemID=${id}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
    if (method)
      endpoint += `&Method=${method}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getKBCategoryList(clientId?: number, classId?: any): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=KBCategoryList&version=2`;
    if ( classId != null && classId !== 'AllGlobal') {
      endpoint = `${this.API_URL}/datagrids/?rID=KBCategoryList&version=2&classId=${classId}`;
    }
    
    if (classId === 'AllGlobal') {
      endpoint += '&ClientID=0';
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFolders(id, clientId) {
    let endpoint = `${this.API_URL}/view/?rID=Folders`;
    if (id)
      endpoint += `&ItemID=${id}`;
    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }

    endpoint += '&ItemType=kb';

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkHaveIBeenPawned(PlainText) {
    let endpoint = `${this.baseURL}/portal3/ajax-updates/?rID=EncryptSHA1`;
    if (PlainText)
      endpoint += `&PlainText=${PlainText}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  pawnedPassword(password) {
    let endpoint = 'https://api.pwnedpasswords.com/range/';
    if (password)
      endpoint += password;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getLogs(id, clientId?: number) {
    let endpoint = `${this.API_URL}/view/?rID=Logs`;
    if (id)
      endpoint += `&ItemID=${id}`;

    endpoint += '&ItemType=KB';

    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getChanges(id, clientId) {
    let endpoint = `${this.API_URL}/view/?rID=Changes`;
    if (id)
      endpoint += `&ItemID=${id}`;

    endpoint += '&ItemType=KB';

    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(saveId, clientId, accountData) {
    let endpoint = `${this.API_URL}/submit/?rID=Submit`;

    if (saveId)
      endpoint += `&Save=${saveId}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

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

  getRevisions(ClientID: number, ItemID: number, type: string) {
    let endpoint;

    if(type == 'note')
      endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=KB`;
    else
      endpoint = `${this.API_URL}/updates/?rID=GetRevisions&ItemType=KB`;
      
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }
    if (ItemID) {
      endpoint += `&ItemID=${ItemID}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getKbSubCategories(categoryId: number): Observable<KBSubCategoriesModel> {
    const endpoint = this.KB_SUB_CATEGORY_URL + categoryId + '&ItemSubTypeID=&Optional=1';
    return this.http.get<KBSubCategoriesModel>(endpoint, this.getRequestHeaders());
  }

  public getSecurity(ItemID: number, clientId?): Observable<any> {
    let endpoint = `${this.API_URL}/security/?rID=SecurityTab&ItemType=KB`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public addUser(ItemID: number, SectionName, UserID): Observable<any> {
    let endpoint = `${this.API_URL}/security/?rID=AddACL`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;

    endpoint += '&ItemType=KB';

    if (SectionName)
      endpoint += `&SectionName=${SectionName}`;
    if (UserID)
      endpoint += `&UserID=${UserID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  public addGroup(ItemID: number, SectionName, GroupID): Observable<any> {
    let endpoint = `${this.API_URL}/security/?rID=AddACL`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;

    endpoint += '&ItemType=KB';

    if (SectionName)
      endpoint += `&SectionName=${SectionName}`;
    if (GroupID)
      endpoint += `&GroupID=${GroupID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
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

  getUsername(CredentialID: number, CredentialType?: string, ClientId?): Observable<any> {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetUsername'}`;

    if (CredentialID)
      endpoint += `${'&CredentialID='}${CredentialID}`;
    if (CredentialType)
      endpoint += `${'&CredentialType='}${CredentialType}`;
    if (ClientId)
      endpoint += `${'&ClientID='}${ClientId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPassword(CredentialID: number, CredentialType?: string, ClientId?): Observable<any> {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetPassword'}`;

    if (CredentialID)
      endpoint += `${'&CredentialID='}${CredentialID}`;
    if (CredentialType)
      endpoint += `${'&CredentialType='}${CredentialType}`;
    if (ClientId)
      endpoint += `${'&ClientID='}${ClientId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  printPdf(printableObjects: KbPrintModel[], shouldGetPasswords = false) {
    return from(printableObjects).pipe(
      concatMap(item => this.getKb(item.KbID, item.ClientID, 'View')
        .pipe(delay(1000))
      ),
      concatMap((kb: Kb) =>
        forkJoin({
          object: of(kb),
          folders: kb.Tabs.find((t: Tab) => t.TabName === 'Folders')
            ? this.getFolders(kb.KBID, kb.ClientID).pipe(
                map(f => f.Folders.filter(item => !item.Deleted)),
                catchError(error => of(null))
              )
            : of(null),
          relationships: kb.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.sharedService.getRelationShips(kb.KBID, kb.ClientID, 'KB').pipe(
                catchError(error => of(null))
              )
            : of(null),
          interactions: kb.Tabs.find((t: Tab) => t.TabName === 'Interaction')
            ? this.sharedService.getInteractions(kb.KBID, 'KB', kb.ClientID).pipe(
                catchError(error => of(null))
              )
            : of(null),
          credentials: kb.Tabs.find((t: Tab) => t.TabName === 'Credentials')
            ? this.sharedService.getCredentials(kb.KBID, 'KB', kb.ClientID).pipe(
                concatMap((c: any) => {
                  if (!shouldGetPasswords) {
                    return of(c);
                  }
                  return from(c.LocalCredentials).pipe(
                    concatMap((cred: LocalCredential) => 
                      forkJoin([
                        this.getUsername(Number(cred.credentialID), cred.credentialType).pipe(
                          map(res => cred.Username = res.UserName)
                        ),
                        this.getPassword(Number(cred.credentialID), cred.credentialType).pipe(
                          map(res => cred.Password = res.Password)
                        )
                      ])
                    ),
                    toArray(),
                    map(res => c)
                  )
                }),
              map(c => c.LocalCredentials),
              catchError(error => of(null))
            )
            : of(null),
          customTemplates: from(kb.Tabs.filter(t => t.TabType === 'Templates')).pipe(
            concatMap((tab: Tab) => this.getCustomTemplates(tab.TabID, kb.KBID, 'KB').pipe(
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
          )
        })),
      toArray()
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


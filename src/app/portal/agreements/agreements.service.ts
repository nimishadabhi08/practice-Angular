import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, throwError, from, forkJoin } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { User } from '../../login/login.model';
import { AppConfig } from '../../app.config';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AgreementSubTypesModel } from './models/agreement-sub-types.model';
import { AgreementPrintModel } from './models/agreement-print.model';
import { Agreement } from '../../shared/models/agreement.model';
import { Tab } from '../../shared/models/tab.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { SharedService } from '../../shared/shared.service';
import { ParsingUtils } from '../utils/parsing.utils';

@Injectable()
export class AgreementsService {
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
  private readonly baseURL = this._config.config.rootURL;
  private readonly API_URL = this._config.config.apiURL;
  private readonly AGREEMENT_SUB_TYPE_URL = this._config.config.apiURL + '/updates/dropdowns/?rID=PortalSubType&ItemType=Agreement&ItemTypeID=';

  getAgreement(id: number, clientId?: number, method?: string) {
    let endpoint = `${this.API_URL}${'/view/?rID=Object'}`;
    endpoint += `${'&ItemType=Agreement'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    if (method)
      endpoint += `${'&Method='}${method}`;

    // To avoid number parsing and truncation we should specify that JSON parsing should be skipped.
    endpoint += `&Format=text`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((response) => ParsingUtils.parseJsonObjects(response)),
        catchError(err => {
          // if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  getFolders(id, clientId) {
    let endpoint = `${this.API_URL}${'/view/?rID=Folders'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    endpoint += `${'&ItemType=Agreement'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          // if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getLogs(id, clientId?: number) {
    let endpoint = `${this.API_URL}${'/view/?rID=Logs'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    endpoint += `${'&ItemType=Agreement'}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          // if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getChanges(id, clientId) {
    let endpoint = `${this.API_URL}${'/view/?rID=Changes'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    endpoint += `${'&ItemType=Agreement'}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          // if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getSecurity(ItemID: number, clientId) {
    let endpoint = `${this.API_URL}${'/security/?rID=SecurityTab'}`;
    endpoint += `${'&ItemType=Agreement'}`;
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

  getRevisions(ClientID: number, ItemID: number, type: string) {
    let endpoint;
    if(type == 'note')
      endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=Agreement`;
    else if(type == 'image')
      endpoint = `${this.API_URL}/updates/?rID=GetRevisions&ItemType=Agreement`;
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

  getRelationShipsList(ItemID: number, clientId, type?) {
    // let endpoint = `${this.API_URL}${'/view/?rID=Relationships'}`;
    let endpoint = `${this.API_URL}/relationships/?rID=Relationship&Type1=Agreement&Method=Edit`;
    // let endpoint = `${this.API_URL}${'/view/?rID=TemplateFieldsValues'}`;
    if (type)
      endpoint += `&Type2=${type}`;
    if (ItemID)
      endpoint += `&ID=${ItemID}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    return this.http.post<any[]>(endpoint, {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    });
  }

  getCustomTemplates(templateID, itemID) {
    // api/portal4/view/?rID=TemplateFieldsValues&TemplateID=2037&ItemType=Contact&ItemID=2505
    let endpoint = `${this.API_URL}${'/view/?rID=TemplateFieldsValues'}`;
    if (templateID)
      endpoint += `${'&TemplateID='}${templateID}`;
    endpoint += `${'&ItemType='}${'Agreement'}`;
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

  addUser(ItemID: number, SectionName, UserID) {
    let endpoint = `${this.API_URL}${'/security/?rID=AddACL'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    endpoint += `${'&ItemType=Agreement'}`;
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
    endpoint += `${'&ItemType=Agreement'}`;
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

  getDropdownOptions(ClientID: number, ItemID: number) {
    let endpoint = `${this.API_URL}/view/?rID=ObjectOptions&ItemType=Agreement`;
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

  deleteAgreement(ItemID: number, ClientID: number) {
    let endpoint = `${this.baseURL}/portal3/ajax-updates/?rID=ConfirmDelete&type=Agreement`;
    if (ItemID) {
      endpoint += `&ID=${ItemID}`;
    }
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }
    endpoint += `&Method=Del`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(saveId, clientId, accountData) {
    let endpoint = `${this.API_URL}${'/submit/?rID=SubmitInfoAgreement'}`;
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

  getAgreementSubTypes(typeId: number): Observable<AgreementSubTypesModel> {
    const endpoint = this.AGREEMENT_SUB_TYPE_URL + typeId + '&ItemSubTypeID=&Optional=1';
    return this.http.get<AgreementSubTypesModel>(endpoint, this.getRequestHeaders());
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

  printPdf(printableObjects: AgreementPrintModel[], shouldGetPasswords = false) {
    return from(printableObjects).pipe(
      concatMap(item => this.getAgreement(item.AgreementID, item.ClientID, 'View')
        .pipe(delay(1000))
      ),
      concatMap((agreement: Agreement) =>
        forkJoin({
          object: of(agreement),
          folders: agreement.Tabs.find((t: Tab) => t.TabName === 'Folders')
            ? this.getFolders(agreement.AgreementID, agreement.ClientID).pipe(
                map(f => f.Folders.filter(item => !item.Deleted)),
                catchError(error => of(null))
              )
            : of(null),
          relationships: agreement.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.sharedService.getRelationShips(agreement.AgreementID, agreement.ClientID, 'Agreement').pipe(
                catchError(error => of(null))
              )
            : of(null),
          interactions: agreement.Tabs.find((t: Tab) => t.TabName === 'Interaction')
            ? this.sharedService.getInteractions(agreement.AgreementID, 'Agreement', agreement.ClientID).pipe(
                catchError(error => of(null))
              )
            : of(null),
          credentials: agreement.Tabs.find((t: Tab) => t.TabName === 'Credentials')
            ? this.sharedService.getCredentials(agreement.AgreementID, 'Agreement', agreement.ClientID).pipe(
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
          customTemplates: from(agreement.Tabs.filter(t => t.TabType === 'Templates')).pipe(
            concatMap((tab: Tab) => this.getCustomTemplates(tab.TabID, agreement.AgreementID).pipe(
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
      // 'Access-Control-Allow-Origin': '*'
    });
    return { headers: headers };
  }

}


import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { from, Observable, of, throwError, forkJoin } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { AppConfig } from '../../app.config';
import { DocumentPrintModel } from './models/document-print.model';
import { Tab } from '../../shared/models/tab.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { SharedService } from '../../shared/shared.service';
import { ParsingUtils } from '../utils/parsing.utils';

@Injectable()
export class DocumentService {
  private readonly API_URL = this._config.config.apiURL;
  config: any;

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient, 
    public router: Router,
    private sharedService: SharedService,
  ) {
    this.config = _config.getConfig();
  }

  getDocument(id: number, clientId?: number, method?: string) {
    let endpoint = `${this.API_URL}/view/?rID=Object`;
    endpoint += '&ItemType=Document';
    if (id)
      endpoint += `&ItemID=${id}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
    if (method)
      endpoint += `&Method=${method}`;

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

  getLogs(id, clientId) {
    let endpoint = `${this.API_URL}/view/?rID=Logs`;
    if (id)
      endpoint += `&ItemID=${id}`;
    endpoint += '&ItemType=Document';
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
    endpoint += '&ItemType=Document';
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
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

  getSecurity(ItemID: number, clientId) {
    let endpoint = `${this.API_URL}/security/?rID=SecurityTab`;
    endpoint += '&ItemType=Document';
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

  addUser(ItemID: number, SectionName, UserID) {
    let endpoint = `${this.API_URL}/security/?rID=AddACL`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    endpoint += '&ItemType=Document';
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

  addGroup(ItemID: number, SectionName, GroupID) {
    let endpoint = `${this.API_URL}/security/?rID=AddACL`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    endpoint += '&ItemType=Document';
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
      endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=Document`;
    else if(type == 'image')
      endpoint = `${this.API_URL}/updates/?rID=GetRevisions&ItemType=Document`;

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

  getDeleteDocuments(ClientID) {
    let endpoint = `${this.API_URL}/datagrids/?rID=DocumentList&Deleted=1`;

    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  recoverDocument(ItemID) {
    let endpoint = `${this.API_URL}/config/?rID=Deleted&Action=Recover&ItemType=Document`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteNonRecoveredDocument(ItemID) {
    let endpoint = `${this.API_URL}/config/?rID=Deleted&Action=Del&ItemType=Document`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(catchError(err => {
        return throwError(err);
      }));
  }

  deleteAllDocument() {
    const endpoint = `${this.API_URL}/config/?rID=Deleted&Action=Del&ItemType=Document&Del=ALL`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getFolders(id, clientId) {
    let endpoint = `${this.API_URL}${'/view/?rID=Folders&ItemType=Document'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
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

  printPdf(printableObjects: DocumentPrintModel[], shouldGetPasswords = false) {
    return from(printableObjects).pipe(
      concatMap(item => this.getDocument(item.DocumentID, item.ClientID, 'View')
        .pipe(delay(1000))
      ),
      concatMap(document =>
        forkJoin({
          object: of(document),
          folders: document.Tabs.find((t: Tab) => t.TabName === 'Folders')
            ? this.getFolders(document.DocumentID, document.ClientID).pipe(
                map(f => f.Folders.filter(item => !item.Deleted)),
                catchError(error => of(null))
              )
            : of(null),
          relationships: document.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.sharedService.getRelationShips(document.DocumentID, document.ClientID, 'Document').pipe(
                catchError(error => of(null))
              )
            : of(null),
          interactions: document.Tabs.find((t: Tab) => t.TabName === 'Interaction')
            ? this.sharedService.getInteractions(document.DocumentID, 'Document', document.ClientID).pipe(
                catchError(error => of(null))
              )
            : of(null),
          credentials: document.Tabs.find((t: Tab) => t.TabName === 'Credentials')
            ? this.sharedService.getCredentials(document.DocumentID, 'Document', document.ClientID).pipe(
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
          customTemplates: from(document.Tabs.filter(t => t.TabType === 'Templates')).pipe(
            concatMap((tab: Tab) => this.getCustomTemplates(tab.TabID, document.DocumentID, 'Document').pipe(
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


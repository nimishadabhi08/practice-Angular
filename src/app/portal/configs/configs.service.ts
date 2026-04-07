import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError, from, forkJoin } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { User } from '../../login/login.model';
import { AppConfig } from '../../app.config';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { ConfigPrintModel } from './models/config-print.model';
import { Configuration } from '../../shared/models/configuration.model';
import { Tab } from '../../shared/models/tab.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { SharedService } from '../../shared/shared.service';
import { ParsingUtils } from '../utils/parsing.utils';

@Injectable()
export class ConfigsService {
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

  getConfig(id: number, clientId?: number, method?: string) {
    let endpoint = `${this.API_URL}${'/view/?rID=Object'}`;
    endpoint += `${'&ItemType=ConfigObject'}`;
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

  getFolders(id, clientId) {
    let endpoint = `${this.API_URL}${'/view/?rID=Folders'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    endpoint += `${'&ItemType=Config'}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          // if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  checkHaveIBeenPawned(PlainText) {
    let endpoint = `${this.baseURL}${'/portal3/ajax-updates/?rID=EncryptSHA1'}`;
    if (PlainText)
      endpoint += `${'&PlainText='}${PlainText}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  pawnedPassword(password) {
    let endpoint = `${'https://api.pwnedpasswords.com/range/'}`;
    if (password)
      endpoint += `${password}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getLogs(id, clientId?: number) {
    let endpoint = `${this.API_URL}${'/view/?rID=Logs'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    endpoint += `${'&ItemType=ConfigObject'}`;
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
    endpoint += `${'&ItemType=ConfigObject'}`;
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
    endpoint += `${'&ItemType=ConfigObject'}`;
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
    endpoint += `${'&ItemType=ConfigObject'}`;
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
    let endpoint = `${this.API_URL}${'/submit/?rID=SubmitConfigObject'}`;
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

  getRevisions(ClientID: number, ItemID: number, type: string) {
    let endpoint;

    if(type == 'note')
      endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=ConfigObject`;
    else if(type == 'image')
      endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=ConfigObject`;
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

  getAllDevices(ItemID, ClientID, type) {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=PortalCustomOptions&ItemType=AllDevice`;

    if (ItemID) {
      endpoint += `&ItemID=${ItemID}`;
    }

    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }

    if (type) {
      endpoint += `&All=${type}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      )

  }

  getServices(itemId: string, isEdit = false) {
    let endpoint = `${this.API_URL}/view/configurations/?rID=Services&ItemType=ConfigObject`;

    if (isEdit) {
      endpoint += `&Method=Edit`;
    }
    else {
      endpoint += `&Method=View`;
    }

    if (itemId) {
      endpoint += `&ItemID=${itemId}`;
    }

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

  printPdf(printableObjects: ConfigPrintModel[], shouldGetPasswords = false) {
    return from(printableObjects).pipe(
      concatMap(item => this.getConfig(item.ConfigID, item.ClientID, 'View')
        .pipe(delay(1000))
      ),
      concatMap((config: Configuration) =>
        forkJoin({
          object: of(config),
          folders: config.Tabs.find((t: Tab) => t.TabName === 'Folders')
            ? this.getFolders(config.ConfigObjectID, config.ClientID).pipe(
                map(f => f.Folders.filter(item => !item.Deleted)),
                catchError(error => of(null))
              )
            : of(null),
          relationships: config.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.sharedService.getRelationShips(config.ConfigObjectID, config.ClientID, 'ConfigObject').pipe(
                catchError(error => of(null))
              )
            : of(null),
          interactions: config.Tabs.find((t: Tab) => t.TabName === 'Interaction')
            ? this.sharedService.getInteractions(config.ConfigObjectID, 'ConfigObject', config.ClientID).pipe(
                catchError(error => of(null))
              )
            : of(null),
          credentials: config.Tabs.find((t: Tab) => t.TabName === 'Credentials')
            ? this.sharedService.getCredentials(config.ConfigObjectID, 'ConfigObject', config.ClientID).pipe(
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
          customTemplates: from(config.Tabs.filter(t => t.TabType === 'Templates')).pipe(
            concatMap((tab: Tab) => this.getCustomTemplates(tab.TabID, config.ConfigObjectID, 'ConfigObject').pipe(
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


  spellPassword(ClientID: number, Key?: string): Observable<any> {
    let endpoint = `${this.API_URL}/credentials/?rID=SpellPassword`;
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }
    if (Key) {
      endpoint += `&Key=${Key}`;
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  clearUsernamepassword(userInfo) {
    const endpoint = `${this.API_URL}${'/credentials/?rID=DelUnP'}`;
    return this.http.post<any>(endpoint, userInfo, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTwoFARecoveryCodes(ConfigObjectID: any): Observable<any> {
    let endpoint = `${this.API_URL}/credentials/?rID=GetObjectTwoFARecoveryCodes`;
    endpoint = endpoint + "&ItemType=ConfigObject&ItemID=" + ConfigObjectID;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteTwoFARecoveryCodes(ConfigObjectID: any) {
    let endpoint = `${this.API_URL}/delete/?rID=DeleteTwoFARecoveryCodes`;
    endpoint = endpoint + "&ConfigObjectID=" + ConfigObjectID;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  uploadQRCode(fileInfo, ClientID: number, ConfigObjectID: number) {
    let endpoint = `${this.API_URL}${'/uploads/?rID=UploadObjectQRCode'}`;
    endpoint = endpoint + "&ItemType=ConfigObject&ClientID=" + ClientID + "&ItemID=" + ConfigObjectID;
    return this.http.post<any>(endpoint, fileInfo, {
      headers: new HttpHeaders({
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getOTP(clientID: any, ConfigObjectID: number) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetObjectOTP'}`;
    endpoint = endpoint + "&ItemType=ConfigObject&ItemID=" + ConfigObjectID;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  DeleteAccountQRCode(ConfigObjectID: number) {
    let endpoint = `${this.API_URL}${'/delete/?rID=DeleteObjectQRCode'}`;
    endpoint = endpoint + "&ConfigObjectID=" + ConfigObjectID;
    endpoint = endpoint + "&ItemType=ConfigObject";
    endpoint = endpoint + "&ItemID=" + ConfigObjectID;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkUsernamePwned(UserName) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=CheckUsernamePwned'}`;
    return this.http.post<any>(endpoint, { 'ItemType': '', 'Data': { 'UserName': `${UserName}` } }, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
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

}


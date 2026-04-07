import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError, from, forkJoin, iif } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { User } from '../../login/login.model';
import { AppConfig } from '../../app.config';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { SiteListModel } from './models/site-list.model';
import { Tab } from '../../shared/models/tab.model';
import { Account } from '../../shared/models/account.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { AccountPrintModel } from './models/account-print.model';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { SharedService } from '../../shared/shared.service';
import { ParsingUtils } from '../utils/parsing.utils';
import { KEYS } from '../../services/keys';

@Injectable()
export class AccountsService {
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
  private readonly VERIFY_PUSH_URL = this._config.config.apiURL + '/admin/Integrations/?rID=PassportalMSPVerifyPush';
  private readonly GET_SITE_LIST_URL = this._config.config.apiURL + '/updates/dropdowns/?rid=PortalObject&ItemType=Site&ItemID=';

  getAccount(id: number, clientId?: number, method?: string) {
    let endpoint = `${this.API_URL}${'/view/?rID=Object'}`;
    endpoint += `${'&ItemType=Account'}`;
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
          return throwError(err);
        })
      );
  }

  downloadFile(id) {
    let endpoint = `${this.API_URL}/ajax-updates/?rID=FolderFileObject`;
    if (id)
      endpoint += `&FolderFileID=${id}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getLogs(id, clientId?: number) {
    let endpoint = `${this.API_URL}${'/view/?rID=Logs'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    endpoint += `${'&ItemType=Account'}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(saveId, clientId, accountData) {
    let endpoint = `${this.API_URL}${'/submit/?rID=Submit'}`;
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

  getCustomFields(itemId) {
    let endpoint = `${this.API_URL}${'/view/?rID=CustomFieldsValues'}`;
    endpoint += `${'&ItemType=Account'}`;
    if (itemId)
      endpoint += `${'&ItemID='}${itemId}`;
    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  activeInactive(ClientID, ItemID, InOutStatus, InOutNotes) {
    let endpoint = `${this.API_URL}${'/submit/?rID=ActiveInactive'}`;
    endpoint += `${'&ItemType=FolderFile'}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    endpoint += `${'&InOutStatus='}${InOutStatus}`;
    if (InOutNotes)
      endpoint += `${'&InOutNotes='}${InOutNotes}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  renameFile(FolderFileID, FileName) {
    let endpoint = `${this.API_URL}${'/folders/?rID=RenameFile'}`;
    if (FolderFileID)
      endpoint += `${'&FolderFileID='}${FolderFileID}`;
    if (FileName)
      endpoint += `${'&FileName='}${FileName}`;
    return this.http.post<any>(endpoint, {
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

  editFile(FolderFileID, Description) {
    let endpoint = `${this.API_URL}${'/folders/?rID=UpdateFolderFileDesc'}`;
    if (FolderFileID)
      endpoint += `${'&FolderFileID='}${FolderFileID}`;
    if (Description)
      endpoint += `${'&Description='}${Description}`;
    return this.http.post<any>(endpoint, {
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

  deleteFile(FolderFileID) {
    let endpoint = `${this.API_URL}${'/folders/?rID=DeleteFolderFile'}`;
    if (FolderFileID)
      endpoint += `${'&FolderFileID='}${FolderFileID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getSecurity(ItemID: number, clientId) {
    let endpoint = `${this.API_URL}${'/security/?rID=SecurityTab'}`;
    endpoint += `${'&ItemType=Account'}`;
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
    endpoint += `${'&ItemType=Account'}`;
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
    endpoint += `${'&ItemType=Account'}`;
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

  checkHaveIBeenPawned(PlainText) {
       let endpoint = `${this.API_URL}${'/updates/?rID=EncryptSHA1'}`;
       return this.http.post<any>(endpoint, {'ItemType':'','Data':{'PlainText':`${PlainText}`}} , this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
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

  pawnedPassword(password) {
    let endpoint = `${'https://api.pwnedpasswords.com/range/'}`;
    if (password)
      endpoint += `${password}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getRevisions(ClientID: number, ItemID: number) {
    let endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=Account`;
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

  getSiteList(accountId: number, clientId: number): Observable<SiteListModel> {
    const endpoint = this.GET_SITE_LIST_URL + accountId + '&Optional=1&ClientID=' + clientId;
    return this.http.get<SiteListModel>(endpoint, this.getRequestHeaders());
  }

  checkPPTokenUser(MSPppAccountID: number) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=CheckPPTokenUser'}`;
    if (MSPppAccountID)
      endpoint += `${'&MSPppAccountID='}${MSPppAccountID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveUserPP(data): Observable<any> {
    const endpoint = `${this.API_URL}${'/admin/Integrations/?rID=SaveUserPassportalMSP'}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPPUsername(MSPppAccountID: number, AccountID: number, ClientID: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetUserNamePP'}`;

    if (MSPppAccountID)
      endpoint += `${'&MSPppAccountID='}${MSPppAccountID}`;
    if (AccountID)
      endpoint += `${'&id='}${AccountID}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;

    endpoint += "&type=Account&Method=View";

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPPPassword(MSPppAccountID: number, AccountID: number, ClientID: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetPasswordPP'}`;

    if (MSPppAccountID)
      endpoint += `${'&MSPppAccountID='}${MSPppAccountID}`;
    if (AccountID)
      endpoint += `${'&id='}${AccountID}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;

    endpoint += "&type=Account&Method=View";

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPpTokenPrompt() {
    let endpoint = `${this.API_URL}${'/credentials/?rID=PpTokenPrompt'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  uploadQRCode(fileInfo, ClientID: number, AccountID: number) {
    let endpoint = `${this.API_URL}${'/uploads/?rID=UploadAccountQRCode'}`;
    endpoint = endpoint + "&ClientID=" + ClientID + "&AccountID=" + AccountID;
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

  getOTP(clientID:any,AccountID: number) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetAccountOTP'}`;
    endpoint = endpoint + "&ItemType=Account&ItemID=" + AccountID;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  DeleteAccountQRCode(AccountID: number) {
    let endpoint = `${this.API_URL}${'/delete/?rID=DeleteAccountQRCode'}`;
    endpoint = endpoint + "&AccountID=" + AccountID;
    endpoint = endpoint + "&ItemType=Account";
    endpoint = endpoint + "&ItemID=" + AccountID;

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

  getFolders(id, clientId) {
    let endpoint = `${this.API_URL}${'/view/?rID=Folders&ItemType=Account'}`;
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

  getCustomTemplates(templateID, itemID, ItemType, displayPasswords = false) {
    let endpoint = `${this.API_URL}${'/view/?rID=TemplateFieldsValues'}`;
    if (templateID)
      endpoint += `${'&TemplateID='}${templateID}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (itemID)

    if (displayPasswords) {
      endpoint += '&PWD=1'
    }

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

  shouldGetPassword(item, shouldGetPasswords) {
    try {
      if (item && shouldGetPasswords) {
        var current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
        if (!current_user.DenyEncryptCode || item.CredentialAccess)
          return true;
        else
          return false;
      }
      else
        return false;
    }
    catch (e) {
      return false;
    }
  }

  printPdf(printableObjects: AccountPrintModel[], shouldGetPasswords = false) {
    return from(printableObjects).pipe(
      concatMap(item => this.getAccount(item.AccountID, item.ClientID, 'View')
        .pipe(
          delay(1000),
          // Obtain username and password if requested
          concatMap((account: Account) => this.shouldGetPassword(account, shouldGetPasswords)
            ? forkJoin([
                this.sharedService.getUsername(account.credentialID, account.credentialType).pipe(catchError(() => of(account))),
                this.sharedService.getPassword(account.credentialID, account.credentialType).pipe(catchError(() => of(account))),
              ]).pipe(
                map(([username, password]) => {
                  if (username && username.UserName) {
                    account.UserName = username.UserName;
                  }
                  if (password && password.Password) {
                    account.UserPassword = password.Password;
                  }
                  return account;
                }),
                catchError(() => of(account)),
              )
            : of(account)
          )
        )
      ),
      concatMap((account: Account) =>
        forkJoin({
          object: of(account),
          folders: account.Tabs.find((t: Tab) => t.TabName === 'Folders')
            ? this.getFolders(account.AccountID, account.ClientID).pipe(
              map(f => f.Folders.filter(item => !item.Deleted)),
              catchError(error => of(null))
            )
            : of(null),
          relationships: account.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.sharedService.getRelationShips(account.AccountID, account.ClientID, 'Account').pipe(
              catchError(error => of(null))
            )
            : of(null),
          interactions: account.Tabs.find((t: Tab) => t.TabName === 'Interaction')
            ? this.sharedService.getInteractions(account.AccountID, 'Account', account.ClientID).pipe(
              catchError(error => of(null))
            )
            : of(null),
          credentials: account.Tabs.find((t: Tab) => t.TabName === 'Credentials')
            ? this.sharedService.getCredentials(account.AccountID, 'Account', account.ClientID).pipe(
                concatMap((c: any) => {
                  if (!this.shouldGetPassword(account,shouldGetPasswords)) {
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
          customTemplates: from(account.Tabs.filter(t => t.TabType === 'Templates')).pipe(
            concatMap((tab: Tab) => this.getCustomTemplates(tab.TabID, account.AccountID, 'Account', this.shouldGetPassword(account, shouldGetPasswords)).pipe(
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

  verifyPush(data): Observable<any> {
    const endpoint = `${this.VERIFY_PUSH_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
  getTwoFARecoveryCodes(AccountID:any): Observable<any> {
    let endpoint = `${this.API_URL}/credentials/?rID=GetObjectTwoFARecoveryCodes`;
    endpoint = endpoint + "&ItemType=Account&ItemID=" + AccountID;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteTwoFARecoveryCodes(AccountID: any) {
    let endpoint = `${this.API_URL}/delete/?rID=DeleteTwoFARecoveryCodes`;
    endpoint = endpoint + "&AccountID=" + AccountID;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAccountLinkDevices(ClientId: any, AccountID: any): Observable<any> {
    let endpoint = `${this.API_URL}${'/view/?rID=AccountLinkedDeices&AccountID='}${AccountID}`;
    endpoint += `${'&ClientID='}${ClientId}`;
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

  addItemURL(urlData, ClientID) {
    let endpoint = `${this.config.apiURL}${'/updates/?rID=AddItemURL'}`;
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }
    return this.http.post<any>(endpoint, JSON.stringify(urlData), this.getRequestHeaders());
  }

  deleteItemURL(ID, ClientID) {
    let endpoint = `${this.API_URL}${'/updates/?rID=DeleteItemURL'}`;
    if (ID )
      endpoint += `${'&ID='}${ID}`;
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
  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }


 

}


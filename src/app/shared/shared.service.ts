import { Injectable, ElementRef } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, throwError, BehaviorSubject, ReplaySubject, of } from 'rxjs';
import { catchError, concatMap, debounceTime, finalize, map, take, takeUntil, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../services/http-status-code.enum';
import { AppConfig } from '../app.config';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { KEYS } from '../services/keys';
import { SwitchSubscription } from './models/switch-subscription.model';
import { ObjectType } from './models/enums/object-type.enum';
import { CopyObject } from './models/copy-object.model';
import { CustomTemplateObjects } from './models/custom-template-objects.model';
import { PublicURL } from './models/public-url.model';
import { Lookup } from './models/enums/google-company-lookup.enum';
import { GoogleCompanyLookup } from './models/google-company-lookup.model';
import { CurrentCompanyService } from '../services/current-company.service';
import { Title } from '@angular/platform-browser';
import { SynopsisSelection } from './models/synopsis-selection.model';
import { GlobalConstants } from '../core/helpers/global-constants';
import { Contact } from './models/contact.model';
import { ListingType } from './models/enums/listing-type.enum';
import { ScoreboardItem } from '../portal/admin-settings/site-settings/scoreboards/models/scoreboard-response.model';
import { FieldType } from './models/custom-template.model';
import { ParsingUtils } from '../portal/utils/parsing.utils';
import { FileRepositories } from '../portal/file-repositories/models/file-repositories.model';
import { SearchResult } from './models/search-result.model';
import Swal from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { Configuration } from './models/configuration.model';


declare let moment: any;


@Injectable({ providedIn: 'root' })
export class SharedService {
  private readonly baseURL = this._config.config.rootURL;
  private readonly API_URL = this._config.config.apiURL;
  private readonly API_URL_P5 = this._config.config.p5apiURL;
  private readonly GET_PUBLIC_URL = `${this.API_URL_P5}/api/updates/publicurl?ItemType=`;
  private readonly GOOGLE_COMPANY_LOOKUP_URL = `${this._config.config.apiURL}/api/?rID=AddressLookup&API=Google`;
  private readonly CLEAR_NOTIF = `/portal3/ajax-updates/?rID=DeleteNotifyEmail`;
  private readonly DELETE_TYPE_URL = this._config.config.apiURL + '/admin/delete/?rID=DeleteObjectType';
  private readonly GET_ALL_URL = this.API_URL + '/admin/views/sitesettings/?rID=SMTPNotificationSettings';
  private readonly GET_TEMPLATE_FORM_PORTALOBJECT = `${this.API_URL}/updates/?rID=TemplateFormPortalObjectFilterObjectOptions`;
  private readonly GET_DEVICE_SITE_ID = this.API_URL + '/views/?rID=GetDeviceSiteID';
  private readonly GET_TEMPLATE_FORM_PORTALOBJECT_PUBLIC = `${this.API_URL}/public/?rID=TemplateFormPortalObjectFilterObjectOptions`;
  private readonly GET_AI_SEARCH_SUPPORT_URL = `${this.baseURL}/support/?rID=Search&Search=`

  private readonly GET_RECORD_WARNING_LIMIT: number = 500;
  config: any;

  /**
   * Default number of items in grids.
   */
  itemsPerPage: number = 25;

  unhideDescription = new BehaviorSubject<boolean>(false);
  hideHelpSubject = new ReplaySubject<boolean>();
  hideHelp$: Observable<boolean>;

  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
    public router: Router,
    private storageManager: LocalStoreManager,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private _translate: TranslateService
  ) {
    this.config = _config.getConfig();
    this.hideHelp$ = this.hideHelpSubject.asObservable();
    this.hideHelpSubject.next(localStorage.getItem('hideHelp') === 'true');
  }

  setTitle(title) {
    if (GlobalConstants.clientId && GlobalConstants.companyName) {
      title = `${title} - ${GlobalConstants.companyName}`;
    }

    this.titleService.setTitle(`${title}`);
  }

  setAdminSettingsTitle(response, defaultTitle) {
    var prefix = "";
    var _location = window.location.href.toLowerCase();

    if (_location.indexOf("/groups-and-types/") >= 0)
      prefix = "Groups and Types - ";
    else if (_location.indexOf("/security/security-groups") >= 0)
      prefix = "Groups and Types - ";
    else if (_location.indexOf("/security/") >= 0)
      prefix = "Security - ";
    else if (_location.indexOf("/site-settings/") >= 0)
      prefix = "Site Settings - ";

    if (response) {
      if (response.Title)
        this.titleService.setTitle(`${prefix + response.Title}`);
      else if (response.title)
        this.titleService.setTitle(`${prefix + response.title}`);
      else
        if (defaultTitle)
          this.titleService.setTitle(`${prefix + defaultTitle}`);
    }
    else
      if (defaultTitle)
        this.titleService.setTitle(`${prefix + defaultTitle}`);
  }

  unhide() {
    this.unhideDescription.next(true);
  }

  checkDescription() {
    return this.unhideDescription.getValue()
  }

  /**
   * Sets up the focus in mobile view.
   * @param element HTML element
   */
  setFocusOnMobile(element: ElementRef) {
    if (this.isMobile()) {
      element.nativeElement.focus();
    }
  }

  public isMobile(): boolean {
    if (window.innerWidth < 577) {
      return true;
    }

    return false;
  }

  hidePortalObjectListOptionsColumn() {
    const current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (current_user && current_user.GeneralDisabledFeatures && current_user.GeneralDisabledFeatures.includes('HidePortalObjectListOptionsColumn')) {
      return true;
    }

    return false;
  }

  getCompany(clientID: number, method: string, itemID?) {
    let endpoint = `${this.API_URL}/view/?rID=Object&ItemType=Company`;

    endpoint += `&ClientID=${clientID || 0}&ItemID=${itemID || 0}`;

    if (method) {
      endpoint += `&Method=${method}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  getFolderGallery(itemId, clientId, itemType, folderId) {
    const endpoint = `${this.API_URL}/updates/?rID=ThumbnailGallery&ClientID=${clientId}&ItemID=${itemId}&ItemType=${itemType}&FolderID=${folderId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          //if (err.status == 401) this.router.navigateByUrl('/login');            
          return throwError(err);
        })
      );
  }

  getFolders(id, clientId, ItemType, isView = true) {
    let endpoint = `${this.API_URL}${'/view/?rID=Folders'}&Method=${isView ? 'View' : 'Edit'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getChanges(id, clientId, ItemType) {
    let endpoint = `${this.API_URL}${'/view/?rID=Changes'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getMaps(ItemID: number, ItemType, clientId?: number) {
    let endpoint = `${this.API_URL}${'/view/?rID=ObjectLocations'}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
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

  updateLatLong(addressID, addressGeocode, geocodeStatus) {
    const endpoint = '/portal3/ajax-updates/?rID=UpdatAddressGeoCode&addressID=' + addressID
      + '&AddressGeocode=' + addressGeocode + '&GeocodeStatus=' + geocodeStatus + '&random=' + Math.random();
    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );

  }

  shareCredential(ItemID: number, EncKey, ContactID, Type, PasswordID?, Expires?, description?, canGenerateLink?, Email?, ShareNotes?) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=SharePassword'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    if (Type)
      endpoint += `${'&ItemType='}${Type}`;
    if (EncKey)
      endpoint += `${'&EncKey='}${EncKey}`;
    endpoint += `${'&ContactID='}${ContactID}`;
    endpoint += `${'&Email='}${Email}`;
    if (PasswordID) {
      endpoint += `${'&PasswordID='}${PasswordID}`;
    }
    if (Expires) {
      endpoint += `${'&Expires='}${Expires}`;
    }
    if (description) {
      endpoint += `${'&Description='}${description}`;
    }
    if (canGenerateLink) {
      endpoint += `${'&Link=1'}`;
    }
    if (ShareNotes) {
      endpoint += `${'&ShareNotes=1'}`;
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  credentialContact(ClientID: number) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=SharePasswordContacts'}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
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

  getPassword(CredentialID: number, CredentialType?: string, ClientId?, TwoFAType?: string, OTP?: string): Observable<any> {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetPassword'}`;

    if (CredentialID)
      endpoint += `${'&CredentialID='}${CredentialID}`;
    if (CredentialType)
      endpoint += `${'&CredentialType='}${CredentialType}`;
    if (ClientId)
      endpoint += `${'&ClientID='}${ClientId}`;
    if (TwoFAType)
      endpoint += `${'&2FAType='}${TwoFAType}`;
    if (OTP)
      endpoint += `${'&2FACode='}${OTP}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateCredential(credentialsInfo, CredentialType, CredentialID) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=UpdateCredential'}`;
    if (CredentialID) {
      endpoint += `&CredentialID=${CredentialID}`;
    }
    if (CredentialType)
      endpoint += `&CredentialType=${CredentialType}`;
    return this.http.post<any>(endpoint, credentialsInfo, {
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

  updateCredentialJSON(credentialId, data: any): Observable<any> {
    const endpoint = `${this.API_URL}/credentials/?rID=UpdateCredential&CredentialID=${credentialId}&CredentialType=LocalPassword`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  checkPassword(password) {
    //missing forwardslash causes issue with proxy
    let endpoint = `${this.API_URL}${'/credentials/?rID=CheckPasswordPolicy'}`;

    var data = {
      Data: {
        "Password": password
      }
    }

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  public search(searchKey, clientId?, searchType?: string, fullkeyword: string = "", ClassID = 0): Observable<any> {
    let endpoint = `${this.API_URL}/search/?`;
    if (searchKey)
      if (fullkeyword)
        endpoint += `SearchKey=${searchKey.trim()}`;
      else
        endpoint += `SearchKey=${searchKey}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    if (fullkeyword)
      endpoint += `&fullkeyword=${fullkeyword}`;

      endpoint += `&SearchType=${searchType ? searchType : 'All'}&ClassID=${ClassID}`;

    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public rememberCompanyPullDown(clientId?) {
    let endpoint = `${this.API_URL}${'/search/?rID=RememberCompanyPullDown'}`;
    if (clientId) {
      endpoint += `${'&Option=Current'}`;
    }
    else {
      endpoint += `${'&Option=All'}`;
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  public companySearch(searchKey, isVendor?: boolean): Observable<SearchResult[]> {
    let endpoint = `${this.API_URL}/search/?`;
    if (searchKey)
      endpoint += `SearchKey=${encodeURIComponent(searchKey)}`;

    endpoint += `&SearchType=Company`;

    if (isVendor) {
      endpoint += `&Vendor=1`;
    }

    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getCompanyList(): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=CompanyList&version=2&O=0&DDOut=JStr`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  contactSearch(searchKey, emailRequired = false) {
    let endpoint = `${this.API_URL}${'/search/?'}`;
    if (searchKey)
      endpoint += `${'SearchKey='}${searchKey}`;
    if (emailRequired) {
      endpoint += '&RequireEmail=1';
    }
    endpoint += `${'&SearchType=Contact'}`;
    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  ObjectList(type1, type2, method, id, clientId) {
    let endpoint = `${this.API_URL}${'/relationships/?rID=Relationship'}`;
    endpoint += `${'&Type1='}${type1}`;
    endpoint += `${'&Type2='}${type2}`;
    endpoint += `${'&Method='}${method}`;
    endpoint += `${'&ClientID='}${clientId}`;
    endpoint += `${'&ID='}${id}`;
    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  saveRelationship(realtionshipInfo) {
    const endpoint = `${this.API_URL}${'/relationships/?rID=SaveRelationship'}`;
    return this.http.post<any>(endpoint, JSON.stringify(realtionshipInfo), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );

  }

  updateRelationship(realtionshipInfo) {
    const endpoint = `${this.API_URL}${'/relationships/?rID=UpdateRelationship'}`;
    return this.http.post<any>(endpoint, JSON.stringify(realtionshipInfo), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );

  }

  deleteRelationship(relationshipID) {
    let endpoint = `${this.API_URL}${'/relationships/?rID=DeleteRelationship'}`;
    if (relationshipID) {
      endpoint += `${'&LinkID='}${relationshipID}`;
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );

  }

  addRelationship(relationModal) {
    const endpoint = `${this.API_URL}${'/relationships/?rID=LinkNote'}`;
    return this.http.post<any>(endpoint, relationModal, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addCredential(credentialsInfo, clientId) {
    let endpoint = `${this.API_URL}/credentials/?rID=AddAdditionalCredential`;
    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }
    return this.http.post<any>(endpoint, JSON.stringify(credentialsInfo), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  renameCredentialType(type: string, oldValue: string, newValue: string) {
    let endpoint = `${this.API_URL}/credentials/?rID=RenameCredentialType`;
    return this.http.post<any>(endpoint,
      JSON.stringify({ ItemType: type, OldValue: oldValue, NewValue: newValue }),
      this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteCredential(passwordLocalID) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=DeleteAdditionalCredential'}`;
    if (passwordLocalID) {
      endpoint += `${'&PasswordLocalID='}${passwordLocalID}`;
    }
    return this.http.post<any>(endpoint, JSON.stringify(passwordLocalID), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );

  }

  deleteInteraction(WHID) {
    let endpoint = `${this.API_URL}${'/submit/?rID=DeleteInteraction'}`;
    if (WHID)
      endpoint += `${'&WHID='}${WHID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  public applyToAll(ItemType, ItemID: number, ClientID): Observable<any> {
    let endpoint = `${this.API_URL}/security/?rID=ApplyToAll`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ItemType)
      endpoint += `&ItemType=${ItemType}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  public blockUsers(ItemType, ItemID: number, BlockAllUsers): Observable<any> {
    let endpoint = `${this.API_URL}/security/?rID=BlockAllUsers`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ItemType)
      endpoint += `&ItemType=${ItemType}`;

    endpoint += `&BlockAllUsers=${BlockAllUsers}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  public blockClient(ItemType, ItemID: number, BlockClient): Observable<any> {
    let endpoint = `${this.API_URL}/security/?rID=BlockClient`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ItemType)
      endpoint += `&ItemType=${ItemType}`;

    endpoint += `&BlockClient=${BlockClient}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  denyClient(ItemID: number, val) {
    let endpoint = `${this.API_URL}${'/security/?rID=DenyUser'}`;
    if (ItemID) {
      endpoint += `${'&ClientID='}${ItemID}`;
    }
    endpoint += `${'&Add='}${val ? 1 : 0}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  deleteACL(ItemType, ItemID: number, ACLID?: number, ACLEditID?: number, ACLDeleteID?: number) {
    let endpoint = `${this.API_URL}${'/security/?rID=DeleteACL'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (ACLID)
      endpoint += `${'&ACLID='}${ACLID}`;
    if (ACLEditID)
      endpoint += `${'&ACLEditID='}${ACLEditID}`;
    if (ACLDeleteID)
      endpoint += `${'&ACLDeleteID='}${ACLDeleteID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  changeACL(ItemType, ItemID: number, ACLID?: number, Allow?: number) {
    let endpoint = `${this.API_URL}${'/security/?rID=ChangeACL'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (ACLID)
      endpoint += `${'&ACLID='}${ACLID}`;
    if (Allow != undefined || Allow != null) {
      if (Allow == 1 || Allow == 0)
        endpoint += `${'&Allow='}${Allow}`;
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  addFolder(ItemType, FolderNameNew, FolderDescriptionNew, OverwriteExistingFile: boolean, ItemID?: string, ClientID?: string) {
    let endpoint = `${this.API_URL}/folders/?rID=FolderAdd&OverwriteExistingFiles=${OverwriteExistingFile}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    if (FolderNameNew)
      endpoint += `${'&FolderNameNew='}${FolderNameNew}`;
    if (FolderDescriptionNew)
      endpoint += `${'&FolderDescriptionNew='}${FolderDescriptionNew}`;
    endpoint += `${'&FolderTypeIDNew=1'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateFolder(FolderId, Field, Value) {
    let endpoint = `${this.API_URL}${'/folders/?rID=FolderUpdate'}`;
    if (FolderId) {
      endpoint += `${'&FolderId='}${FolderId}`;
    }
    if (Field) {
      endpoint += `${'&Field='}${Field}`;
    }
    if (Value != undefined) {
      endpoint += `${'&Value='}${Value}`;
    }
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

  deleteFolder(FolderID, ClientID) {
    let endpoint = `${this.API_URL}${'/folders/?rID=DeleteFolder'}`;
    if (FolderID)
      endpoint += `${'&FolderID='}${FolderID}`;
    endpoint += `${'&ClientID='}${ClientID}`;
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

  uploadFile(url, fileInfo) {
    let endpoint = `${this.API_URL}/uploads/?rID=UploadFolderFormObject`;
    endpoint += url;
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

  addFile(url, fileInfo) {
    let endpoint = `${this.API_URL}/uploads/?rID=UploadForm`;
    endpoint += url;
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

  restoreFolder(FolderID) {
    let endpoint = `${this.API_URL}${'/folders/?rID=RestoreFolder'}`;
    if (FolderID)
      endpoint += `${'&FolderID='}${FolderID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  restoreFile(FolderFileID) {
    let endpoint = `${this.API_URL}${'/folders/?rID=RestoreFolderFile'}`;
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

  trashDeleted(ItemType, ItemID: number, ClientID) {
    let endpoint = `${this.API_URL}${'/folders/?rID=TrashDeleteFoldersFiles'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getDropdownOptions(ClientID: number, ItemID: number, ItemType) {
    let endpoint = `${this.API_URL}/view/?rID=ObjectOptions`;
    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }
    else
      endpoint += `&ClientID=0`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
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

  getCustomTemplates(templateID, itemID, ItemType, isPublic: boolean = false, PWD: any = "") {
    let endpoint = `${this.API_URL}${'/view/?rID=TemplateFieldsValues'}`;
    if (isPublic)
      endpoint = `${this.API_URL}${'/public/?rID=TemplateFieldsValues'}`;
    if (templateID)
      endpoint += `${'&TemplateID='}${templateID}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (itemID)
      endpoint += `${'&ItemID='}${itemID}`;
    if (PWD)
      endpoint += `${'&PWD='}${PWD}`;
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

  deleteObject(ItemID: number, ClientID: number, ItemType) {
    let endpoint = `${this.API_URL}/delete/?rID=Object`;
    if (ItemID) {
      endpoint += `&ItemID=${ItemID}`;
    }
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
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

  spellPassword(ClientID: number, Key?: string): Observable<any> {
    let endpoint = `${this.API_URL_P5}/api/credentials/spellpassword`;
    if (Key) {
      endpoint += `?Key=${Key}`;
    }
    if (ClientID && !Key) {
      endpoint += `?ClientID=${ClientID}`;
    }
    if (ClientID && Key) {
      endpoint += `&ClientID=${ClientID}`;
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  activeInactive(ClientID, ItemID, InOutStatus, InOutNotes) {
    let endpoint = `${this.API_URL}${'/folders/?rID=ActiveInactive'}`;
    endpoint += `${'&ItemType=FolderFile'}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    endpoint += `${'&Itemstatus='}${InOutStatus}`;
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
    if (Description)
      Description = encodeURIComponent(Description);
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

  // &Name=ARC&NameOperator=0&IPAddress=7777&IPOperator=1
  getPreview(obj?, clientID?) {
    let endpoint = `${this.API_URL}/updates/devices/?rID=AssignDevices`;

    if (clientID)
      endpoint += `&ClientID=${clientID}`

    return this.http.post<any>(endpoint, obj, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTypes(type, query?) {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=Types`;
    if (type)
      endpoint += `&ItemType=${type}`;
    if (query)
      endpoint += `${query}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getLists(ListType, ClientID?) {
    let endpoint = `${this.API_URL}/updates/dropdowns`;
    if (ListType == 'SiteList') {
       endpoint = `${this.API_URL_P5}/api/dropdowns/sitelist`;
      if (ClientID)
        endpoint += `?ClientID=${ClientID}`;
    }
    else {
      if (ListType)
        endpoint += `/?rID=${ListType}`;
      if (ClientID)
        endpoint += `&ClientID=${ClientID}`;
    }
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addForm(ClientID, Value) {
    let endpoint = `${this.API_URL}/submit/?rID=Submit`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    return this.http.post(endpoint, Value.toString(), {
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

  addDevice(ClientID, Value) {
    let endpoint = `${this.API_URL}/submit/?rID=SubmitDevice`;
    if (ClientID)
      endpoint += `&CLientID=${ClientID}`;
    return this.http.post(endpoint, Value.toString(), {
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

  addViewForms(FormType, ClientID, Value, params?: string) {
    let endpoint = `${this.API_URL}/submit/?rID=${FormType}`;
    if (ClientID)
      endpoint += `&CLientID=${ClientID}`;

    if (params) {
      endpoint += params;
    }

    return this.http.post(endpoint, Value.toString(), {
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

  public toggleUser(ClientID, Type, query): Observable<any> {
    let endpoint = `${this.API_URL}/submit/?rID=ActiveInactive`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (Type)
      endpoint += `&ItemType=${Type}`;
    if (query)
      endpoint += `${query}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteImage(Type, ItemID, ClientID?) {
    let endpoint = `${this.API_URL}/updates/?rID=DeleteFile`;
    if (Type)
      endpoint += `&ItemType=${Type}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;

    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    else
      endpoint += `&ClientID=0`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  recoverImage(Type, ItemID, ClientID?) {
    let endpoint = `${this.API_URL}/updates/?rID=UndeleteFile`;
    if (Type)
      endpoint += `&ItemType=${Type}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;

    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    else
      endpoint += `&ClientID=0`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  accessList(Type, ItemID, ClientID) {
    let endpoint = `${this.API_URL}/view/logs/?rID=LogsAccess`;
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

  pwdAccessList(Type, ItemID, ClientID) {
    let endpoint = `${this.API_URL}/view/logs/?rID=LogsPasswordAccess`;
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

  pwdChangeList(Type, ItemID, ClientID, TwoFAType?: string, OTP?: string) {
    let endpoint = `${this.API_URL}/view/logs/?rID=LogsPasswordChanges`;
    if (Type)
      endpoint += `&ItemType=${Type}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    if (TwoFAType)
      endpoint += `${'&2FAType='}${TwoFAType}`;
    if (OTP)
      endpoint += `${'&2FACode='}${OTP}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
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

  getRelatedObjects(objectType: string, clientId?: number, facilityId?: number, siteId?: number, all = false): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=${objectType}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
    if (facilityId)
      endpoint += `&FacilityID=${facilityId}`;
    if (siteId)
      endpoint += `&SiteID=${siteId}`;
    if (all) {
      endpoint += '&All=0';
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getRelatedScoreboard(itemId: string | number) {
    let endpoint = `${this.API_URL}/admin/views/sitesettings/?rID=Scoreboard`;
    if (itemId)
      endpoint += `&ItemId=${itemId}`;

    return this.http.get<ScoreboardItem>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  async getRelatedScoreboardFetch(itemId: string | number) {
    // Using fetch as angular HTTP is causing problems with this particular request.
    const response = await fetch(`${this.API_URL}/admin/views/sitesettings/?rID=Scoreboard&ItemId=${itemId}`);
    const data = await response.json();
    return data;
  }

  deleteEntity(Type, ItemID) {
    let endpoint = `${this.API_URL}/delete/?rID=Entity`;
    if (Type)
      endpoint += `&Type=${Type}`;
    if (ItemID)
      endpoint += `&ID=${ItemID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getConfirmation(type, ItemID) {
    let endpoint = `${this.API_URL}/delete/?rID=Object`;
    if (type)
      endpoint += `&ItemType=${type}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteItem(type, ItemID, ClientID?, ConfirmSync?) {
    let endpoint = `${this.API_URL}/delete/?rID=Object`;
    if (type)
      endpoint += `&ItemType=${type}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ClientID)
      endpoint += `&Move=1&MoveToClientID=${ClientID}`;
    endpoint += `&Confirm=1`;
    if (ConfirmSync)
      endpoint += `&ConfirmSync=1`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public massDelete(type, ids, canSkipMove = true, ClientID: any = "", NewSiteID?: number): Observable<any> {
    let endpoint = `${this.API_URL}/updates/?rID=MassDelete`;

    if (type)
      endpoint += `&ItemType=${type}`;

    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    if (canSkipMove == true)
      endpoint += `&skipmove=1`;

    if (NewSiteID)
      endpoint += `&NewSiteID=${NewSiteID}`;

    const data = {
      IDs: ids
    };

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  massOutOfService(itemtype, ids, type, inOutNotes?) {
    let endpoint = `${this.API_URL}/updates/?rID=MassOutOfService`;

    endpoint += `&Type=${type}`;

    if (itemtype)
      endpoint += `&ItemType=${itemtype}`;

    //if (ids)
    //  endpoint += `&IDs=${ids}`;

    const data = {
      Data: {
        "IDs": ids,
        "InOutNotes": inOutNotes
      }
    };

    return this.http.post<any>(endpoint, data, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getQRDropdowns(Type, ClientID) {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=QRLabelDisplayFields`;

    if (Type)
      endpoint += `&ItemType=${Type}`;

    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addAddress(AddressInfo: any): Observable<any> {
    const endpoint = `${this.API_URL}/addresses/?rID=Address&Method=Submit`;
    return this.http.post<any>(endpoint, AddressInfo, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        }
        )
      );
  }

  getCountryList() {
    const endpoint = `${this.API_URL}/addresses/?rID=CountryIDs`;
    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAddress(Method, addressID, clientId) {

    let endpoint = `${this.API_URL}/addresses/?rID=Address`;

    if (Method)
      endpoint += `&Method=${Method}`;
    if (addressID)
      endpoint += `&AddressID=${addressID}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
    return this.http.post<any>(endpoint, this.getRequestHeaders())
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

  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  public isExpired(expirationDate: string): boolean {
    const accountExpirationDate = new Date(expirationDate);
    const currentDate = new Date();
    if (accountExpirationDate < currentDate) {
      return true;
    }

    return false;
  }

  /**
   * Checks the status of the template data and converts its fields to a submit ready format.
   * 
   * @param templatesData is the template data from the localStorage to be processed for a saving event.
   * @param itemID is the itemID to be used for filtering the data.
   * @returns an object containing the response data with additional parameters.
   */
  public processTemplatesData(templatesData: any, itemID: any): any {
    const data = {
      body: new HttpParams(),
      status: true,
      tabID: '',
      itemID: '',
      type: '',
      templatesData: null
    };
    if (templatesData) {
      templatesData.filter(x => {

        var canProcess = false;

        if (x.hasOwnProperty("id")) {
          if (x.id == itemID)
            canProcess = true;
        }

        if (canProcess) {
          x.sections.filter(z => {
            const data = this.getBodyFields(z.Fields, itemID);
            for (const p of data.data.body.keys()) {
              data.data.body.set(p, data.data.body.get(p));
            }
          });
        }
      });
    }
    data.templatesData = templatesData;
    return data;
  }

  /**
   * Obtain the body fields to send to backend for saving.
   * 
   * @param fields is the field array to convert into body ready structure.
   * @param templateId is the template if
   */
  public getBodyFields(fields: any[], templateId: number) {
    const data: { body: HttpParams, tabID: number, status: boolean } = {
      body: new HttpParams,
      tabID: 0,
      status: false,
    };

    let summary = "";
    for (const f of fields) {
      if (f.IsRequired) {

        var isNull = false;

        if (f.FieldValue == null || f.FieldValue == '') {
          isNull = true;
        }

        if (f.FieldType == 'object' || f.FieldType == 'multiSelect') {
          if (f.FieldValue.length <= 0) {
            isNull = true;
          }
        }

        if (f.FieldType == 'password') {
          if (f.FieldValue) {
            if ((f.FieldValue.DecryptedPassword == '' || f.FieldValue.DecryptedPassword == null)
              &&
              (f.FieldValue.Password == '' || f.FieldValue.Password == null)) {
              isNull = true;
            }
          }
          else {
            isNull = true;
          }
        }

        if (f.FieldType == 'File') {
          if (f.FieldValue) {
            if (f.FieldValue.FileName == '' || f.FieldValue.FileName == null) {
              isNull = true;
            }
          }
          else {
            isNull = true;
          }
        }


        if (isNull) {
          f.isError = f.FieldName + ' is required';
          summary += '<tr><td>' + f.isError + '</td></tr>';
          data.tabID = templateId;
          data.status = false;
        }
      }

      if (f.FieldType == 'decimal') {
        if (!(/^[.\d]+$/.test(f.FieldValue)) && f.FieldValue && f.FieldValue != '') {
          data.tabID = templateId;
          f.isError = 'Invalid value for decimal type field ' + f.FieldName;
          summary += '<tr><td>' + f.isError + '</td></tr>';
          data.status = false;
        } else {
          data.body = data.body.set('field' + f.FieldID, f.FieldValue);
        }
      } else if (f.FieldType == 'int') {
        if (!(/^-?(0|[1-9]\d*)?$/.test(f.FieldValue)) && f.FieldValue && f.FieldValue != '') {
          data.tabID = templateId;
          f.isError = 'Invalid value for integer type field ' + f.FieldName;
          summary += '<tr><td>' + f.isError + '</td></tr>';
          data.status = false;
        } else {
          data.body = data.body.set('field' + f.FieldID, f.FieldValue);
        }
      } else if (f.FieldType == 'date') {
        if (f.FieldValue != '' && f.FieldValue && f.IncludeTime)
          data.body = data.body.set('field' + f.FieldID, this.getFormattedDate(f.FieldValue, true));
        else if (f.FieldValue != '' && f.FieldValue && !f.IncludeTime)
          data.body = data.body.set('field' + f.FieldID, this.getFormattedDate(f.FieldValue));
        else
          data.body = data.body.set('field' + f.FieldID, f.FieldValue);
      } else if (f.FieldType == 'keyvalue') {
        if (f.FieldValue) {
          if (f.FieldValue.length > 0 && f.FieldValue)
            data.body = data.body.set('field' + f.FieldID, JSON.stringify(f.FieldValue));
          else
            data.body = data.body.set('field' + f.FieldID, f.FieldValue);
        }
      } else if (f.FieldType === FieldType.Option) {
        try {
          if (f.FieldValue != null) {
            if (typeof f.FieldValue === 'string') {
              data.body = data.body.set('field' + f.FieldID, f.FieldValue);
            }
            else
              data.body = data.body.set('field' + f.FieldID, f.FieldValue[f.FieldValue.selectedIndex].value);
          }
          else
            data.body = data.body.set('field' + f.FieldID, "");
        }
        catch (e) {
          data.body = data.body.set('field' + f.FieldID, "");
          console.log(e);
        }
      }
      else if (f.FieldType === FieldType.Bool) {

        data.body = data.body.set('field' + f.FieldID, f.FieldValue);
        if (f.Notes)
          data.body = data.body.set('field' + f.FieldID + "_Notes", f.Notes);
        else
          data.body = data.body.set('field' + f.FieldID + "_Notes", '');

        if (f.StartTime)
          data.body = data.body.set('field' + f.FieldID + "_StartTime", f.StartTime);
        else
          data.body = data.body.set('field' + f.FieldID + "_StartTime", '');

        if (f.EndTime)
          data.body = data.body.set('field' + f.FieldID + "_EndTime", f.EndTime);
        else
          data.body = data.body.set('field' + f.FieldID + "_EndTime", '');

      }

      else if (f.FieldType === FieldType.TimeRange) {
        if (f.FieldValue == null || f.FieldValue == '<ac>')
          f.FieldValue = "";
        if (f.FieldValue) {
          var timeRange = f.FieldValue.split('<ac>');
          if (timeRange.length > 0) {
            if (timeRange.length >= 1) {
              if (timeRange[0])
                f.FieldValueFrom = timeRange[0] ? timeRange[0] : '';
              if (timeRange[1])
                f.FieldValueTo = timeRange[1] ? timeRange[1] : '';
            }
            else
              f.FieldValueFrom = timeRange[0];

            data.body = data.body.set('field' + f.FieldID, f.FieldValueFrom + "<ac>" + f.FieldValueTo);
          }
        }
        else
          data.body = data.body.set('field' + f.FieldID, "");

      }
      else {
        if (f.isError)
          f.isError = undefined;
        if (f.FieldType != 'file' && f.FieldType != 'object' && f.FieldType != 'drawdiagram' && f.FieldType != 'sheet' && f.FieldType != 'multiSelect' && f.FieldType != 'password') {
          if (f.FieldType == "hyperlink") {
            data.body = data.body.set('field' + f.FieldID + "_MetaData", f.MetaData);
          }
          data.body = data.body.set('field' + f.FieldID, f.FieldValue === null ? '' : f.FieldValue);
        }
        if (f.FieldType == FieldType.Password) {
          // if (!f.FieldValue.ReadOnly)
          data.body = data.body.set('field' + f.FieldID, f.FieldValue.DecryptedPassword);
        }
        if (f.FieldType == FieldType.MultiSelect) {
          if (f.FieldValue) {
            data.body = data.body.set('mField' + f.FieldID, f.FieldValue.join(','))
          }
        }
        if (f.FieldType == FieldType.Option) {
          if (f.FieldValue) {
            data.body = data.body.set('field' + f.FieldID, f.FieldValue);
          }
        }
        //if (f.FieldType == 'sheet') {
        //  if (f.FieldDraft) {
        //    if (f.FieldDraft.FieldValue) {
        //      data.body = data.body.set('field' + f.FieldID, f.FieldDraft.FieldValue);
        //      f.FieldValue = f.FieldDraft.FieldValue;
        //    }

        //    delete f.FieldDraft;
        //  }
        //  else
        //    if (f.FieldValue) {
        //      data.body = data.body.set('field' + f.FieldID, f.FieldValue);
        //    }
        //}
      }
    }

    return {
      data: data,
      summary: summary
    };
  }

  public handleTemplateTabs(data: any): void {
    const elements = document.getElementsByClassName('nav-link show active');
    for (let i = 0; i < elements.length; i++) {
      elements[i].className = 'nav-link';
    }
    const tabElements = document.getElementsByClassName('tab-pane active show');
    for (let i = 0; i < tabElements.length; i++) {
      tabElements[i].className = 'tab-pane';
    }
    if (document.getElementById('template' + data.tabID))
      document.getElementById('template' + data.tabID).className = 'nav-link show active';
    if (document.getElementById('tab-CustomTemplate'))
      document.getElementById('tab-CustomTemplate').className = 'tab-pane show active';
  }

  private getFormattedDate(date, IncludeTime = false) {
    let da;
    date = new Date(date);
    if (date.getDate() < 10) {
      da = '0' + date.getDate();
    } else
      da = date.getDate();

    let ma;
    if ((date.getMonth() + 1) < 10) {
      ma = '0' + (date.getMonth() + 1);
    } else
      ma = date.getMonth() + 1;

    if (IncludeTime) {
      let hours = date.getHours();
      let minutes = date.getMinutes();
      let seconds = date.getSeconds();

      let time = [
        hours < 10 ? '0' + hours : hours,
        minutes < 10 ? '0' + minutes : minutes,
        seconds < 10 ? '0' + seconds : seconds
      ].join(':');

      return + ma + '/' + da + '/' + date.getFullYear() + ' ' + time;
    }
    else
      return + ma + '/' + da + '/' + date.getFullYear();
  }

  public saveNoteDraft(objectType: string, objectId: number, body: URLSearchParams) {
    const endpoint = `${this.API_URL}/submit/?rID=SubmitNotes&ItemType=${objectType}&ItemID=${objectId}&Draft=1`;

    return this.http.post<any>(endpoint, body.toString(), {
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

  public discardDraft(objectType: string, objectId: number) {
    const endpoint = `/api/portal4/updates/?rID=DiscardNotesDraft&itemType=${objectType}&itemID=${objectId}`;

    return this.http.get<any>(endpoint);
  }

  public getDiscardDraftText(username: string, datetime: string): string {
    return `Draft Below! ${username} - ${datetime}`;
  }

  public isExpiredIn30Days(expirationDate: string): boolean {
    const objExpirationDate = new Date(expirationDate);
    const compareDate = new Date();
    compareDate.setDate(compareDate.getDate() + 30);
    if (objExpirationDate < compareDate) {
      return true;
    }

    return false;
  }

  isItemNewIn7Days(subDate) {
    if (subDate) {
      var currentDateMinus7 = new Date();
      currentDateMinus7.setDate(currentDateMinus7.getDate() - 7);

      var dateToCompare = new Date(subDate);

      if (dateToCompare > currentDateMinus7) {
        return true;
      }
      else {
        return false;
      }
    }
    return false;
  }

  getCredentialsExpiry() {
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rid=ShareCredentialsExpiry'}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  setColumns(type, columns) {
    let endpoint = `${this.API_URL}/config/?rID=SetColumns&Type=${type}`;

    if (type == 'MyPasswords')
      endpoint = `${this.API_URL_P5}/api/config/setcolumns?Type=${type}`;

    return this.http.post<any>(endpoint, columns)
      .pipe(
        catchError(err => throwError(err))
      )
  }

  getColumns(type) {
    let endpoint = `${this.API_URL}/config/?rID=Columns&Type=${type}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => throwError(err))
      )
  }

  hideHelp() {
    const endpoint = `${this.API_URL}/help/?rID=HideHelp`;

    return this.http.get<any>(endpoint)
      .pipe(
        tap(res => {
          this.hideHelpSubject.next(res.HideHelp);
        }),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  unHideHelp() {
    let endpoint = `${this.API_URL}/help/?rID=UnhideHelp`;

    return this.http.get<any>(endpoint)
      .pipe(
        tap(res => {
          this.hideHelpSubject.next(res.HideHelp);
        }),
        catchError(err => {
          return throwError(err)
        })
      )
  }

  /**
   * Converts a date to the format: yyyy-mm-dd
   */
  public convertDate(dateValue: string | Date) {
    if (dateValue) {
      const date = new Date(dateValue);
      return date.getFullYear() + '/' + (date.getMonth() + 1) + '/' + date.getDate();
    }

    return dateValue;
  }

  public deleteAddress(id): Observable<any> {
    const endpoint = `${this.API_URL}/delete/?rID=Entity&Type=Address&ID=${id}`;

    return this.http.get<any>(endpoint);
  }

  public getO365Link(url: string): Observable<any> {
    return this.http.get<any>(url);
  }

  public handleNavbarState() {
    const navbar = document.querySelector('#navbar') as HTMLElement;
    if (document.querySelector('#searchpopup').classList.contains('menupopupshow')) {
      navbar.style.zIndex = '2';
    } else {
      navbar.style.zIndex = '1';
    }
  }


  public addHint(newhint) {
    let endpoint = `${this.API_URL_P5}${'/api/myportal/addhint?newhint=' + newhint}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getHint() {
    let endpoint = `${this.API_URL_P5}${'/api/myportal/gethint'}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public addePersonalKey(data) {
    let endpoint = `${this.API_URL_P5}${'/api/submit/mypasswords'}`;
    return this.http.post<any>(endpoint, data.toString(), {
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

  public checkPersonalKey(data) {
    let endpoint = `${this.API_URL_P5}${'/api/submit/mypasswords'}`;
  return this.http.post<any>(endpoint, data.toString(), {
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

  public resetPersonalKey() {
    let endpoint = `${this.API_URL_P5}${'/api/myportal/resetpersonalkey'}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public resetMyPassword(code) {
    let endpoint = `${this.API_URL_P5}${'/api/submit/resetmypassword?PersonalResetCode=' + code}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public switchSubscription(type: string, id: string | number, status: number, clientId: string | number): Observable<SwitchSubscription> {
    const endpoint = `${this.API_URL}/updates/?rID=Notify&Type=${type}&ID=${id}&Status=${status}&ClientID=${clientId}`;
    return this.http.get<SwitchSubscription>(endpoint);
  }

  public copyObject(objectType: ObjectType, objectId: number, clientId: number): Observable<CopyObject> {
    let rid: string = '';
    let objectIdentifier: string = '';

    switch (objectType) {
      case ObjectType.Device:
        rid = 'CopyDevice';
        objectIdentifier = 'DeviceID';
        break;

      case ObjectType.Configuration:
        rid = 'CopyConfiguration';
        objectIdentifier = 'ConfigObjectID';
        break;

      case ObjectType.Document:
        rid = 'CopyDocument';
        objectIdentifier = 'DocumentID';
        break;

      case ObjectType.KB:
        rid = 'CopyKB';
        objectIdentifier = 'KBID';
        break;
    }

    const endpoint = `${this.API_URL}/updates/?rID=${rid}&${objectIdentifier}=${objectId}&ClientID=${clientId}`;
    return this.http.get<CopyObject>(endpoint);
  }

  massMoveObjects(itemtype, data) {
    if (itemtype == "KB")
      itemtype = "KBs";
    else if (itemtype == "Configuration")
      itemtype = "ConfigObject";

    let endpoint = `${this.API_URL}/updates/?rID=MassMoveObjects`;

    if (itemtype)
      endpoint += `&ItemType=${itemtype}`;

    return this.http.post<any>(endpoint, data, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Endpoint to delete the expiry notifications.
   * 
   * All expiry notifications of the selected item type will be cleared.
   * 
   * @param itemType is the item type to clear notifications
   * @param clientId is the optional client id to clear
   * @returns the response from the server
   */
  deleteExpiryNotifications(itemType, clientId) {
    let endpoint = `${this.API_URL}/updates/?rID=RemoveExpirationAlerts`;

    if (itemType)
      endpoint += `&ItemType=${itemType}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getObjects(rID: string, itemType: string, clientId: string, isPublic?, permalink?): Observable<any> {
    let endpoint = `${this.API_URL}/updates/dropdowns/`;

    if (isPublic)
      endpoint = `${this.API_URL}/public/?rID=Dropdowns&DropdownType=PortalObject`;

    if (rID && !isPublic) {
      endpoint += `?rID=${rID}`;
    }

    if (itemType) {
      endpoint += `&ItemType=${itemType}`;
    }

    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }

    if (isPublic) {
      endpoint += `&Permalink=${permalink}`;
    }

    return this.http.get<any>(endpoint);
  }

  /**
   * Gets portal custom options using the rID=PortalCustomOptions.
   * 
   * @param itemId is the item id
   * @param deviceId is the device id
   * @returns the HTTP Observable of this call (GET).
   */
  public getDeviceIpOptions(itemId: string | number, deviceId: string | number) {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=PortalCustomOptions&ItemType=DeviceIP&ItemID=${itemId}&DeviceID=${deviceId}&DisplayHost=true`;

    if (!itemId || !deviceId) {
      const err = 'Invalid call for getting device IP options. Should be called with item and device ids.';
      console.error(err);
      return throwError(err);
    }

    return this.http.get<any>(endpoint);
  }

  public getObjectTypes(): Observable<CustomTemplateObjects> {
    const endpoint = `${this.API_URL}/updates/dropdowns/?rID=PortalCustomOptions&ItemType=CustomTemplatePortalObject`;
    return this.http.get<CustomTemplateObjects>(endpoint);
  }

  generatePassphrase(data): Observable<any> {
    const endpoint = `${this.API_URL}/credentials/?rID=PassphraseGenerator`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  requestAccess(url, reason, cliendID, itemType = null) {
    let endpoint = `${this.API_URL}${'/security/?rID=RequestAccess'}`;
    if (url)
      endpoint += `${'&request='}${encodeURIComponent(url)}`;

    if (reason)
      endpoint += `${'&RAR='}${encodeURIComponent(reason)}`;

    if (cliendID)
      endpoint += `${'&ClientID='}${encodeURIComponent(cliendID)}`;

    if (itemType)
      endpoint += `${'&ItemType='}${encodeURIComponent(itemType)}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getRequestAccessInfo(cliendID, itemID, itemType) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetRequestAccessInfo'}`;
    if (itemID)
      endpoint += `${'&ItemType='}${encodeURIComponent(itemType)}`;

    if (itemType)
      endpoint += `${'&ItemID='}${encodeURIComponent(itemID)}`;

    if (cliendID)
      endpoint += `${'&ClientID='}${encodeURIComponent(cliendID)}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  public getPublicURL(itemType: string): Observable<PublicURL> {
    const endpoint = `${this.GET_PUBLIC_URL}${itemType}`;
    return this.http.get<PublicURL>(endpoint);
  }

  public getCompaniesByGoogle(companyName: string, type: Lookup, countryCode: string, pageToken?: string): Observable<GoogleCompanyLookup> {
    let endpoint = this.GOOGLE_COMPANY_LOOKUP_URL;

    if (type) {
      endpoint += `&Type=${type}`;
    }

    if (companyName) {
      endpoint += `&Query=${companyName}`;
    }

    if (countryCode) {
      endpoint += `&CountryCode=${countryCode}`;
    } else {
      endpoint += `&CountryCode=US`;
    }

    if (pageToken) {
      endpoint += `&PageToken=${pageToken}`;
    }

    return this.http.get<GoogleCompanyLookup>(endpoint);
  }

  getFileOpenSelection() {
    let endpoint = `${this.API_URL}${'/admin/updates/usersettings/?rID=GetFileOpenSelection'}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  saveFileOpenSelection(choice: string) {
    let endpoint = `${this.API_URL}${'/admin/updates/usersettings/?rID=SaveFileOpenSelection'}`;
    if (choice) {
      endpoint += `&choice=${choice}`;
    }
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }


  public getSynopsis(selection?: SynopsisSelection, clientId?: number): Observable<any> {
    let endpoint = `${this.API_URL}/dashboard/?rID=Synopsis&General=1`;

    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }

    if (selection) {
      if (selection.gAccounts)
        endpoint += '&GAccounts=1';
      if (selection.gAgreements)
        endpoint += '&GAgreements=1';
      if (selection.gCompanies)
        endpoint += '&GCompanies=1';
      if (selection.gConfigurations)
        endpoint += '&GConfigurations=1';
      if (selection.gContacts)
        endpoint += '&GContacts=1';
      if (selection.gDevices)
        endpoint += '&GDevices=1';
      if (selection.gDocuments)
        endpoint += '&GDocuments=1';
      if (selection.gFacilities)
        endpoint += '&GFacilities=1';
      if (selection.gIpnetworks)
        endpoint += '&GIPNetworks=1';
      if (selection.gSites)
        endpoint += '&GSites=1';
      if (selection.gEstimatedUsers)
        endpoint += '&GEstimatedUsers=1';
      if (selection.gCabinets)
        endpoint += '&GCabinets=1';
      if (selection.accounts)
        endpoint += '&Accounts=1';
      if (selection.agreements)
        endpoint += '&Agreements=1';
      if (selection.contacts)
        endpoint += '&Contacts=1';
      if (selection.devices)
        endpoint += '&Devices=1';
      if (selection.services)
        endpoint += '&Services=1';
      if (selection.documents)
        endpoint += '&Documents=1';
      if (selection.configurations)
        endpoint += '&Configurations=1';
      if (selection.kbs)
        endpoint += '&KBs=1';
      if (selection.displayCounts)
        endpoint += '&ZeroCount=1';
    } else {
      endpoint += '&Devices=1&Services=1&GAccounts=1&GAgreements=1&GContacts=1&GSites=1&GFacilities=1&GIPNetworks=1&GCompanies=1&GCabinets=1';
    }

    return this.http.get<any>(endpoint);
  }

  public getSynopsisForPrint(clientId?: string): Observable<any> {
    let endpoint = `${this.API_URL}/dashboard/?rID=Synopsis&General=1`;

    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }

    endpoint += '&GAccounts=1';
    endpoint += '&GAgreements=1';
    endpoint += '&GCompanies=1';
    endpoint += '&GConfigurations=1';
    endpoint += '&GContacts=1';
    endpoint += '&GDevices=1';
    endpoint += '&GDocuments=1';
    endpoint += '&GFacilities=1';
    endpoint += '&GIPNetworks=1';
    endpoint += '&GSites=1';
    endpoint += '&GEstimatedUsers=1';
    endpoint += '&GCabinets=1';
    endpoint += '&Accounts=1';
    endpoint += '&Agreements=1';
    endpoint += '&Contacts=1';
    endpoint += '&Devices=1';
    endpoint += '&Services=1';
    endpoint += '&Documents=1';
    endpoint += '&Configurations=1';
    endpoint += '&KBs=1';
    endpoint += '&ZeroCount=1';

    return this.http.get<any>(endpoint);
  }

  UpdateTeamplateConfiguration(themeSettings) {
    //missing forwardslash causes issue with proxy
    let endpoint = `${this.API_URL}${'/updates/?rID=UpdateTeamplateConfiguration'}`;

    var data = {
      Data: {
        "themeSettings": themeSettings
      }
    }

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  toogleZoom(zoom) {

    //var canZoom = false;

    //if (navigator.userAgent.toLowerCase().indexOf('firefox') > -1) {
    //  canZoom = false;
    //}
    //else
    //  canZoom = true;

    $("body").removeClass('layout-zoom-small');
    $("body").removeClass('layout-zoom-small-body');
    $("body").removeClass('layout-zoom-small-html');
    $("body").removeClass('layout-zoom');
    $("body").removeClass('zoom-body');
    $("body").removeClass('zoom-html');

    if (zoom == 'sm') {
      $("body").addClass('layout-zoom-small');
      $("body").addClass('layout-zoom-small-body');
      $("body").addClass('layout-zoom-small-html');
    }
    else if (zoom == 'md') {
      $("body").addClass('layout-zoom');
      $("body").addClass('zoom-body');
      $("body").addClass('zoom-html');
    }
  }

  resetZoom() {
    var zoom = false;
    var current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    const storageOptions = current_user.themeSettings;
    if (storageOptions && storageOptions != "") {

      var IsJsonString = function (str) {
        try {
          JSON.parse(str);
        } catch (e) {
          return false;
        }
        return true;
      }

      if (IsJsonString(storageOptions)) {
        var options = JSON.parse(storageOptions);
        zoom = options.zoom;
      }
    }

    this.toogleZoom(zoom);
  }

  setSynopsisSelection(selection: SynopsisSelection) {

    let endpoint = `${this.API_URL}/config/?rID=SetSynopsisSelectionSettings`;
    return this.http.post<any>(endpoint, selection)
      .pipe(
        catchError(err => throwError(err))
      )
  }

  public onChangeObject(objectType: string, clientId: string | number, objectId: string): void {
    this.router.navigate(['/app', objectType, clientId, objectId]);
  }

  public getObjectListing(objectType: ObjectType, clientId: string, hideOutOfServiceObjects: boolean = false): Observable<any> {
    var queryParams = "&All=0";
    if (hideOutOfServiceObjects)
      queryParams = queryParams + "&O=0";
    switch (objectType) {
      case ObjectType.Account:
        return this.getAccountList(null, Number(clientId), queryParams);

      case ObjectType.Agreement:
        return this.getAgreementsList(null, Number(clientId), queryParams);

      case ObjectType.Contact:
        return this.getContactsList(null, null, Number(clientId), queryParams);

      case ObjectType.ConfigObject:
        return this.getConfigsList(null, Number(clientId), queryParams);

      case ObjectType.Device:
        return this.getDevicesList(null, null, Number(clientId), queryParams);

      case ObjectType.Document:
        return this.getDocumentList(null, Number(clientId), queryParams);

      case ObjectType.KB:
        return this.getkbList(null, Number(clientId));

      case ObjectType.FormInstance:
        return this.getFormInstanceList(null, clientId, queryParams);

      case ObjectType.Site:
        return this.getSiteList(null, Number(clientId), queryParams);

      case ObjectType.Facility:
        return this.getFacilityList(null, Number(clientId), queryParams);

      case ObjectType.IPNetwork:
        return this.getIpnetworkList(null, Number(clientId), queryParams);

      case ObjectType.Cabinet:
        return this.getCabinetList(null, Number(clientId), queryParams);

      case ObjectType.Synopsis:
      case ObjectType.Listing:
        return of({ name: "", datagrid: [] });

      default:
        return throwError(new Error('ObjectType not found.'));
    }
  }

  public getFilteredList(redirectType: string, searchParam: string, value: string) {
    let endpoint = `${this.API_URL}/datagrids/?rID=${redirectType}&version=2`;

    if (searchParam && value) {
      endpoint += `&${searchParam}=${value}`;
    }

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => throwError(err))
      );
  }

  public getAccountList(id: number, clientId?: number, queryprms?: any, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=AccountList&version=2`;
    if (id)
      endpoint += `&TypeID=${id}`;
    if (queryprms)
      endpoint += queryprms;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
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

  public getAgreementsList(id?: number, clientId?: number, queryprms?: any, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=AgreementList&version=2`;
    if (id)
      endpoint += `&TypeID=${id}`;
    if (queryprms)
      endpoint += queryprms;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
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

  public getContactsList(id: number, isContactGroup: boolean, clientId?: number, queryprms?: string, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=ContactList&version=2`;
    console.log(showHideOutOfServiceObject);
    if (!isContactGroup && id) {
      endpoint += `&TypeID=${id}`;
    }

    if (isContactGroup) {
      endpoint += `&ContactGroupID=${id}`;
    }

    if (queryprms) {
      endpoint += queryprms;
    }

    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }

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

  public getConfigsList(id: number, clientId?: number, queryprms?: any, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=ConfigList&version=2`;
    if (id)
      endpoint += `&TypeID=${id}`;
    if (queryprms)
      endpoint += queryprms;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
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

  public getDevicesList(id: number, domain, devicesClientId?: number, queryprms?: any, isService: boolean = false, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=DeviceList&version=2`;
    if (id)
      endpoint += (isService ? `${'&ServiceNameId='}${id}` : `${'&TypeID='}${id}`);
    if (domain)
      endpoint += `&Domain=${encodeURIComponent(domain)}`;
    if (queryprms)
      endpoint += queryprms;
    if (devicesClientId)
      endpoint += `&ClientID=${devicesClientId}`;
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

  public getDocumentList(id: number, clientId?: number, queryprms?: any, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=DocumentList&version=2`;
    if (id)
      endpoint += `&TypeID=${id}`;
    if (queryprms)
      endpoint += queryprms;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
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

  public getkbList(
    classId?: any,
    clientId?: number,
    categoryId?: number,
    subCategoryId?: number,
    queryprms?: any,
    val?: any,
    kbClass?: any,
    showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=KBList&version=2`;
    if (classId !== null && classId !== 'AllGlobal') {
      if (categoryId)
        endpoint += `&${kbClass ? 'ClassID' : 'KBCategoryID'}=${categoryId}`;
      if (subCategoryId)
        endpoint += `&KBSubCategoryID=${subCategoryId}`;
      if (clientId)
        endpoint += `&ClientID=${clientId}`;

      if (queryprms)
        endpoint += queryprms;
      if (val)
        endpoint += val;
    } else {
      endpoint = `${this.API_URL}/datagrids/?rID=KBList&version=2`;
      if (queryprms)
        endpoint += queryprms;

      if (classId === 'AllGlobal') {
        endpoint += '&ClientID=0';
      } else if (clientId) {
        endpoint += '&ClientID=' + clientId;
      }

      if (val) {
        endpoint += val;
      }
    }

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

  public getFormInstanceList(ItemID, ClientID?, queryprms?): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=FormInstanceList&version=2`;
    if (ItemID)
      endpoint += `&FormID=${ItemID}`;
    if (queryprms)
      endpoint += queryprms;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getSiteList(id: number, clientId?: number, queryprms?: any, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=SiteList&version=2`;
    if (id)
      endpoint += `&SiteTypeID=${id}`;
    if (queryprms)
      endpoint += queryprms;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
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

  public getFacilityList(id: number, clientId?: number, queryprms?: any, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=FacilityList&version=2`;
    if (id)
      endpoint += `&FacilityTypeID=${id}`;
    if (queryprms)
      endpoint += queryprms;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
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

  public getCabinetList(id: number, clientId?: number, queryprms?: any, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=CabinetList&version=2`;
    if (id)
      endpoint += `&CabinetTypeID=${id}`;
    if (queryprms)
      endpoint += queryprms;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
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

  public getIpnetworkList(id: number, clientId?: number, queryprms?: any, showHideOutOfServiceObject?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}/datagrids/?rID=IPNetworkList&version=3`;
    if (id)
      endpoint += `&IpnetworkTypeID=${id}`;
    if (queryprms)
      endpoint += queryprms;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    // To avoid number parsing and truncation we should specify that JSON parsing should be skipped.
    endpoint += `&Format=text`;
    if (showHideOutOfServiceObject == false)
      endpoint += `&O=0`;
    if (showHideOutOfServiceObject == true)
      endpoint += `&O=1`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((response) => ParsingUtils.parseJsonObjects(response)),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Determines the itemType query param for the rID=Object and returns the related observable.
   * @param objectType comes from the datagrid endpoint (name property)
   * @param id object id
   * @param clientId company id
   * @returns getObject observable
   */
  public getObjectByDatagridName(objectType: string, id: number, clientId: string, isListing: boolean, shouldGetMFA : boolean = false): Observable<any> {
    let itemType = '';
    if (!isListing) {
      switch (objectType) {
        case ListingType.Accounts:
          itemType = ObjectType.Account;
          break;

        case 'Agreements':
          itemType = ObjectType.Agreement;
          break;

        case 'Contacts':
          itemType = ObjectType.Contact;
          break;

        case 'Configurations':
        case 'ConfigObjects':
        case 'Configs':
          itemType = ObjectType.ConfigObject;
          break;

        case 'Devices':
          itemType = ObjectType.Device;
          break;

        case 'Document Repositories':
          itemType = ObjectType.Document;
          break;

        case 'Knowledge Base Articles':
        case 'KBs':
          itemType = ObjectType.KB;
          break;

        case 'Form Instances':
          itemType = ObjectType.FormInstance;
          break;

        case 'Sites':
          itemType = ObjectType.Site;
          break;

        case 'Facilities':
          itemType = ObjectType.Facility;
          break;

        case 'Cabinets':
          itemType = ObjectType.Cabinet;
          break;

        case 'IP Networks':
          itemType = ObjectType.IPNetwork;
          break;

        default:
          break;
      }

      return this.getObject(itemType, id, Number(clientId), 'View',shouldGetMFA);
    }
    else {
      return of({ InteractionCount: '', Interactions: [], Tabs: [], ItemID: '', ItemType: '' })
    }
  }

  public getObject(itemType: string, id: number, clientId?: number, method?: string, shouldGetMFA? : boolean): Observable<any> {
    let endpoint = `${this.API_URL}/view/?rID=Object&ItemType=${itemType}`;

    if (id)
      endpoint += `&ItemID=${id}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
    if (method)
      endpoint += `&Method=${method}`;
    if (shouldGetMFA)
      endpoint += `&IMFA=1`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getRelationShips(ItemID: number, clientId, itemType: string): Observable<any> {
    let endpoint = `${this.API_URL}/view/?rID=Relationships&ItemType=${itemType}`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((data: any) => {
          try {
            data = data.replace(/[\u{0080}-\u{10FFFF}]/gu, "");
            data = data.replace(/[\u0000-\u001F\u007F-\u009F]/g, '');
            data = ParsingUtils.unescapeumlauts(data);
            const json = JSON.parse(data);
            return json;
          }
          catch (err) {
            return throwError(err);
          }
        })
      );
  }

  public getInteractions(ItemID: number, itemType: string, clientId?: number): Observable<any> {
    let endpoint = `${this.API_URL}/view/?rID=Interactions&ItemType=${itemType}`;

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

  public getCredentials(id, itemType: string, clientId?: number, shouldGetMFA ? : boolean): Observable<any> {
    let endpoint = `${this.API_URL}/credentials/?rID=LocalCredentials&ItemType=${itemType}`;

    if (id)
      endpoint += `&ItemID=${id}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
    if (shouldGetMFA)
      endpoint += "&IMFA=1";

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getDetailedNotes(ItemID: number, ClientID: number, method, ItemType: string): Observable<any> {
    let endpoint = `${this.API_URL}/view/?rID=ObjectNotes&ItemType=${ItemType}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (method)
      endpoint += `&Method=${method}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getService(ItemID, Method): Observable<any> {
    let endpoint = `${this.API_URL}/view/Devices/?rID=Services&ItemType=Device`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (Method)
      endpoint += `&Method=${Method}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getNetworkInterfaces(ItemID, ClientID, Method) {
    let endpoint = `${this.API_URL}/view/devices/?rID=NetworkInterfacesNew`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (Method)
      endpoint += `&Method=${Method}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getSkills(ItemID: number, method?): Observable<any> {
    let endpoint = `${this.API_URL}/view/Contacts/?rID=ContactSkills`;
    endpoint += '&ItemType=Contact';
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (method)
      endpoint += `&Method=Edit`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(error => {
          return throwError(error);
        })
      );
  }

  public getAssignedDevices(ItemID: number, ClientID: number, method?): Observable<any> {
    let endpoint = `${this.API_URL}/view/Contacts/?rID=ContactDevices`;
    endpoint += '&ItemType=Contact';
    if (method)
      endpoint += `&Method=${method}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(error => {
          return throwError(error);
        })
      );
  }

  public getContacts(siteId: number): Observable<Contact[]> {
    const endpoint = `${this.API_URL}/datagrids/?rID=ContactList&SiteID=${siteId}`;
    return this.http.get<Contact[]>(endpoint);
  }

  public getConfigs(siteId: number): Observable<Contact[]> {
    const endpoint = `${this.API_URL}/datagrids/?rID=ConfigList&SiteID=${siteId}`;
    return this.http.get<any[]>(endpoint);
  }

  searchSuggestions(term: string, type: string, classId = null) {
    let endpoint = `${this.API_URL}/search/?SearchKey=${term}&SearchType=${type}&GlobalSearch=1&DefaultSearchType=quick`;
    if (classId) {
      endpoint += `&ClassID=${classId}`;
    }
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err)
        })
      );
  }

  public getNotifications() {
    let endpoint = `${this.API_URL}/datagrids/?rID=NotificationList`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => throwError(err))
      )
  }

  public saveSheetDraft(objectType: string, submitType: string, objectId: string, fieldId: number, body: URLSearchParams) {
    var endpoint = `${this.API_URL}/sheet/?rID=SubmitSheetDraft&SubmitType=${submitType}&Draft=1`;

    if (submitType == "Template") {
      endpoint = endpoint + `&ItemType=${objectType}&ItemID=${objectId}&`;
      if (fieldId)
        endpoint = endpoint + `&FieldID=${fieldId}`
    }
    else
      endpoint = endpoint + `&SheetID=${objectId}`

    return this.http.post<any>(endpoint, body.toString(), {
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

  public discardSheetDraft(objectType: string, submitType: string, objectId: string, fieldId: number) {
    var endpoint = `/api/portal4/sheet/?rID=DiscardSheetDraft&SubmitType=${submitType}`;

    if (submitType == "Template") {
      endpoint = endpoint + `&itemType=${objectType}&itemID=${objectId}&`;
      if (fieldId)
        endpoint = endpoint + `&fieldID=${fieldId}`
    }
    else
      endpoint = endpoint + `&SheetID=${objectId}`

    return this.http.get<any>(endpoint);
  }

  public getSheet(SheetID) {
    var endpoint = `/api/portal4/sheet/?rID=GetSheet&SheetID=${SheetID}`;

    return this.http.get<any>(endpoint);
  }

  public getSheetRevisions(SheetID) {
    var endpoint = `/api/portal4/sheet/?rID=Revisions&SheetID=${SheetID}`;

    return this.http.get<any>(endpoint);
  }

  public getSheetRevisionByRevisionID(RevisionId) {
    var endpoint = `/api/portal4/sheet/?rID=Revision&RevisionID=${RevisionId}`;

    return this.http.get<any>(endpoint);
  }

  public getSheets(objectType: string, objectId: string) {
    var endpoint = `/api/portal4/sheet/?rID=Sheets&ItemType=${objectType}&ItemID=${objectId}`;

    return this.http.get<any>(endpoint);
  }

  public saveSheet(objectType: string, objectId: string, body: URLSearchParams) {
    const endpoint = `${this.API_URL}/sheet/?rID=SubmitSheet&ItemType=${objectType}&ItemID=${objectId}`;

    return this.http.post<any>(endpoint, body.toString(), {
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

  deleteSheet(SheetID) {
    let endpoint = `${this.API_URL}${'/sheet/?rID=DeleteSheet'}`;
    if (SheetID)
      endpoint += `${'&SheetID='}${SheetID}`;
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

  updateSheet(SheetId, Field, Value) {
    let endpoint = `${this.API_URL}${'/sheet/?rID=UpdateSheet'}`;
    if (SheetId) {
      endpoint += `${'&SheetId='}${SheetId}`;
    }

    const body: any = new URLSearchParams();
    body.set('Field', Field);
    body.set('Value', Value);

    return this.http.post<any>(endpoint, body.toString(), {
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

  public saveTemplateSheet(objectType: string, objectId: string, body: URLSearchParams) {
    const endpoint = `${this.API_URL}/submit/?rID=SubmitCustomFieldSheet&ItemType=${objectType}&ItemID=${objectId}`;

    return this.http.post<any>(endpoint, body.toString(), {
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

  getMainContacts() {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=MainContacts`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  getObjectRelationShipDiagram(itemID, itemType, clientID?, deepLevel?) {
    let endpoint = `${this.API_URL}/relationships/?rID=GetRelationDiagram`;

    endpoint += `&ClientID=${clientID || 0}&ItemID=${itemID}&ItemType=${itemType}&DeepLevel=${deepLevel}`;


    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getDiscardTemplateSheetDraftText(username: string, datetime: string): string {
    return `Draft Below! ${username} - ${datetime}`;
  }

  /**
   * Retrieves all the file repositories.
   * 
   * @returns an Observable that contains the result of the file repositories call
   */
  getFileRepositories(queryParams: string) {
    let endpoint = `${this.API_URL}/repositories/?rID=FileRepositories`;

    if (queryParams) {
      endpoint += queryParams;
    }

    return this.http.get<FileRepositories>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => throwError(err))
      );
  }

  public updateDNSInfoTemplate(ItemType: string, ItemID: string) {
    let endpoint = `${this.API_URL}${'/updates/?rID=UpdateDnsInfoTemplate'}`;

    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public updateCertificateInfoTemplate(ItemType: string, ItemID: string) {
    let endpoint = `${this.API_URL}${'/updates/?rID=UpdateCertificateInfoTemplate'}`;

    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getCabinetDevices(itemID, clientID) {
    let endpoint = `${this.API_URL}/view/?rID=ObjectDevices&ItemType=Cabinet`;
    if (itemID)
      endpoint += `${'&ItemID='}${itemID}`;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {

          return throwError(err);
        })
      );
  }


  restoreFileRevision(ID, ItemID, ItemType, ClientID) {
    let endpoint = `${this.API_URL}${'/updates/?rID=RestoreFileRevision'}`;

    if (ItemType)
      endpoint += `${'&Type='}${ItemType}`;
    if (ID)
      endpoint += `${'&ID='}${ID}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;

    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );

  }

  restoreNoteRevision(ID, ItemID, ItemType, Index) {
    let endpoint = `${this.API_URL}${'/updates/?rID=RestoreNoteRevision'}`;

    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (ID)
      endpoint += `${'&ID='}${ID}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    if (Index)
      endpoint += `${'&Index='}${Index}`;

    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );

  }
  /**
   * Saves the default items per page for the given datagrid type.
   * 
   * @param defaultItems is the default items per page
   * @param itemType is the item type to be modified
   */
  saveDefaultItemsPerPage(defaultItems: number, itemType: string) {
    let endpoint = `${this.API_URL}/config/?rID=SetDatagridItemsPerPage`;

    const body = {
      ItemType: itemType,
      Data: {
        ItemsPerPage: defaultItems,
      },
    }

    return this.http.post<any>(endpoint, JSON.stringify(body), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        }),
      );
  }

  updateRememberRecentCompanies(recentCompanies: any): Observable<any> {

    //if (recentCompanies.length > 10) {
    //  recentCompanies = recentCompanies.slice(-10);
    //}

    var data = {
      Data: {
        RecentCompanies: JSON.stringify(recentCompanies)
      }
    }
    const endpoint = `${this.API_URL}/updates/?rID=UpdateRememberRecentCompanies`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  getSecurity(ItemID: number, clientId, itemType) {
    let endpoint = `${this.API_URL}${'/security/?rID=SecurityTab'}`;
    endpoint += `${'&ItemType='}${itemType}`;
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

  addUser(ItemID: number, SectionName, UserID, itemType) {
    let endpoint = `${this.API_URL}${'/security/?rID=AddACL'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    endpoint += `${'&ItemType='}${itemType}`;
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

  addGroup(ItemID: number, SectionName, GroupID, itemType) {
    let endpoint = `${this.API_URL}${'/security/?rID=AddACL'}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    endpoint += `${'&ItemType='}${itemType}`;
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

  submitPasswordAccessReason(reason: any, ItemID: number, itemType): Observable<any> {

    const body = new URLSearchParams();

    body.set('Reason', reason);

    let endpoint = `${this.API_URL}/Submit/?rID=SubmitReason2`;

    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;

    endpoint += `${'&ItemType='}${itemType}`;
    endpoint += `${'&Device='}${itemType}`;

    if (itemType == "Device") {
      if (ItemID)
        endpoint += `${'&DeviceID='}${ItemID}`;
    }
    else if (itemType == "ConfigObject") {
      if (ItemID)
        endpoint += `${'&ConfigObjectID='}${ItemID}`;
    }
    else {
      if (ItemID)
        endpoint += `${'&AccountID='}${ItemID}`;
    }


    return this.http.post<any>(endpoint, body.toString(), {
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

  submitReasonObject(reason: any, passwordLocalID, clientID): Observable<any> {

    const body = new URLSearchParams();

    body.set('Reason', reason);

    let endpoint = `${this.API_URL}/Submit/?rID=SubmitReasonObject`;

    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;

    if (passwordLocalID)
      endpoint += `${'&PasswordLocalID='}${passwordLocalID}`;

    return this.http.post<any>(endpoint, body.toString(), {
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

  cloneObject(data, clientID): Observable<any> {
    let endpoint = `${this.API_URL}/updates/?rID=CopyObject&ClientID=${clientID}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  public saveDrawingDraft(objectType: string, submitType: string, objectId: string, fieldId: number, body: URLSearchParams) {
    var endpoint = `${this.API_URL}/drawing/?rID=SubmitDrawingDraft&SubmitType=${submitType}&Draft=1`;

    if (submitType == "Template") {
      endpoint = endpoint + `&ItemType=${objectType}&ItemID=${objectId}&`;
      if (fieldId)
        endpoint = endpoint + `&FieldID=${fieldId}`
    }
    else
      endpoint = endpoint + `&DrawingID=${objectId}`

    return this.http.post<any>(endpoint, body.toString(), {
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

  public discardDrawingDraft(objectType: string, submitType: string, objectId: string, fieldId: number) {
    var endpoint = `/api/portal4/drawing/?rID=DiscardDrawingDraft&SubmitType=${submitType}`;

    if (submitType == "Template") {
      endpoint = endpoint + `&itemType=${objectType}&itemID=${objectId}&`;
      if (fieldId)
        endpoint = endpoint + `&fieldID=${fieldId}`
    }
    else
      endpoint = endpoint + `&DrawingID=${objectId}`

    return this.http.get<any>(endpoint);
  }

  public getDrawing(DrawingID) {
    var endpoint = `/api/portal4/drawing/?rID=GetDrawing&DrawingID=${DrawingID}`;

    return this.http.get<any>(endpoint);
  }

  public getDrawingRevisions(DrawingID) {
    var endpoint = `/api/portal4/drawing/?rID=Revisions&DrawingID=${DrawingID}`;

    return this.http.get<any>(endpoint);
  }

  public getDrawingRevisionByRevisionID(RevisionId) {
    var endpoint = `/api/portal4/drawing/?rID=Revision&RevisionID=${RevisionId}`;

    return this.http.get<any>(endpoint);
  }

  public getDrawings(objectType: string, objectId: string) {
    var endpoint = `/api/portal4/drawing/?rID=Drawings&ItemType=${objectType}&ItemID=${objectId}`;

    return this.http.get<any>(endpoint);
  }

  public saveDrawing(objectType: string, objectId: string, body: URLSearchParams) {
    const endpoint = `${this.API_URL}/drawing/?rID=SubmitDrawing&ItemType=${objectType}&ItemID=${objectId}`;

    return this.http.post<any>(endpoint, body.toString(), {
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

  deleteDrawing(DrawingID) {
    let endpoint = `${this.API_URL}${'/drawing/?rID=DeleteDrawing'}`;
    if (DrawingID)
      endpoint += `${'&DrawingID='}${DrawingID}`;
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

  updateDrawing(DrawingID, Field, Value) {
    let endpoint = `${this.API_URL}${'/drawing/?rID=UpdateDrawing'}`;
    if (DrawingID) {
      endpoint += `${'&DrawingID='}${DrawingID}`;
    }

    if (Field == "DiagramName")
      Field = "DrawingName";

    const body: any = new URLSearchParams();
    body.set('Field', Field);
    body.set('Value', Value);

    return this.http.post<any>(endpoint, body.toString(), {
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

  public saveTemplateDrawing(objectType: string, objectId: string, body: URLSearchParams) {
    const endpoint = `${this.API_URL}/submit/?rID=SubmitCustomFieldDiagram&ItemType=${objectType}&ItemID=${objectId}`;

    return this.http.post<any>(endpoint, body.toString(), {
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

  public getTemplateRelationships(itemType, itemId): Observable<any> {
    let endpoint = `${this.API_URL}/view/?rID=TemplateObjectRelationships`;
    if (itemType)
      endpoint += `&ItemType=${itemType}`;
    if (itemId)
      endpoint += `&ItemID=${itemId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );

  }

  getReportOptions(): Observable<any> {
    let endpoint = `${this.API_URL}${'/view/?rID=UserObjectAccess'}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public removeExpirationAlerts(itemType, clientId) {
    let endpoint = `${this.API_URL}${'/updates/?rID=RemoveExpirationAlerts'}`;
    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }

    endpoint += `&ItemType=${itemType.substring(0, itemType.length - 1)}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }


  getDate(value) {
    if (value == "Invalid Date")
      return "";
    if (value) {
      return moment(value).format('YYYY-MM-DD HH:mm:ss.SS');
    }
    else
      return "";
  }

  clearNotifi() {
    let endpoint = this.CLEAR_NOTIF;
    return this.http.get(endpoint, { responseType: 'text' })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getDatagridEditableFields(type) {
    let endpoint = `${this.API_URL}${'/datagrids/?rID=DatagridEditableFields&ItemType=' + type}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  deleteUser(ID, MoveToUserID) {
    let endpoint = `${this.API_URL}/delete/?rID=Entity&type=User`;
    endpoint += `&ID=${ID}`;
    endpoint += `&MoveToUserID=${MoveToUserID}`;


    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getOTP(clientID: any, ItemType: string, ItemID: number, TwoFAType?: string, OTP?: string) {

    var endpoint = "";

    if (ItemType == "Account") {
      endpoint = `${this.API_URL}${'/credentials/?rID=GetAccountOTP'}`;
      endpoint = endpoint + "&ItemType=Account&ItemID=" + ItemID;
    }
    else if (ItemType == "ConfigObject") {
      endpoint = `${this.API_URL}${'/credentials/?rID=GetObjectOTP'}`;
      endpoint = endpoint + "&ItemType=ConfigObject&ItemID=" + ItemID;
    }
    else {
      endpoint = `${this.API_URL}${'/credentials/?rID=GetDeviceOTP'}`;
      endpoint = endpoint + "&ItemType=Device&ItemID=" + ItemID;
    }

    if (TwoFAType)
      endpoint += `${'&2FAType='}${TwoFAType}`;
    if (OTP)
      endpoint += `${'&2FACode='}${OTP}`;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;


    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  public getPortalObjects(itemType: string, clientId: string): Observable<any> {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=PortalObject`;

    if (itemType) {
      endpoint += `&ItemType=${itemType}`;
    }

    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }

    return this.http.get<any>(endpoint);
  }

  public getPortalCustomOption(itemType: string, make?: any, clientId=0): Observable<any> {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=PortalCustomOptions`;

    if (itemType) {
      endpoint += `&ItemType=${itemType}`;
    }
    if (make) {
      endpoint += `&Make=${make}`;
    }
    if (clientId) {
      endpoint += `&ClientID=${clientId}`;
    }
    return this.http.get<any>(endpoint);
  }

  SubmitDatagridEditableFields(DatagridEditableFields) {
    //missing forwardslash causes issue with proxy
    let endpoint = `${this.API_URL}${'/submit/?rID=SubmitDatagridEditableFields'}`;

    return this.http.post<any>(endpoint, DatagridEditableFields.toString(), {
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

  getFacilityBySiteList(siteID, clientID) {
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rID=SiteFacility'}`;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;
    if (siteID)
      endpoint += `${'&SiteID='}${siteID}`;


    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }


  getPrintableReportSetting(clientID, UserID): Observable<any> {
    var field = 'PrintableReportOptions' + UserID;
    let endpoint = `${this.API_URL}${'/updates/?rID=GetSetting'}`;
    endpoint += `&Field=${field}`;
    endpoint += `&clientID=${clientID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
  }

  public getSetting(field: any = ""): Observable<any> {
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rID=GetSetting'}`;
    endpoint = endpoint + "&field=" + field;
    return this.http.get<CustomTemplateObjects>(endpoint);
  }

  updateSetting(field: any = "", data) {
    //missing forwardslash causes issue with proxy
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rID=UpdateSetting'}`;
    endpoint = endpoint + "&field=" + field;

    return this.http.post<any>(endpoint, JSON.stringify(data), {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updatePrintableReportSetting(data, clientID, UserID) {
    var field = 'PrintableReportOptions' + UserID;
    let endpoint = `${this.API_URL}${'/updates/?rID=UpdateSetting'}`;
    endpoint += `&Field=${field}`;
    endpoint += `&clientID=${clientID}`;

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }


  getDevices(itemID, clientID, ItemType) {
    let endpoint = `${this.API_URL}/view/?rID=ObjectDevices`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;
    if (itemID)
      endpoint += `${'&ItemID='}${itemID}`;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteType(data): Observable<any> {
    return this.http.post<any>(this.DELETE_TYPE_URL, JSON.stringify(data), {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getExpireValueSmtpNotifications(): Observable<any> {
    return this.http.get<any>(this.GET_ALL_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  setSorting(data) {
    let endpoint = `${this.API_URL}/config/?rID=SetSorting`;
    return this.http.post<any>(endpoint, data)
      .pipe(
        catchError(err => throwError(err))
      )
  }

  getPasswordList(id: number, clientId?: number, params?: string, showAll?: boolean): Observable<any> {
    let endpoint = `${this.API_URL}${'/datagrids/?rID=PasswordList&version=2'}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    if (showAll)
      endpoint += '&Show=1&Device=PasswordList';
    if (params) {
      endpoint += params;
    }

    endpoint += '&Format=text';

    return this.http.get<any>(endpoint, { ...this.getRequestHeaders(), responseType: 'text' as 'json' })
      .pipe(
        map(response => {
          return JSON.parse(ParsingUtils.cleanUp(response))
        }),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getCabinetByFacilityList(FacilityID, clientID) {
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rID=FacilityCabinets'}`;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;
    if (FacilityID)
      endpoint += `${'&FacilityID='}${FacilityID}`;


    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getOSVersionList(OS) {
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rID=PortalCustomOptions&ItemType=DeviceOSVersionByOS'}`;
    if (OS)
      endpoint += `${'&OS='}${OS}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getDeviceSiteID(itemID) {
    let endpoint = `${this.API_URL}/view/?rID=GetDeviceSiteID&ItemID=` + itemID;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getTemplateFormPortalObject(Templateid, FieldID, Type) {
    let endpoint = this.GET_TEMPLATE_FORM_PORTALOBJECT;
    endpoint += `&Type=${Type}&TypeID=${Templateid}&FieldID=${FieldID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getTemplateFormPortalObjectPublic(Templateid, FieldID, Type) {
    let endpoint = this.GET_TEMPLATE_FORM_PORTALOBJECT_PUBLIC;
    endpoint += `&Type=${Type}&TypeID=${Templateid}&FieldID=${FieldID}`;
    return this.http.get<any>(endpoint);
  }

  getOSVersionListWithBlank(OS) {
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rID=PortalCustomOptions&ItemType=DeviceOSVersionByOS'}`;
    endpoint += `${'&OS='}${OS}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getObjectData(ItemID: number, clientId, method, type, ItemTypeID?) {
    let endpoint = `${this.API_URL}/view/?rID=Object`;
    endpoint += '&ItemType=' + type;
    if (method)
      endpoint += `&Method=${method}`;
    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    if (ItemTypeID)
      endpoint += `${'&ItemTypeID='}${ItemTypeID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  uploadQRCode(fileInfo, PasswordLocalID: number) {
    let endpoint = `${this._config.config.apiURL}${'/uploads/?rID=UploadAdditionalCredentialQRCode'}`;
    endpoint = endpoint + "&PasswordLocalID=" + PasswordLocalID;
    return this.http.post<any>(endpoint, fileInfo, {
      headers: new HttpHeaders({
      })
    })
  }

  getFontawesomeIcon(body: any) {
    let endpoint = `https://api.fontawesome.com`;
    return this.http.post<any>(endpoint, body, this.getRequestHeaders())
      .pipe(
        catchError(err => throwError(err))
      )
  }


  public companySearchPublic(Permalink): Observable<SearchResult[]> {
    let endpoint = `${this.API_URL}/public/?rID=Search&SearchKey=ACME&SearchType=Company&Permalink=${Permalink}`;

    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  DeleteQRCode(PasswordLocalId: number) {
    let endpoint = `${this._config.config.apiURL}${'/delete/?rID=DeleteAdditionalCredentialQRCode'}`;
    endpoint = endpoint + "&PasswordLocalID=" + PasswordLocalId;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  AddPinOnTopToNote(Type, NoteID, ItemID, PinOnTop) {
    let endpoint = `${this.API_URL}/updates/?rID=AddPinOnTopToNote`;
    if (Type)
      endpoint += `&ItemType=${Type}`;
    if (NoteID)
      endpoint += `&NoteID=${NoteID}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (PinOnTop == true)
      endpoint += `&PinOnTop=${1}`;
    else
      endpoint += `&PinOnTop=${0}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAdditionalCredentialOTP(PasswordLocalId: number) {
    var endpoint = `${this.API_URL}${'/credentials/?rID=GetAdditionalCredentialOTP'}`;
    endpoint = endpoint + "&PasswordLocalID=" + PasswordLocalId;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  updateObjectTypeListAllInLeftMenuByDefault(data) {
    let endpoint = `${this.API_URL}/admin/updates/groupstypes/?rID=UpdateObjectTypeListAllInLeftMenuByDefault`;
    return this.http.post<any>(endpoint, data)
      .pipe(
        catchError(err => throwError(err))
      )
  }

  public ignoreGlobalBlock(ItemType, ItemID: number, IgnoreGlobalBlock): Observable<any> {
    let endpoint = `${this.API_URL}/security/?rID=IgnoreGlobalBlock`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ItemType)
      endpoint += `&ItemType=${ItemType}`;

    endpoint += `&IgnoreGlobalBlock=${IgnoreGlobalBlock}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  public ignoreGlobalAllow(ItemType, ItemID: number, IgnoreGlobalAllow): Observable<any> {
    let endpoint = `${this.API_URL}/security/?rID=IgnoreGlobalAllow`;

    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ItemType)
      endpoint += `&ItemType=${ItemType}`;

    endpoint += `&IgnoreGlobalAllow=${IgnoreGlobalAllow}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  public isExpiringFrequency(expirationOn: string, expiringFrequency?: any, type?: any): boolean {
    const expirationDate = new Date(expirationOn);
    const currentDate = new Date();
    var setting = GlobalConstants.settings;
    if (expiringFrequency || expiringFrequency == 0) {
      return this.checkExpirationValue(currentDate, expirationDate, expiringFrequency);
    }
    else if (expiringFrequency == null) {
      if (setting && type == 'Account') {
        expiringFrequency = setting.ExpiringAccountFrequency;
      }
      else if (setting && type == 'Agreement') {
        expiringFrequency = setting.ExpiringAgreementFrequency;
      }
      else if (setting && type == 'Config') {
        expiringFrequency = setting.ExpiringConfigObjectFrequency;
      }
      else if (setting && type == 'Device') {
        expiringFrequency = setting.ExpiringDeviceFrequency;
      }
      else if (setting && type == 'Document') {
        expiringFrequency = setting.ExpiringDocumentFrequency;
      }
      else if (setting && type == 'Kb') {
        expiringFrequency = setting.ExpiringKBFrequency;
      }

      return this.checkExpirationValue(currentDate, expirationDate, expiringFrequency);
    }
    else {
      if (expirationDate < currentDate) {
        return true;
      }
      return false;
    }
  }


  checkExpirationValue(currentDate, expirationDate, expiringFrequency) {
    if (expiringFrequency == 0)
      return true;
    else {
      currentDate.setDate(currentDate.getDate() + Number(expiringFrequency));
      if (expirationDate < currentDate) {
        return true;
      }
      return false;
    }
  }

  getAdditionalCredentialTwoFARecoveryCodes(PasswordLocalId: number) {
    var endpoint = `${this.API_URL}${'/credentials/?rID=GetAdditionalCredentialTwoFARecoveryCodes'}`;
    endpoint = endpoint + "&PasswordLocalID=" + PasswordLocalId;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deletetAdditionalCredentialTwoFARecoveryCodes(PasswordLocalId: number) {
    var endpoint = `${this.API_URL}${'/delete/?rID=DeleteAdditionalCredentialTwoFARecoveryCodes'}`;
    endpoint = endpoint + "&PasswordLocalID=" + PasswordLocalId;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getTwoFARecoveryCodes(ItemID: any, ItemType: any): Observable<any> {
    let endpoint = `${this.API_URL}/credentials/?rID=GetObjectTwoFARecoveryCodes`;
    endpoint = endpoint + "&ItemType=" + ItemType + "&ItemID=" + ItemID;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getObjectPublicPassword(ItemType: string, ItemID: number, ClientID: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetObjectPublicPassword'}`;
    if (ItemType)
      endpoint += `${'&ItemType='}${ItemType}`;

    if (ItemID)
      endpoint += `${'&ItemID='}${ItemID}`;

    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testOnPrem(url: string) {
    let endpoint = `${this._config.config.p5apiURL}${'/api/tools/testonprem'}`;
    if (url) {
      endpoint += `?url=${url}`;
    }
     return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getAssignedConfiguration(ItemID: number, ClientID: number, method?): Observable<any> {
    let endpoint = `${this.API_URL}/view/Contacts/?rID=DeviceConfigurations`;
    endpoint += '&ItemType=Device';
    if (method)
      endpoint += `&Method=${method}`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(error => {
          return throwError(error);
        })
      );
  }

  hidePortalSavePrintOptionColumn() {
    const current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (current_user && current_user.GeneralDisabledFeatures && current_user.GeneralDisabledFeatures.includes('DisableSavePrintOptions')) {
      return false;
    }

    return true;
  }

  hideUserActivity() {
    const current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (current_user && current_user.GeneralDisabledFeatures && current_user.GeneralDisabledFeatures.includes('HideUserActivity')) {
      return true;
    }

    return false;
  }


  public searchAllObjects(searchKey, clientId?, searchType?: string, fullkeyword: string = ""): Observable<any> {
    let endpoint = `${this.API_URL}/search/?`;
    if (searchKey)
      if (fullkeyword)
        endpoint += `SearchKey=${searchKey.trim()}`;
      else
        endpoint += `SearchKey=${searchKey}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    if (fullkeyword)
      endpoint += `&fullkeyword=${fullkeyword}`;

    endpoint += `&SearchType=${searchType ? searchType : 'All'}`;

    return this.http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  hideChangesFromCompanyUsers() {
    const current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (current_user.GeneralDisabledFeatures && current_user.GeneralDisabledFeatures.includes('HideChangesFromCompanyUsers')) {
      return true;
    }

    return false;
  }

  hideScoreboard() {
    const current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (current_user && current_user.GeneralDisabledFeatures && current_user.GeneralDisabledFeatures.includes('HideScoreboard')) {
      return true;
    }

    return false;
  }

  getAISearchResult(searchText) {
      return this.http.get<any>(`${this.GET_AI_SEARCH_SUPPORT_URL}${searchText}`);
  }

  /**
   * Generic function to handle navigation with optional warning dialog.
   * @param link - The route to navigate to.
   * @param queryParams - Optional query parameters for the route.
   * @param count - A number to evaluate (e.g., to show a warning if > threshold).
   * @param threshold - Optional threshold value for showing the warning (default: 10).
   */
  navigateWithConfirmation(
    link: string,
    queryParams: Record<string, any> | null,
    count: number,
    threshold: number = this.GET_RECORD_WARNING_LIMIT
  ): void {
    console.log(`The values are ${link} & queryParams are ${JSON.stringify(queryParams, null, 2)} & count is ${count} & threshold is ${threshold}`)
    if (count > threshold) {
      Swal.fire({
        title: this._translate.instant('langLoadingLargeDatagrid'),
        html: `
          <div class="swal2-html-container">
            <p> ${this._translate.instant('langRequestMayTimeOutPleaseBePatientWarning')} <strong>${count}</strong> ${this._translate.instant('langRecords')}.
            </p>
            <div class="swal2-links">
              <a href="https://kb.itportal.com/?U=0nshniXi" target="_blank" class="swal2-link"><strong>${this._translate.instant('langCLISearchKB')}</strong></a>&nbsp;&#124;&nbsp;<a href="https://kb.itportal.com/?U=f4DBkeP9" target="_blank" class="swal2-link"><strong>${this._translate.instant('langGeneralSearchKB')}</strong></a>
            </div>
          </div>
        `,
        icon: 'info',
        showCancelButton: true,
        confirmButtonText: this._translate.instant('langYesProceed'),
        cancelButtonText: this._translate.instant('langNoCancel'),
        width: '600px',
        padding: '2rem',
      }).then((result) => {
        if (result.isConfirmed) {
          // Proceed with navigation
          this.router.navigate([link], { queryParams });
        }
      });
    } else {
      // Directly navigate if count <= threshold
      this.router.navigate([link], { queryParams });
    }
  }

  getCabinetListBySite(siteID, clientID) {
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rID=SiteCabinets'}`;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;
    if (siteID)
      endpoint += `${'&SiteID='}${siteID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getFacilityListtBySite(siteID, clientID) {
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rID=SiteFacility'}`;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;
    if (siteID)
      endpoint += `${'&SiteID='}${siteID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
    }

  getExpirationData() {
    const currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    const key = GlobalConstants.clientId
      ? `Client_${GlobalConstants.clientId}_${KEYS.PREVIOUS_MENU}_${currentUser.UserID}`
      : `${KEYS.GLOBAL_PREVIOUS_MENU}_${currentUser.UserID}`;

    let menu = this.storageManager.localStorageGetItem(key);
    return menu && menu?.find(res => res?.SQLData?.Expirations)?.SQLData?.Expirations || [];
  }

  getNavigationMenu(days) {
    let endpoint = `${this.API_URL}${'/menu/?rID=NavigationMenu'}`;
    if (GlobalConstants.clientId)
      endpoint += `${'&ClientID='}${GlobalConstants.clientId}`;
    if (days)
      endpoint += `${'&ExpireDays='}${days}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
    .pipe(
      catchError(err => {
        if (err.status == 401) this.router.navigateByUrl('/login');
        return throwError(err);
      })
    );
  }
  
  getLookupData(searchKey: string, clientId: string, searchType: string = 'All', GlobalSearch) {
    const params = new URLSearchParams({
      SearchKey: searchKey || '',
      ClientID: clientId || '',
      SearchType: searchType ?? 'All',
      GlobalSearch: GlobalSearch,
      DefaultSearchType: 'quick',
      DDOut: 'JStr'
    });

    if (searchType === 'ipnetwork') {
      params.append('SeachLimit', '0')
    }
  
    const endpoint = `${this.API_URL}/search/?${params.toString()}`;
  
    return this.http.post<any>(endpoint, this.getRequestHeaders()).pipe(
      catchError(err => {
        console.error('Lookup Data Fetch Error:', err);
        return throwError(() => new Error(`Failed to fetch lookup data: ${err.message}`));
      })
    );
  }
  
}

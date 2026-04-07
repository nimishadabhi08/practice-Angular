import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { from, Observable, of, throwError, forkJoin } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { AppConfig } from '../../app.config';
import { DevicePrintModel } from './models/device-print.model';
import { Device } from '../../shared/models/device.model';
import { Tab } from '../../shared/models/tab.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { SharedService } from '../../shared/shared.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';

@Injectable()
export class DevicesService {
  config: any;

  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
    public router: Router,
    private storageManager: LocalStoreManager,
    private sharedService: SharedService,) {
    this.config = _config.getConfig();
  }
  private readonly baseURL = this._config.config.rootURL;
  private readonly API_URL = this._config.config.apiURL;
  private readonly GET_RMM_DATA_URL = `${this._config.config.apiURL}/view/devices/?rID=GetRmmData&ItemID=`;
  private readonly GET_DETAIL_DEVICE = this._config.config.p5apiURL + '/api/liongard/devicedetails?DeviceID=';
  private readonly UPDATE_CONFIG_URL = `${this.API_URL}/Updates/Devices/?rid=UpdateConfigurationDevice`;

  getDevicesList(id: number, domain, devicesClientId?: number, queryprms?: any, isService: boolean = false): Observable<any> {
    let endpoint = `${this.API_URL}${'/datagrids/?rID=DeviceList&version=2'}`;
    if (id)
      endpoint += (isService ? `${'&ServiceNameId='}${id}` : `${'&TypeID='}${id}`);
    if (domain)
      endpoint += `${'&Domain='}${domain}`;
    if (queryprms)
      endpoint += queryprms;
    if (devicesClientId)
      endpoint += `${'&ClientID='}${devicesClientId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          // if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  /**
   * Gets the site dropdown list for the given client id.
   * 
   * @param ClientID is the client id to be used for obtaining the sites dropdown
   * @returns an Observable of this HTTP call (GET).
   */
  getSitesList(ClientID: string): Observable<any> {
    return this.http.get(`${this.API_URL}/updates/dropdowns/?rID=SiteList&ClientID=${ClientID}`)
      .pipe(
        catchError(err => {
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
    endpoint += `${'&ItemType=Device'}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          // if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getDevice(ItemID: number, clientId, method) {
    let endpoint = `${this.API_URL}/view/?rID=Object&ItemType=Device&ItemTypeID=2`;
    if (method)
      endpoint += `&Method=${method}`;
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

  deleteConfiguration(ItemID) {
    let endpoint = `${this.API_URL}/delete/?rID=Object&ItemType=Configuration`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSecurity(ItemID: number, clientId) {
    let endpoint = `${this.API_URL}${'/security/?rID=SecurityTab'}`;
    endpoint += `${'&ItemType=Device'}`;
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
    endpoint += `${'&ItemType=Device'}`;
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
    endpoint += `${'&ItemType=Device'}`;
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

  addConfiguration(ItemID: number, ClientID: number, Config) {
    let endpoint = `${this.API_URL}/updates/configurations/?rID=CreateDeviceConfiguration`;
    if (ItemID)
      endpoint += `&DeviceID=${ItemID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    return this.http.post(endpoint, JSON.stringify(Config), this.getRequestHeaders());
  }

  //updateConfig(ItemID: number, ClientID: number, ConfigID: number, queryprms) {
  //  let endpoint = `${this.API_URL}/updates/configurations/?rID=UpdateDeviceConfiguration`;
  //  if (ItemID)
  //    endpoint += `&DeviceID=${ItemID}`;
  //  if (ClientID)
  //    endpoint += `&ClientID=${ClientID}`;
  //  if (ConfigID)
  //    endpoint += `&ConfigurationID=${ConfigID}`;
  //  if (queryprms)
  //    endpoint += `${queryprms}`;
  //  return this.http.get<any>(endpoint, this.getRequestHeaders())
  //    .pipe(
  //      catchError(err => {
  //        return throwError(err);
  //      })
  //    );
  //}

  getLogs(id, clientId?: number) {
    let endpoint = `${this.API_URL}${'/view/?rID=Logs'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    endpoint += `${'&ItemType=Device'}`;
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

  getWMI(ItemID, ClientID) {
    let endpoint = `${this.API_URL}/view/Devices/?rID=DeviceWMIObjects&ItemType=Device`;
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

  objectDetails(url) {
    const endpoint = `/api${url}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getSwitchPorts(ItemID, ClientID, Method) {
    let endpoint = `${this.API_URL}/view/devices/?rID=SwitchPorts`;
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

  addDeviceConfig(url, fileInfo) {
    let endpoint = `${this.API_URL}/uploads/?rID=UploadDeviceConfigurationForm`;
    endpoint += url;
    return this.http.post<any>(endpoint, fileInfo, {
      headers: new HttpHeaders({
        // 'Content-Type': 'multipart/form-data; boundary=----WebKitFormBoundaryFFdGrId2MfmMUtrt',//'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addNotes(revisionId, DeviceID, ClientID, notes) {
    let endpoint = `${this.API_URL}/updates/?rID=SaveDeviceConfigurationFileNote`;
    if (revisionId)
      endpoint += `&RevisionID=${revisionId}`;
    if (DeviceID)
      endpoint += `&DeviceID=${DeviceID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    return this.http.post(endpoint, JSON.stringify(notes), this.getRequestHeaders());
  }

  deleteDeviceConfiguration(RevisionID, ClientID, Deleted) {
    let endpoint = `${this.API_URL}/updates/?rID=DeleteDeviceConfigurationFile`;
    if (RevisionID)
      endpoint += `&RevisionID=${RevisionID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (Deleted)
      endpoint += `&Deleted=${Deleted}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getVCenterVMs(ItemID, ClientID) {
    let endpoint = `${this.API_URL}/view/Devices/?rID=VCenterVMs&ItemType=Device`;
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

  getVM(vmId, ClientID) {
    let endpoint = `${this.API_URL}/view/Devices/?rID=GetVM`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (vmId)
      endpoint += `&VMID=${vmId}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getVMInfo(ItemID, ClientID) {
    let endpoint = `${this.API_URL}/view/Devices/?rID=VMInfo&ItemType=Device`;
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

  getVMWareVMs(vCenter, vCenterHost, ClientID) {
    let endpoint = `${this.API_URL}/view/Devices/?rID=VMWareVMs&Type=VCHost`;
    if (vCenter)
      endpoint += `&VC=${vCenter}`;
    if (vCenterHost)
      endpoint += `&Host=${vCenterHost}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getVMHost(ItemID, ClientID) {
    let endpoint = `${this.API_URL}/view/Devices/?rID=HostVMs&ItemType=Device`;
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

  getComparision(ItemID, ClientID, data) {
    let endpoint = `${this.API_URL}/updates/devices/?rID=CompareConfigs`;
    if (ItemID)
      endpoint += `&DeviceID=${ItemID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addPort(ClientID, DeviceID, queryprms) {
    let endpoint = `${this.API_URL}/updates/devices/?rID=AddSwitchPort&Method=Edit`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (DeviceID)
      endpoint += `&DeviceID=${DeviceID}`;
    if (queryprms)
      endpoint += `${queryprms}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deletePortRange(ItemID) {
    let endpoint = `${this.API_URL}/updates/devices/?rID=DeleteSwitchPort&ItemType=SwitchPort`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addNetworkInterface(ItemID, ClientID, queryprms) {
    let endpoint = `${this.API_URL}/updates/devices/?rID=AddNetworkInterface`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (ItemID)
      endpoint += `&DeviceID=${ItemID}`;
    if (queryprms)
      endpoint += `${queryprms}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteNetworkInterface(ItemID) {
    let endpoint = `${this.API_URL}/updates/devices/?rID=DeleteNetworkInterface&ItemType=NetworkInterface`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  editNotes(NoteID, data) {
    let endpoint = `${this.API_URL}/submit/?rID=SubmitDeviceNotesEdit`;
    if (NoteID)
      endpoint += `&NoteID=${NoteID}`;
    return this.http.post<any>(endpoint, data, {
      headers: new HttpHeaders({
        // 'Content-Type': 'multipart/form-data; boundary=----WebKitFormBoundaryFFdGrId2MfmMUtrt',//'application/x-www-form-urlencoded',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  assignPort(ClientID, vMapID, IPID) {
    const endpoint = `${this.API_URL}/updates/devices/?rID=AssignSwitchPortDevice`;
    const params = {
      ClientID: ClientID.toString(),
      vMapID: vMapID.toString(),
      IPID: IPID
    };

    return this.http.get<any>(endpoint, { params: params })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  changeSwitchPortDescription(ClientID, vMapID, description: string) {
    const endpoint = `${this.API_URL}/updates/devices/?rID=UpdateSwitchPortAssignmentDescription`;
    const params = {
      vMapID: vMapID.toString(),
      VMapDS: description,
      ClientID: ClientID.toString()
    };

    return this.http.get<any>(endpoint, { params: params })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getGW(ClientID, itemId: string) {
    let endpoint = `${this.API_URL}/view/devices/?rID=ListIPs&Method=Edit&DDOut=JStr`;

    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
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

  updateNetworInterface(DeviceID, ClientID, DeviceTypeID, queryprms) {
    let endpoint = `${this.API_URL}/updates/devices/?rID=UpdateNIC`;
    if (DeviceID)
      endpoint += `&DeviceID=${DeviceID}`;
    if (DeviceTypeID)
      endpoint += `&DeviceTypeID=${DeviceTypeID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (queryprms)
      endpoint += `${queryprms}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateSwitchPort(DeviceID, ClientID, DeviceTypeID, queryprms) {
    let endpoint = `${this.API_URL}/updates/devices/?rID=SwitchPortMultipleDevices`;
    if (DeviceID)
      endpoint += `&DeviceID=${DeviceID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    if (DeviceTypeID)
      endpoint += `&DeviceTypeID=${DeviceTypeID}`;
    if (queryprms)
      endpoint += `${queryprms}`;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(saveId, clientId, deviceData) {
    let endpoint = `${this.API_URL}/submit/?rID=SubmitDevice`;
    if (saveId)
      endpoint += `${'&Save='}${saveId}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    return this.http.post<any>(endpoint, deviceData.toString(), {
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

  clearUsernamepassword(userInfo) {
    const endpoint = `${this.API_URL}${'/credentials/?rID=DelUnP'}`;
    return this.http.post<any>(endpoint, userInfo, this.getRequestHeaders())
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
      // 'Access-Control-Allow-Origin': '*'
    });
    return { headers: headers };
  }

  getFacilityList(siteID, clientID) {
    let endpoint = `${this.API_URL}${'/updates/dropdowns/?rID=SiteFacility'}`;
    if(clientID)
      endpoint += `${'&ClientID='}${clientID}`; 
    if(siteID)
      endpoint += `${'&SiteID='}${siteID}`;

      return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  checkDuplicateNICIP(ipID, ip, deviceID,clientID,siteID) {
    let endpoint = `${this.API_URL}/updates/devices/?rID=CheckDuplicateNICIP`;
    if (deviceID)
      endpoint += `&DeviceID=${deviceID}`;
    if (clientID)
      endpoint += `&ClientID=${clientID}`;
    if (ipID)
      endpoint += `&IPID=${ipID}`;
    if (ip)
      endpoint += `&IP=${ip}`;
    if (siteID)
      endpoint += `&SiteID=${siteID}`;
    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  displayAllIPs() {
    let endpoint = `${this.API_URL}/view/devices/?rID=AllIPNetworks`;

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      )
  }

  getModels(make) {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=PortalCustomOptions&ItemType=DeviceModel`;

    if (make) {
      endpoint += `&Make=${make}`
    }

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      )
  }

  public getRMMData(itemId: number): Observable<any> {
    const endpoint = this.GET_RMM_DATA_URL + itemId;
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

  printPdf(printableObjects: DevicePrintModel[], shouldGetPasswords = false) {
    return from(printableObjects).pipe(
      concatMap(item => this.getDevice(item.DeviceID, item.ClientID, 'View')
        .pipe(
          delay(1000),
          // Obtain username and password if requested
          concatMap((device: Device) => this.shouldGetPassword(device, shouldGetPasswords)
            ? forkJoin([
                this.sharedService.getUsername(device.credentialID, device.credentialType).pipe(catchError(() => of(device))),
                this.sharedService.getPassword(device.credentialID, device.credentialType).pipe(catchError(() => of(device))),
              ]).pipe(
                map(([username, password]) => {
                  if (username && username.UserName) {
                    device.UserName = username.UserName;
                  }
                  if (password && password.Password) {
                    device.UserPassword = password.Password;
                  }
                  return device;
                }),
                catchError(() => of(device)),
              )
            : of(device)
          )
        )
      ),
      concatMap((device: Device) =>
        device && device.Error
          ? of(null)
          : forkJoin({
            object: of(device),
            folders: device.Tabs.find((t: Tab) => t.TabName === 'Folders')
              ? this.getFolders(device.DeviceID, device.ClientID).pipe(
                  map(f => f.Folders.filter(item => !item.Deleted)),
                  catchError(error => of(null))
                )
              : of(null),
            relationships: device.Tabs.find((t: Tab) => t.TabName === 'Relationships')
              ? this.sharedService.getRelationShips(device.DeviceID, device.ClientID, 'Device').pipe(
                  catchError(error => of(null))
                )
              : of(null),
            interactions: device.Tabs.find((t: Tab) => t.TabName === 'Interaction')
              ? this.sharedService.getInteractions(device.DeviceID, 'Device', device.ClientID).pipe(
                  catchError(error => of(null))
                )
              : of(null),
            credentials: device.Tabs.find((t: Tab) => t.TabName === 'Credentials')
              ? this.sharedService.getCredentials(device.DeviceID, 'Device', device.ClientID).pipe(
                concatMap((c: any) => {
                  if (!this.shouldGetPassword(device, shouldGetPasswords)) {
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
            customTemplates: from(device.Tabs.filter(t => t.TabType === 'Templates')).pipe(
              concatMap((tab: Tab) => this.getCustomTemplates(tab.TabID, device.DeviceID, 'Device').pipe(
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
            contactConfigurations: of(device.Configurations),
            notes: device.Tabs.find((t: Tab) => t.TabName === 'Detailed Notes')
              ? this.sharedService.getDetailedNotes(device.DeviceID, device.ClientID, 'View',"Device").pipe(
                catchError(error => of(null))
              )
              : of(null),
            services: device.Tabs.find((t: Tab) => t.TabName === 'Services')
            ? this.sharedService.getService(device.DeviceID, 'View').pipe(
                map(s => s.Services),
                catchError(error => of(null))
              )
            : of(null),
            networkInterfaces: this.sharedService.getNetworkInterfaces(device.DeviceID, device.ClientID, 'View').pipe(
                map(n => n.NetworkInterfaces),
                catchError(error => of(null))
              )
          })),
      toArray()
    );
  }

  getDeviceManagementURLs(DeviceID: string,ClientID:string): Observable<any> {
    return this.http.get(`${this.API_URL}/view/?rID=DeviceManagementURLs&ItemType=Device&ItemID=${DeviceID}&ClientID=${ClientID}`)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public deleteManagementURL(id: string): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/delete/?rID=Entity&Type=DeviceManagementURL&ID=${id}`);
  }

  public submitDeviceManagementURL(data: any, ClientID: any): Observable<any> {

    return this.http.post<any>(`${this.API_URL}/submit/?rID=SubmitDeviceManagementURL&ClientID=${ClientID}`, data.toString(), {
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

  uploadQRCode(fileInfo, ClientID: number, DeviceID: number) {
    let endpoint = `${this.API_URL}${'/uploads/?rID=UploadDeviceQRCode'}`;
    endpoint = endpoint + "&ClientID=" + ClientID + "&DeviceID=" + DeviceID;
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

  getOTP(clientID:any,DeviceID: number) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetDeviceOTP'}`;
    endpoint = endpoint + "&ItemType=Device&ItemID=" + DeviceID;
    if (clientID)
      endpoint += `${'&ClientID='}${clientID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  DeleteDeviceQRCode(DeviceID: number) {
    let endpoint = `${this.API_URL}${'/delete/?rID=DeleteDeviceQRCode'}`;
    endpoint = endpoint + "&DeviceID=" + DeviceID;
    endpoint = endpoint + "&ItemType=Device";
    endpoint = endpoint + "&ItemID=" + DeviceID;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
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

  getSubnetID(ClientID, IP) {
    let endpoint = `${this.API_URL}${'/updates/?rID=GetIPNetwork'}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
    if (IP)
      endpoint += `${'&IP='}${IP}`;


    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  getTwoFARecoveryCodes(DeviceID: any): Observable<any> {
    let endpoint = `${this.API_URL}/credentials/?rID=GetObjectTwoFARecoveryCodes`;
    endpoint = endpoint + "&ItemType=Device&ItemID=" + DeviceID;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteTwoFARecoveryCodes(DeviceID: any) {
    let endpoint = `${this.API_URL}/delete/?rID=DeleteTwoFARecoveryCodes`;
    endpoint = endpoint + "&DeviceID=" + DeviceID;
    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getLionGardMetrics(deviceID: any): Observable<any> {
    return this.http.post<any>(this.GET_DETAIL_DEVICE + '' + deviceID, '', this.getRequestHeaders());
  }



  public updateConfig(configId: number, deviceID: number, clientId: number, isForceUpdate: boolean): Observable<any> {
    let endpoint = this.UPDATE_CONFIG_URL;

    if (deviceID)
      endpoint += `&DeviceID=${deviceID}`;
    if (configId)
      endpoint += `&ConfigObjectID=${configId}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;
    if (isForceUpdate==true) 
      endpoint += `&ForceUpdate=1`;

    return this.http.get<any>(endpoint);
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

}


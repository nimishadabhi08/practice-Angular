import { Injectable } from '@angular/core';
import { AppConfig } from '../../app.config';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { Observable, of, throwError, forkJoin } from 'rxjs';
import { catchError, concatMap, delay, map, takeUntil, toArray } from 'rxjs/operators';
import HttpStatusCode from '../../services/http-status-code.enum';
import { Contact } from '../../shared/models/contact.model';
import { from } from 'rxjs';
import { Site } from '../../shared/models/site.model';
import { SharedService } from '../../shared/shared.service';
import { Tab } from '../../shared/models/tab.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { SiteReportModel } from './models/site-report.model';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { ParsingUtils } from '../../portal/utils/parsing.utils';

@Injectable({
  providedIn: 'root'
})

export class SitesService {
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
  private readonly API_URL = this._config.config.apiURL;

  getSite(SideId: number, ClientID, method?: string): Observable<any> {
    let endpoint = `${this.API_URL}/view/?rID=Object&ItemType=Site`;
    if (SideId)
      endpoint += `${'&ItemID='}${SideId}`;
    if (ClientID)
      endpoint += `${'&ClientID='}${ClientID}`;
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

  getRevisions(ClientID: number, ItemID: number) {
    let endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=Site`;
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

  getFolders(id) {
    let endpoint = `${this.API_URL}${'/view/?rID=Folders'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    endpoint += `${'&ItemType=site'}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getAssignedDevices(itemID, clientID) {
    let endpoint = `${this.API_URL}/view/?rID=ObjectDevices&ItemType=site`;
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

  updateDevice(DeviceID, ContactID) {
    let endpoint = `${this.API_URL}/Updates/Devices/?rid=UpdateDeviceContact`;
    if (ContactID)
      endpoint += `&ContactID=${ContactID}`;
    if (DeviceID)
      endpoint += `&DeviceID=${DeviceID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
    .pipe(
      catchError(err => {
        return throwError(err);
      })
    );
  }

  save(saveId, clientId, siteData) {
    let endpoint = `${this.API_URL}${'/submit/?rID=SubmitEditSite'}`;
    if (saveId)
      endpoint += `${'&Save='}${saveId}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    return this.http.post<any>(endpoint, siteData.toString(), {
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

  deleteSite(ItemID: number, ClientID: number, NewSiteID? : number) {
    let endpoint = `${this.API_URL}/delete/?rID=Object`;
    if (ItemID) {
      endpoint += `&ItemID=${ItemID}`;
    }
    endpoint += "&ItemType=Site";

    if (ClientID) {
      endpoint += `&ClientID=${ClientID}`;
    }

    if (NewSiteID) {
      endpoint += `&NewSiteID=${NewSiteID}`;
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

  // SET HEADERS
  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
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

  public printReport(printableObjects: SiteReportModel[], shouldGetPasswords = false) {
    return from(printableObjects).pipe(
      concatMap(datagridItem => this.getSite(datagridItem.ID, datagridItem.ClientID, 'View')
        .pipe(delay(1000))
      ),
      concatMap((site: Site) =>
        forkJoin({
          object: of(site),
          folders: site.Tabs.find((t: Tab) => t.TabName === 'Folders')
            ? this.sharedService.getFolders(site.SiteID, site.ClientID, 'Site').pipe(
                map(f => f.Folders.filter(item => !item.Deleted)),
                catchError(error => of(null))
              )
            : of(null),
          relationships: site.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.sharedService.getRelationShips(site.SiteID, site.ClientID, 'Site').pipe(
              catchError(error => of(null))
            )
            : of(null),
          interactions: site.Tabs.find((t: Tab) => t.TabName === 'Interaction')
            ? this.sharedService.getInteractions(site.SiteID, 'Site', site.ClientID).pipe(
              catchError(error => of(null))
            )
            : of(null),
            credentials: site.Tabs.find((t: Tab) => t.TabName === 'Credentials')
            ? this.sharedService.getCredentials(site.SiteID, 'Site', site.ClientID).pipe(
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
          customTemplates: from(site.Tabs.filter(t => t.TabType === 'Templates')).pipe(
            concatMap((tab: Tab) => this.sharedService.getCustomTemplates(tab.TabID, site.SiteID, 'Site').pipe(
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
          contactDevices: site.Tabs.find((t: Tab) => t.TabName === 'Devices')
            ? this.getAssignedDevices(site.SiteID, site.ClientID).pipe(
              catchError(error => of(null))
            )
            : of(null),
          contactConfigurations: of(null),
          notes: of(null),
          services: of(null),
          networkInterfaces: of(null),
          relatedForms: of(null),
          relatedFacilities: site.Tabs.find((t: Tab) => t.TabName === 'Facilities')
            ? this.sharedService.getRelatedObjects('FacilityList', site.ClientID, null, site.SiteID).pipe(
              catchError(error => of(null))
            )
            : of(null),
          relatedCabinets: site.Tabs.find((t: Tab) => t.TabName === 'Cabinets')
            ? this.sharedService.getRelatedObjects('CabinetList', site.ClientID, null, site.SiteID).pipe(
              catchError(error => of(null))
            )
            : of(null),
          relatedIPNetworks: site.Tabs.find((t: Tab) => t.TabName === 'IP Networks')
            ? this.sharedService.getRelatedObjects('IPNetworkList', site.ClientID, null, site.SiteID).pipe(
              catchError(error => of(null))
            )
            : of(null),
          relatedAccounts: site.Tabs.find((t: Tab) => t.TabName === 'Accounts')
            ? this.sharedService.getRelatedObjects('AccountList', null, null, site.SiteID).pipe(
              catchError(error => of(null))
            )
            : of(null),
          relatedContacts: site.Tabs.find((t: Tab) => t.TabName === 'Contacts')
            ? this.sharedService.getContacts(site.SiteID).pipe(
              catchError(error => of(null))
            )
            : of(null),
          relatedAgreements: site.Tabs.find((t: Tab) => t.TabName === 'Agreement')
            ? this.sharedService.getRelatedObjects('AgreementList', null, null, site.SiteID).pipe(
              catchError(error => of(null))
            )
            : of(null)
        })),
      toArray()
    );
  }

  getLogs(id, clientId?: number) {
    let endpoint = `${this.API_URL}/view/?rID=Logs`;
    if (id)
      endpoint += `&ItemID=${id}`;
    endpoint += `&ItemType=Site`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
}

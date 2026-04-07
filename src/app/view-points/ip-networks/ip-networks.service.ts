import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { from, Observable, of, throwError, forkJoin } from 'rxjs';
import HttpStatusCode from '../../services/http-status-code.enum';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from '../../app.config';
import { Router } from '@angular/router';
import { IpNetworkPrintModel } from './models/ip-network-print.model';
import { IPNetwork } from '../../shared/models/ip-network.model';
import { Tab } from '../../shared/models/tab.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { SharedService } from '../../shared/shared.service';
import { ParsingUtils } from '../../portal/utils/parsing.utils';

@Injectable()
export class IpNetworksService {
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

  getUnMappedIpnetworkList(clientId?: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/datagrids/?rID=IPNetworkList&version=2&Unmapped=1'}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getIpnetwork(id: number, ClientID, method?: string): Observable<any> {
    let endpoint = `${this.API_URL}/view/?rID=Object&ItemType=IPNetwork`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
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
    let endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=IPNetwork`;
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

  getDevices(itemID, clientID) {
    let endpoint = `${this.API_URL}/view/?rID=ObjectDevices&ItemType=IPNetwork`;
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

  save(saveId, clientId, siteData) {
    let endpoint = `${this.API_URL}${'/submit/?rID=Submit'}`;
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

  getSubnetDropdowns() {
    const endpoint = `${this.API_URL}/updates/dropdowns/?rID=SubnetMask`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  moveToIPNetwork(clientId?: number): Observable<any> {
    let endpoint = `${this.API_URL}/submit/?rID=MoveToIPNetwork`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getIp(link): Observable<any> {
    return this.http.get<any>(link)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      )
  }

  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  getFolders(id, clientId, ItemType) {
    let endpoint = `${this.API_URL}${'/view/?rID=Folders'}`;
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

  printPdf(printableObjects: IpNetworkPrintModel[]) {
    return from(printableObjects).pipe(
      concatMap(datagridItem => this.getIpnetwork(datagridItem.SubnetID, datagridItem.ClientID, 'View')
        .pipe(delay(1000))
      ),
      concatMap((ipNetwork: IPNetwork) =>
        forkJoin({
          object: of(ipNetwork),
          folders: ipNetwork.Tabs.find((t: Tab) => t.TabName === 'Folders')
            ? this.getFolders(ipNetwork.SubnetID, ipNetwork.ClientID, 'Device').pipe(
                map(f => f.Folders.filter(item => !item.Deleted)),
                catchError(error => of(null))
              )
            : of(null),
          relationships: ipNetwork.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.sharedService.getRelationShips(ipNetwork.SubnetID, ipNetwork.ClientID, 'IPNetwork').pipe(
              catchError(error => of(null))
            )
            : of(null),
          interactions: ipNetwork.Tabs.find((t: Tab) => t.TabName === 'Interaction')
            ? this.sharedService.getInteractions(ipNetwork.SubnetID, 'IPNetwork', ipNetwork.ClientID).pipe(
              catchError(error => of(null))
            )
            : of(null),
          customTemplates: from(ipNetwork.Tabs.filter(t => t.TabType === 'Templates')).pipe(
            concatMap((tab: Tab) => this.getCustomTemplates(tab.TabID, ipNetwork.SubnetID, 'IPNetwork').pipe(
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
          contactDevices: ipNetwork.Tabs.find((t: Tab) => t.TabName === 'Devices')
            ? this.getDevices(ipNetwork.SubnetID, ipNetwork.ClientID).pipe(
              catchError(error => of(null))
            )
            : of(null)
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

  getLogs(id, clientId?: number) {
    let endpoint = `${this.API_URL}${'/view/?rID=Logs'}`;
    if (id)
      endpoint += `${'&ItemID='}${id}`;
    endpoint += `${'&ItemType=IPNetwork'}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

}

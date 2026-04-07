import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { from, Observable, of, throwError, forkJoin } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AppConfig } from '../../app.config';
import { MergeContactsPostData } from './models/merge-contacts-post-data.model';
import { ContactPrintModel } from './models/contact-print.model';
import { ContactObject } from '../../shared/models/contact-object.model';
import { Tab } from '../../shared/models/tab.model';
import { CustomTemplateSection } from '../../shared/models/custom-template.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { SharedService } from '../../shared/shared.service';
import { ParsingUtils } from '../utils/parsing.utils';

@Injectable()
export class ContactsService {
  private readonly API_URL = this._config.config.apiURL;
  private readonly UPDATE_CONFIG_URL = `${this.API_URL}/Updates/Devices/?rid=UpdateConfigurationContact`;
  private readonly MERGE_CONTACTS_URL = `${this.API_URL}/updates/contacts/?rID=MergeContacts`;
  private readonly ASSIGN_CONTACT_GROUPS = `${this.API_URL}/updates/contacts/?rID=AssignMemberToObjectGroup`;
  config: any;

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient, 
    public router: Router,
    private sharedService: SharedService,
  ) {
    this.config = _config.getConfig();
  }

  getContact(id: number, clientId?: number, method?: string) {
    let endpoint = `${this.API_URL}/view/?rID=Object`;
    endpoint += '&ItemType=Contact';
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

  getFolders(id) {
    let endpoint = `${this.API_URL}/view/?rID=Folders`;
    if (id)
      endpoint += `&ItemID=${id}`;
    endpoint += `&ItemType=Contact`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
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
    endpoint += `&ItemType=Contact`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getCustomTemplates(templateID, itemID) {
    let endpoint = `${this.API_URL}/view/?rID=TemplateFieldsValues`;
    if (templateID)
      endpoint += `&TemplateID=${templateID}`;
    endpoint += '&ItemType=Contact';
    if (itemID)
      endpoint += `&ItemID=${itemID}`;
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

  getSecurity(ItemID: number, clientId) {
    let endpoint = `${this.API_URL}/security/?rID=SecurityTab`;
    endpoint += '&ItemType=Contact';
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

  addUser(ItemID: number, SectionName, UserID) {
    let endpoint = `${this.API_URL}/security/?rID=AddACL`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    endpoint += '&ItemType=Contact';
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
    endpoint += '&ItemType=Contact';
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

  getRevisions(ClientID: number, ItemID: number) {
    let endpoint = `${this.API_URL}/view/?rID=NotesRevisions&ItemType=Contact`;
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

  addNewSkill(ClientID: number, queryprms?: any) {
    let endpoint = `${this.API_URL}/Updates/Contacts/?rid=SaveContactSkill`;
    if (ClientID)
      endpoint += `&ContactID=${ClientID}`;
    if (queryprms)
      endpoint += queryprms;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deleteSkill(SkillID) {
    let endpoint = `${this.API_URL}/Updates/Contacts/?rid=DeleteContactSkill`;
    if (SkillID)
      endpoint += `&SkillID=${SkillID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  addNewSkillType(type) {
    let endpoint = `${this.API_URL}/Updates/Contacts/?rID=SaveSkillType&SkillTypeID=0`;
    if (type)
      endpoint += `&SkillType=${type}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
    .pipe(
      catchError(err => {
        return throwError(err);
      })
    );
  }

  updateDevice(DeviceID, ContactID, ClientID) {
    let endpoint = `${this.API_URL}/Updates/Devices/?rid=UpdateDeviceContact`;
    if (ContactID)
      endpoint += `&ContactID=${ContactID}`;
    if (DeviceID)
      endpoint += `&CA=3&DeviceID=${DeviceID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
    .pipe(
      catchError(err => {
        return throwError(err);
      })
    );
  }

  public updateConfig(configId: number, contactId: number, clientId: number): Observable<any> {
    let endpoint = this.UPDATE_CONFIG_URL;

    if (contactId)
      endpoint += `&ContactID=${contactId}`;
    if (configId)
      endpoint += `&ConfigObjectID=${configId}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint);
  }

  changeSite(ClientID) {
    let endpoint = `${this.API_URL}/updates/dropdowns/?rID=SiteList`;
      if (ClientID)
      endpoint += `&ClientID=${ClientID}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
    .pipe(
      catchError(err => {
        return throwError(err);
      })
    );
  }

  public mergeContacts(data: MergeContactsPostData): Observable<any> {
    return this.http.post<any>(this.MERGE_CONTACTS_URL, JSON.stringify(data), this.getRequestHeaders());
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

  printPdf(printableObjects: ContactPrintModel[], shouldGetPasswords = false) {
    return from(printableObjects).pipe(
      concatMap(item => this.getContact(item.ContactID, item.ClientID, 'View')
        .pipe(delay(1000))
      ),
      concatMap((contact: ContactObject) =>
        forkJoin({
          object: of(contact),
          folders: contact.Tabs.find((t: Tab) => t.TabName === 'Folders')
            ? this.getFolders(contact.ContactID).pipe(
                map(f => f.Folders.filter(item => !item.Deleted)),
                catchError(error => of(null))
              )
            : of(null),
          relationships: contact.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.sharedService.getRelationShips(contact.ContactID, contact.ClientID, 'Contact').pipe(
                catchError(error => of(null))
              )
            : of(null),
          interactions: contact.Tabs.find((t: Tab) => t.TabName === 'Interaction')
            ? this.sharedService.getInteractions(contact.ContactID, 'Contact', contact.ClientID).pipe(
                catchError(error => of(null))
              )
            : of(null),
          credentials: contact.Tabs.find((t: Tab) => t.TabName === 'Credentials')
            ? this.sharedService.getCredentials(contact.ContactID, 'Contact', contact.ClientID).pipe(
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
          customTemplates: from(contact.Tabs.filter(t => t.TabType === 'Templates')).pipe(
            concatMap((tab: Tab) => this.getCustomTemplates(tab.TabID, contact.ContactID).pipe(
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
          skills: contact.Tabs.find((t: Tab) => t.TabName === 'Skills')
            ? this.sharedService.getSkills(contact.ContactID, 'Edit').pipe(
                catchError(error => of(null))
              )
            : of(null),
          contactDevices: contact.Tabs.find((t: Tab) => t.TabName === 'Assigned Devices')
            ? this.sharedService.getAssignedDevices(contact.ContactID, contact.ClientID, 'View').pipe(
              map(assigned => assigned.Devices.length > 0 ? assigned.Devices : null),
              catchError(error => of(null))
            )
            : of(null),
          contactConfigurations: contact.Tabs.find((t: Tab) => t.TabName === 'Assigned Devices')
            ? this.sharedService.getAssignedDevices(contact.ContactID, contact.ClientID, 'View').pipe(
              map(assigned => assigned.Configurations.length > 0 ? assigned.Configurations : null),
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


  getContactsGroups(id: number, clientId?: number) {
    let endpoint = `${this.API_URL}/view/?rID=ObjectAssignedToGroups&ItemType=Contact`;
    if (id)
      endpoint += `&ItemID=${id}`;
    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        map((response) => ParsingUtils.parseJsonObjects(response)),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public assignMemberToObjectGroup(data, clientId): Observable<any> {
    let endpoint = `${this.API_URL}/updates/contacts/?rID=AssignMemberToObjectGroup`;
      endpoint += `&ClientID=${clientId}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

}


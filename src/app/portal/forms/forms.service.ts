import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { from, Observable, of, throwError, forkJoin } from 'rxjs';
import { catchError, concatMap, delay, map, toArray } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { AppConfig } from '../../app.config';
import { FormModel, FormTypesModel } from './models/form.model';
import { FormTemplateDatagridItem } from '../../shared/models/form-template-datagrid-item';
import { FormPrintModel } from './models/form-print.model';
import { Tab } from '../../shared/models/tab.model';
import { SharedService } from '../../shared/shared.service';


@Injectable()
export class FormsService {
  private readonly API_URL = this._config.config.apiURL;
  private readonly GET_FORM_URL = this.API_URL + '/view/?rID=Object&ItemType=Form';
  private readonly GET_FORM_INSTANCE_URL = this.API_URL + '/view/?rID=Object&ItemType=FormInstance';
  private readonly GET_FORMS_URL = this.API_URL + '/datagrids/?rID=FormList';
  private readonly GET_FORM_TYPES_URL = this.API_URL + '/updates/dropdowns/?rid=PortalType&ItemType=Form';
  private readonly SAVE_FIELD_URL = this.API_URL + '/forms/?rID=SaveFormField';
  config: any;

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient, 
    public router: Router,
    private sharedService: SharedService,
  ) {
    this.config = _config.getConfig();
  }

  public getFormTemplates(clientId?: string | number): Observable<FormTemplateDatagridItem[]> {
    let endpoint = this.GET_FORMS_URL;

    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<FormTemplateDatagridItem[]>(endpoint);
  }

  getForms(ItemID, ClientID, Method): Observable<any> {
    let endpoint = `${this.API_URL}/view/?rID=Object&ItemType=FormInstance`;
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

  save(saveId, clientId, accountData) {
    let endpoint = `${this.API_URL}${'/submit/?rID=SubmitInfoFormInstance'}`;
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

  formOfTypes(ItemID, ClientID) {
    let endpoint = `${this.API_URL}/forms/?rID=FormsOfType&ItemType=FormsOfType`;
    if (ItemID)
      endpoint += `&ItemID=${ItemID}`;
    if (ClientID)
      endpoint += `&ClientID=${ClientID}`;
    return this.http.get<any>(endpoint)//, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getForm(itemId: string, clientId: string, method: string): Observable<FormModel> {
    const params = {
      ItemID: itemId,
      ClientID: clientId,
      Method: method
    };

    return this.http.get<FormModel>(this.GET_FORM_URL, { params: params });
  }

  getFormInstance(itemId: string, clientId: string, method: string): Observable<FormModel> {

    if (clientId == "" || clientId == null)
      clientId = "0";

    const params = {
      ItemID: itemId,
      ClientID: clientId,
      Method: method
    };

    return this.http.get<FormModel>(this.GET_FORM_INSTANCE_URL, { params: params });
  }

  

  getFormTypes(): Observable<FormTypesModel> {
    return this.http.get<FormTypesModel>(this.GET_FORM_TYPES_URL);
  }

  saveField(data: any): Observable<any> {
    return this.http.post<any>(this.SAVE_FIELD_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  getFolders(id, clientId) {
    let endpoint = `${this.API_URL}${'/view/?rID=Folders&ItemType=Form'}`;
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

  getCredentials(id, clientId?: number) {
    let endpoint = `${this.API_URL}/credentials/?rID=LocalCredentials`;
    if (id)
      endpoint += `&ItemID=${id}`;

    endpoint += '&ItemType=Form';

    if (clientId)
      endpoint += `&ClientID=${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Obtains the list of notifications for the given form instance object.
   * 
   * @param itemId is the item identifier of the form instance
   * @returns an Observable of the HTTP call (GET)
   */
  getNotificationList(itemId: string | number) {
    let endpoint = `${this.API_URL}/view/?rID=FormInstanceNotifications&ItemType=FormInstance`;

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

  /**
   * Adds a contact to the notifications for the form instance object.
   * 
   * @param data is the body data to be set to the backend
   * @returns an observable for the HTTP call (POST)
   */
  addNotificationContact(data): Observable<any> {
    let endpoint = `${this.API_URL}/forms/?rID=AddFormInstanceNotification`;

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders());
  }

  /**
   * Deletes a notification contact from the form instance.
   * 
   * @param formInstanceNotificationId is the notification contact id to be deleted
   * @returns an observable for the HTTP call (GET)
   */
  removeNotificationContact(formInstanceNotificationId: string | number): Observable<any> {
    let endpoint = `${this.API_URL}/delete/?rID=Entity&Type=FormInstanceNotification`;

    if (formInstanceNotificationId) {
      endpoint += `&ID=${formInstanceNotificationId}`;
    }

    return this.http.get<any>(endpoint);
  }

  printPdf(printableObjects: FormPrintModel[], shouldGetPasswords = false) {
    return from(printableObjects).pipe(
      concatMap(item => this.getFormInstance(item.FormID.toString(), item.ClientID.toString(), 'View')
        .pipe(delay(1000))
      ),
      concatMap((form: FormModel) =>
        forkJoin({
          object: of(form),
          folders: form.Tabs.find((t: Tab) => t.TabName === 'Folders')
            ? this.getFolders(form.FormID, form.ClientID).pipe(
                map(f => f.Folders.filter(item => !item.Deleted)),
                catchError(error => of(null))
              )
            : of(null),
          relationships: form.Tabs.find((t: Tab) => t.TabName === 'Relationships')
            ? this.sharedService.getRelationShips(form.FormID, form.ClientID, 'Form').pipe(
                catchError(error => of(null))
              )
            : of(null),
          interactions: form.Tabs.find((t: Tab) => t.TabName === 'Interaction')
            ? this.sharedService.getInteractions(form.FormID, 'Form', form.ClientID).pipe(
                catchError(error => of(null))
              )
            : of(null),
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


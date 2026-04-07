import { Injectable } from '@angular/core';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import HttpStatusCode from '../../services/http-status-code.enum';
import { catchError, map } from 'rxjs/operators';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from '../../app.config';
import { Router } from '@angular/router';
import { PasswordStrengthDataModel, PasswordStrengthModel } from './models/password-strength.model';
import { ParsingUtils } from '../../portal/utils/parsing.utils';

@Injectable()
export class PasswordsService {

  config: any;
  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager) {
    this.config = _config.getConfig();
  }
  private readonly API_URL = this._config.config.apiURL;

  getPasswordList(id: number, clientId?: number, params?: string, showAll?: boolean, showOnlyPwnedCredentials: boolean = false,pageNumber?: number, pageCount?: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/datagrids/?rID=PasswordList&version=2'}`;
    if (id)
      endpoint += `${'&IpnetworkTypeID='}${id}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;
    if (showAll)
      endpoint += '&Show=1&Device=PasswordList';

    if (pageNumber)
      endpoint += '&PageNumber=' + pageNumber;

    if (pageCount)
      endpoint += '&PageCount=' + pageCount;

    
    if (showOnlyPwnedCredentials)
      endpoint += '&P=1';

    if (params) {
      endpoint += params;
    }

    endpoint += '&Format=text';

    return this.http.get<any>(endpoint, { ...this.getRequestHeadersText(), responseType: 'text' as 'json' })
      .pipe(
        map(response => {
          return JSON.parse(ParsingUtils.cleanUp(response))
        }),
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPassword(ItemID: number, ItemType?: string, clientId?: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetPassword'}`;

    if (ItemID)
      endpoint += `${'&CredentialID='}${ItemID}`;
    if (ItemType)
      endpoint += `${'&CredentialType='}${ItemType}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getUsername(ItemID: number, ItemType?: string, clientId?: number): Observable<any> {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetUsername'}`;

    if (ItemID)
      endpoint += `${'&CredentialID='}${ItemID}`;
    if (ItemType)
      endpoint += `${'&CredentialType='}${ItemType}`;
    if (clientId)
      endpoint += `${'&ClientID='}${clientId}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  updateCredentials(credentialsInfo, credentialID, type) {
    let endpoint = `${this.API_URL}/credentials/?rID=UpdateCredential`;
    if (type)
      endpoint += `&CredentialType=${type}`;
    if (credentialID) {
      endpoint += `${'&CredentialID='}${credentialID}`;
    }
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

  addObject(clientID, body, type) {
    let endpoint = `${this.API_URL}/submit/?rID=${type}`;

    if (clientID)
      endpoint += `&ClientID=${clientID}`;

    return this.http.post(endpoint, body.toString(), {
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

  checkPasswordStrength(passwordStrengthModel: PasswordStrengthModel) {
    let endpoint = `${this.API_URL}/credentials/?rID=CheckPasswordStrength`;

    return this.http.post(endpoint, JSON.stringify(passwordStrengthModel), {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Accepts': 'application/json',
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getOTP(id: number, type: string) {
    let endpoint = `${this.API_URL}${'/credentials/?rID=GetAccountOTP'}`;

    if (type == 'ConfigObject')
       endpoint = `${this.API_URL}${'/credentials/?rID=GetObjectOTP'}`;

    endpoint += `&ItemType=${type}&ItemID=${id}`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }


  checkHaveIBeenPawned(PlainText) {
    let endpoint = `${this.API_URL}${'/updates/?rID=EncryptSHA1'}`;
    return this.http.post<any>(endpoint, { 'ItemType': '', 'Data': { 'PlainText': `${PlainText}` } }, this.getRequestHeaders())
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

  checkUsernamePwned(ItemType, ItemID, CredentialID, CredentialType, UserName) {
    var data = {
      ItemType: ItemType,
      ItemID: ItemID,
      Data: {
        UserName: UserName,
        CredentialType: CredentialType,
        CredentialID: CredentialID
      }
    }
    let endpoint = `${this.API_URL}${'/credentials/?rID=CheckUsernamePwned'}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
          return throwError(err);
        })
      );
  }

  checkPasswordPwned(ItemType, ItemID, CredentialID, CredentialType, Password) {
    var data = {
      ItemType: ItemType,
      ItemID: ItemID,
      Data: {
        Password: Password,
        CredentialType: CredentialType,
        CredentialID: CredentialID
      }
    }
    let endpoint = `${this.API_URL}${'/credentials/?rID=CheckPasswordPwned'}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          if (err.status == 401) this.router.navigateByUrl('/login');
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

  protected getRequestHeadersText(): { headers: HttpHeaders | any } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'plain/text',
    });
    return { headers: headers };
  }
}

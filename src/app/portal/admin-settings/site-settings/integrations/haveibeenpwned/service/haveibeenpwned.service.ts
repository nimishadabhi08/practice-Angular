import { Injectable } from '@angular/core';
import { catchError, concatMap, delay, map, take, takeUntil } from 'rxjs/operators';
import { throwError, Observable, Subject, from } from 'rxjs';
import { AppConfig } from '../../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';
import { ParsingUtils } from '../../../../../utils/parsing.utils';

@Injectable()
export class HaveIBeenPwnedService {
  private readonly GET_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaveIbeenPwnedSettings';
  private readonly SAVE_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaveIbeenPwnedSettingsUpdate';
  private readonly TEST_SETTING_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaveIbeenPwnedTestKey';
  private readonly RESET_PWNED_URL = this._config.config.apiURL + '/admin/Integrations/?rID=HaveIbeenPwnedResetPwned';

  public stopPwnedScanProcess = new Subject();

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient) { 
  }

  getSetting(): Observable<any> {
    return this.http.get<any>(this.GET_SETTING_URL)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  save(data): Observable<any> {
    const endpoint = `${this.SAVE_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  testSetting(data): Observable<any> {
    const endpoint = `${this.TEST_SETTING_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getPasswordList(): Observable<any> {
    let endpoint = `${this._config.config.apiURL}${'/datagrids/?rID=PasswordList'}`;

    endpoint += '&Format=text&P=0';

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

  public getContactsList(): Observable<any> {
    let endpoint = `${this._config.config.apiURL}/datagrids/?rID=ContactList&P=0`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public getAddressList(): Observable<any> {
    let endpoint = `${this._config.config.apiURL}/datagrids/?rID=AddressList&P=0`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkCredentialPwned(data) {
    
    let endpoint = `${this._config.config.apiURL}${'/credentials/?rID=CheckCredentialPwned'}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkContactPwned(data) {

    let endpoint = `${this._config.config.apiURL}${'/credentials/?rID=CheckContactPwned'}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  checkAddressPwned(data) {

    let endpoint = `${this._config.config.apiURL}${'/credentials/?rID=CheckAddressPwned'}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Executes the process of File Index.
   *
   * @returns the execution result as an Observable
   */
  public executeCredentialPwnedScans() {
    let count: number = 0;
    let maxObjects: number = 0;
    let title: string = "";
    // First obtain the password objects to migrate
    return this.getPasswordList().pipe(
      take(1),
      // Split array and emit for every element
      concatMap(objects => {
        maxObjects = objects.length;
        return from(objects);
      }),
      // every 300 ms
      delay(300),
      // Call migrateObjectPasswords for every object
      concatMap((object: any) => {
        title = object.itemName + "-" + object.credentialDescription;
        count++;
        // Map the response to an object that will contain the progress.
        var data = {
          ItemType: object.itemType,
          ItemID: object.itemID,
          Data: {
            CredentialType: object.credentialType,
            CredentialID: object.credentialID
          }
        }
        return this.checkCredentialPwned(data).pipe(
          map(indexResponse => {
            return { response: indexResponse, count, currentItem: object, maxObjects, title: title };
          })
        );
      }),
      takeUntil(this.stopPwnedScanProcess),
      catchError(err => {
        return throwError(err);
      }),
    )
  }

  /**
   * Executes the process of File Index.
   *
   * @returns the execution result as an Observable
   */
  public executeContactsPwnedScans() {
    let count: number = 0;
    let maxObjects: number = 0;
    let title: string = "";
    // First obtain the password objects to migrate
    return this.getContactsList().pipe(
      take(1),
      // Split array and emit for every element
      concatMap(objects => {
        maxObjects = objects.length;
        return from(objects);
      }),
      // every 300 ms
      delay(300),
      // Call migrateObjectPasswords for every object
      concatMap((object: any) => {
        title = object.item;
        count++;
        // Map the response to an object that will contain the progress.
        var data = {
          ItemType: "Contact",
          ItemID: object.ObjectID,
          Data: {
            ContactID: object.ObjectID
          }
        }
        return this.checkContactPwned(data).pipe(
          map(indexResponse => {
            return { response: indexResponse, count, currentItem: object, maxObjects, title: title };
          })
        );
      }),
      takeUntil(this.stopPwnedScanProcess),
      catchError(err => {
        return throwError(err);
      }),
    )
  }

  /**
   * Executes the process of File Index.
   *
   * @returns the execution result as an Observable
   */
  public executeAddressePwnedScans() {
    let count: number = 0;
    let maxObjects: number = 0;
    let title: string = "";
    // First obtain the password objects to migrate
    return this.getAddressList().pipe(
      take(1),
      // Split array and emit for every element
      concatMap(objects => {
        maxObjects = objects.length;
        return from(objects);
      }),
      // every 300 ms
      delay(300),
      // Call migrateObjectPasswords for every object
      concatMap((object: any) => {
        title = object.Address;
        count++;
        // Map the response to an object that will contain the progress.
        var data = {
          ItemType: "Address",
          ItemID: object.addressid,
          Data: {
            AddressID: object.addressid
          }
        }
        return this.checkAddressPwned(data).pipe(
          map(indexResponse => {
            return { response: indexResponse, count, currentItem: object, maxObjects, title: title };
          })
        );
      }),
      takeUntil(this.stopPwnedScanProcess),
      catchError(err => {
        return throwError(err);
      }),
    )
  }

  resetPwned(type): Observable<any> {
    let endpoint = `${this.RESET_PWNED_URL}&Type=` + type;

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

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

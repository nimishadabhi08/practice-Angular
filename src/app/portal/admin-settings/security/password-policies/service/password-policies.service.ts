import { Injectable } from '@angular/core';
import { catchError, concatMap, delay, map, take, takeUntil } from 'rxjs/operators';
import { throwError, Observable, of, from, Subject } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class PasswordPoliciesService {
  private readonly API_URL_p5 = this._config.config.p5apiURL + '/api/admin/security';
  private readonly API_URL = this._config.config.apiURL + '/admin/views/Security/?rID=';
  private readonly SAVE_URL = this._config.config.p5apiURL + '/api/admin/security/passwordpolicies/savepasswordpolicies';
  private readonly UPDATE_URL = this._config.config.apiURL + '/admin/updates/security/?rID=';
  private readonly TEST_ENCRYPTION_KEY_URL = this._config.config.apiURL + '/admin/updates/security/?rID=TestEncryptionKey&key=';
  private readonly ENABLE_DISABLE_USERNAME_SEARCH = this._config.config.apiURL + '/admin/submit/security/?rID=EnableDisableUsernameSearch';

  public stopObjectPasswordMigration = new Subject();
  public stopObjectFileMigration = new Subject();

  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {

  }

  getPasswordPolicies(): Observable<any> {
    const endpoint = `${this.API_URL_p5}/passwordpolicies/getpasswordpolicies`;
    return this.http.get<any>(endpoint)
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

  disablePasswordExpiration(data) {
    const endpoint = `${this.UPDATE_URL}${`DisableAllUsersPWExpire`}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  enablePasswordExpiration(data) {
    const endpoint = `${this.UPDATE_URL}${`SetAllUsersPWExpire`}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public testEncryptionKey(data: any): Observable<any> {
    return this.http.post<any>(this.TEST_ENCRYPTION_KEY_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  /**
   * Sends a request to the server that the encryption key should be reset.
   * 
   * @param oldKey is the old key
   * @param newKey is the new key
   * @param migratePasswords indicates if the passwords should be migrated
   * @param migrateFiles indicates if the files should be migrated
   * @returns the observable of this HTTP call (POST)
   */
  public resetEncryptionKey(oldKey: string, newKey: string, migratePasswords: boolean, migrateFiles: boolean) {
    const endpoint = `${this.UPDATE_URL}ResetEncryptionKey`;

    const data = {
      ItemType: '',
      Data: {
        EncryptionKeyOld: oldKey,
        EncryptionKeyNew: newKey,
        MigratePasswords: migratePasswords,
        MigrateFiles: migrateFiles,
      }
    };

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Mocks the execution of the reset encryption key method.
   * 
   * @param oldKey is the old key
   * @param newKey is the new key
   * @param migratePasswords indicates if the passwords should be migrated
   * @param migrateFiles indicates if the files should be migrated
   * @returns an Observable that will emit the object { Status: 'success' }
   */
  public mockResetEncryptionKey(oldKey: string, newKey: string, migratePasswords: boolean, migrateFiles: boolean) {
    return of({ Status: 'success' });
  }

  /**
   * List of objects that has any password (Main, local or template)
   * 
   * @returns an Observable of this HTTP call (GET)
   */
  public getPasswordObjects() {
    const endpoint = `${this.API_URL}PasswordObjects`;

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * This endpoint should be called once for each object in the object list returned from {@link getPasswordObjects} call.
   * 
   * @param itemType is the item type
   * @param itemId is the id of the item to migrate
   * @param oldKey is the old encryption key
   * @param newKey is the new encryption key
   * @returns an Observable of this HTTP call (POST)
   */
  public migrateObjectPasswords(itemType: string, itemId: number, oldKey: string, newKey: string) {
    const endpoint = `${this.UPDATE_URL}MigrateObjectPasswords`;

    const data = {
      ItemType: itemType,
      ItemID: itemId,
      Data: {
        EncryptionKeyOld: oldKey,
        EncryptionKeyNew: newKey,
      }
    };

    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  /**
   * Executes the process of password migration.
   * 
   * @param oldKey is the old encryption key 
   * @param newKey is the new encryption key
   * @returns the execution result as an Observable
   */
  public executeObjectPasswordsMigration(oldKey: string, newKey: string) {
    let count: number = 0;
    let maxObjects: number = 0;

    // First obtain the password objects to migrate
    return this.getPasswordObjects().pipe(
      take(1),
      // Split array and emit for every element
      concatMap(objects => {
        maxObjects = objects.PasswordObjects.length;
        return from(objects.PasswordObjects);
      }),
      // every 300 ms
      delay(300),
      // Call migrateObjectPasswords for every object
      concatMap((object: { ItemType: string, ItemID: number }) => {
        count++;
        // Map the response to an object that will contain the progress.
        return this.migrateObjectPasswords(object.ItemType, object.ItemID, oldKey, newKey).pipe(
          map(migrateResponse => {
            return { response: migrateResponse, count, currentItem: object, maxObjects };
          })
        );
      }),
      takeUntil(this.stopObjectPasswordMigration),
      catchError(err => {
        return throwError(err);
      }),
    )
  }

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      // 'Content-Type': 'application/x-www-form-urlencoded'
      'Content-Type': 'application/json',
      // 'Access-Control-Allow-Origin': '*'
    });
    return { headers: headers };
  }

  public executeFileObjects(oldKey: string, newKey: string) {
    let count: number = 0;
    let maxObjects: number = 0;
    let errorList = [];
    // First obtain the password objects to migrate
    return this.getFileObjects().pipe(
      take(1),
      // Split array and emit for every element
      concatMap(objects => {
        var objectArray = [];
        objectArray = [...objectArray, ...objects.FolderFiles];
        objectArray = [...objectArray, ...objects.FormInstanceFiles];
        objectArray = [...objectArray, ...objects.TemplateFiles];
        objectArray = [...objectArray, ...objects.NotesFiles];
        objectArray = [...objectArray, ...objects.RevisionFiles];
        objectArray = [...objectArray, ...objects.ObjectFiles.Agreement];
        objectArray = [...objectArray, ...objects.ObjectFiles.Contact];
        objectArray = [...objectArray, ...objects.ObjectFiles.Device];
        objectArray = [...objectArray, ...objects.ObjectFiles.Document];
        objectArray = [...objectArray, ...objects.ObjectFiles.KB];
        maxObjects = objects.FolderFiles.length +
          objects.FormInstanceFiles.length +
          objects.NotesFiles.length +
          objects.TemplateFiles.length +
          objects.ObjectFiles.Agreement.length +
          objects.ObjectFiles.Contact.length +
          objects.ObjectFiles.Device.length +
          objects.ObjectFiles.Document.length +
          objects.ObjectFiles.KB.length +
          objects.RevisionFiles.length;
        return from(objectArray);
      }),
      // every 300 ms
      delay(300),
      // Call migrateObjectPasswords for every object
      concatMap((object: { ItemType: string, ItemID: number, FileType: string, FileID: number, Filename: string }) => {
        count++;
        // Map the response to an object that will contain the progress.
        return this.migrateObjectFiles(object.ItemType, object.ItemID, oldKey, newKey, object.FileType, object.FileID).pipe(
          map(migrateResponse => {
            if (migrateResponse.Success == false) {
              var errorObject = {
                type: migrateResponse.FileType,
                fileName: migrateResponse.FileName,
                Error: migrateResponse.Error
              }
              if (migrateResponse.Error)
                errorObject.Error = migrateResponse.Error;
              else if (migrateResponse.Message)
                errorObject.Error = migrateResponse.Message;

              errorList.push(errorObject);
            }
            return {
              response: migrateResponse,
              count,
              currentItem: object,
              maxObjects,
              errorList,
              currentItemDescription: migrateResponse.FileName + '(' + migrateResponse.ItemType + ')'
            };
          })
        );
      }),
      takeUntil(this.stopObjectFileMigration),
      catchError(err => {
        return throwError(err);
      }),
    )
  }



  public getFileObjects() {
    const endpoint = `${this.API_URL}FileObjects`;

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public migrateObjectFiles(itemType: string, itemId: number, oldKey: string, newKey: string, fileType: string, fileID: number) {
    const endpoint = `${this.UPDATE_URL}MigrateObjectFiles`;

    const data = {
      ItemType: itemType,
      ItemID: itemId,
      Data: {
        EncryptionKeyOld: oldKey,
        EncryptionKeyNew: newKey,
        FileType: fileType,
        FileID: fileID
      }
    };


    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  enableDisableUsernameSearch(): Observable<any> {
    return this.http.get<any>(this.ENABLE_DISABLE_USERNAME_SEARCH)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public checkCustomKeyIfExists() {
    const endpoint = this._config.config.apiURL + '/admin/updates/security/?rID=CheckCustomEncKeyIfExists';

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

}

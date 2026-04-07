import { Injectable, NgZone } from '@angular/core';
import { from, Observable, of, Subject, throwError } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { MyPasswordListModel } from '../models/my-password-list/my-password-list.model';
import { GetPasswordModel } from '../models/my-password-list/get-password.model';
import { GetUserNameModel } from '../models/my-password-list/get-username.model';
import { ImportSettings } from '../models/my-password-list/import-settings.model';
import { ConfirmImport } from '../models/my-password-list/confirm-import.model';
import { catchError, map, mergeMap, tap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Injectable()
export class MyPasswordListService {
  private readonly GET_MY_PASSWORD_LIST_URL: string = this._config.config.p5apiURL + '/api/myportal/getmypasswordlist';
  private readonly DELETE_MY_PASSWORD_URL: string = this._config.config.p5apiURL + '/api/myportal/deletemypassword?PasswordLocalID=';
  private readonly ADD_MY_PASSWORD_URL: string = this._config.config.p5apiURL + '/api/myportal/addmycredential';
  private readonly EDIT_MY_PASSWORD_URL: string = this._config.config.p5apiURL + '/api/myportal/updatemypassword';
  private readonly GET_USERNAME_URL: string = this._config.config.p5apiURL + '/api/myportal/getmyusername?PasswordLocalID=';
  private readonly GET_PASSWORD_URL: string = this._config.config.p5apiURL + '/api/myportal/getmypassword?PasswordLocalID=';
  private readonly GET_IMPORT_SETTINGS_URL: string = this._config.config.p5apiURL + '/api/myportal/importmypasswordssetting';
  private readonly IMPORT_URL: string = this._config.config.p5apiURL + '/api/upload/import?Type=MyPasswords';
  private readonly CONFIRM_IMPORT_URL: string = this._config.config.p5apiURL + '/api/myportal/confirmimportmypasswords?Type=MyPasswords';
  private readonly CONFIRM_IMPORT_FINAL_URL: string = this._config.config.p5apiURL + '/api/myportal/importmypasswords';
  private readonly REMOVE_REMEMBER_MYPASSWORD_PERSONAL_KEY: string = this._config.config.p5apiURL + '/api/myportal/removeremembermypasswordpersonalkey';
  private readonly EXPORT_MY_PASSWORD: string = this._config.config.p5apiURL + '/api/myportal/exportmypasswords';
  constructor(
    private _config: AppConfig,
    private _http: HttpClient,
    private _toastr: ToastrService,
    private _router: Router,
    private _ngZone: NgZone,  ) {
  }
  public loginError$ = new Subject<void>();

  public getMyPasswordList(show?): Observable<MyPasswordListModel> {
    let endpoint = this.GET_MY_PASSWORD_LIST_URL;

    if (show) {
      endpoint += `?Show=1`
    }

    return this._http.get<MyPasswordListModel>(endpoint);
  }

  public deleteMyPassword(id): Observable<any> {
    return this._http.get<any>(this.DELETE_MY_PASSWORD_URL + id);
  }

  public addMyPassword(data: any): Observable<any> {
    return this._http.post<any>(this.ADD_MY_PASSWORD_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public editMyPassword(data: any): Observable<any> {
    return this._http.post<any>(this.EDIT_MY_PASSWORD_URL, JSON.stringify(data), this.getRequestHeaders());
  }

  public getUsername(id: number): Observable<GetUserNameModel> {
    return this._http.get<GetUserNameModel>(this.GET_USERNAME_URL + id);
  }

  public getPassword(id: number): Observable<GetPasswordModel> {
    return this._http.get<GetPasswordModel>(this.GET_PASSWORD_URL + id);
  }

  public getImportSettings(): Observable<ImportSettings> {
    return this._http.get<ImportSettings>(this.GET_IMPORT_SETTINGS_URL);
  }

  public import(formData: FormData): Observable<any> {
    return this._http.post<any>(this.IMPORT_URL, formData);
  }

  public confirmImport(): Observable<ConfirmImport> {
    return this._http.get<ConfirmImport>(this.CONFIRM_IMPORT_URL);
  }

  public confirmFinal(): Observable<any> {
    return this._http.get<any>(this.CONFIRM_IMPORT_FINAL_URL).pipe(
      catchError(err => {
        return throwError(err);
      })
    );
  }

  uploadQRCode(fileInfo, PasswordLocalID: number) {
    let endpoint = `${this._config.config.p5apiURL}${'/api/upload/UploadMyPasswordQRCode'}`;
    endpoint = endpoint + "?PasswordLocalID=" + PasswordLocalID;
    return this._http.post<any>(endpoint, fileInfo, {
      headers: new HttpHeaders({
      })
    })
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  getOTP(PasswordLocalId: number) {
    let endpoint = `${this._config.config.p5apiURL}${'/api/credentials/getmypasswordotp'}`;
    endpoint = endpoint + "?PasswordLocalID=" + PasswordLocalId;

    return this._http.post<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  DeleteQRCode(PasswordLocalId: number) {
    let endpoint = `${this._config.config.p5apiURL}${'/api/delete/deletemypasswordqrcode'}`;
    endpoint = endpoint + "?PasswordLocalID=" + PasswordLocalId;

    return this._http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }
  getMyPasswordTwoFARecoveryCodes(PasswordLocalId: number) {
    var endpoint = `${this._config.config.p5apiURL}${'/api/credentials/getmypasswordtwofarecoverycodes'}`;
    endpoint = endpoint + "?PasswordLocalID=" + PasswordLocalId;

    return this._http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  deletetAdditionalCredentialTwoFARecoveryCodes(PasswordLocalId: number) {
    var endpoint = `${this._config.config.p5apiURL}${'/api/delete/deleteadditionalcredentialtwofarecoverycodes'}`;
    endpoint = endpoint + "?PasswordLocalID=" + PasswordLocalId;

    return this._http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  public removeRememberMyPasswordPersonalKey(): Observable<any> {
    return this._http.get<any>(this.REMOVE_REMEMBER_MYPASSWORD_PERSONAL_KEY).pipe(
      catchError(err => {
        return throwError(err);
      })
    );
  }


  private getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }

  exportMyPassword() {
    let endpoint = this.EXPORT_MY_PASSWORD;
    return this._http.get(endpoint, {
      withCredentials: true,
      responseType: 'blob' as 'json',
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9'
      }
    })
      .pipe(
        this.handleLoginFail,
        this.catchFailedRequest,
        tap((response: Blob) => response instanceof HttpErrorResponse || this._downloadFile(response)),
        mergeMap((response: Blob) => from(response['text']())),
        map((decoded: any) => {
          try {
            const json = JSON.parse(decoded);
            return json;
          }
          catch (err) {
            return null;
          }
        }),
      );
  }

  get catchFailedRequest() {
    return catchError((error: HttpErrorResponse) => {
      if (error && error.statusText) {
        this._toastr.error(error.statusText);
      }

      return of(error);
    });
  }

  private _downloadFile(data: Blob) {
    const downloadURL = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = downloadURL;
    link.download = `myPasswordList.txt`;
    link.click();

    setTimeout(() => {
      link.remove();
    });
  }

  get handleLoginFail() {
    return tap((response: any) => {
      if (response && response.Login && (response.Login === 'Failed' || response.Login.toString().indexOf('Failed') > -1)) {
        this.loginError$.next();
        this._ngZone.run(() => this._router.navigate(['/login']));
      }
    });
  }

}


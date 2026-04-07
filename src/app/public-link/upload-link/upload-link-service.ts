import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from './../../app.config';

@Injectable({ providedIn: 'root', })
export class UploadService {
  config: any;
  constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
    private storageManager: LocalStoreManager) {
    this.config = _config.getConfig();
  }
  private readonly baseURL = this._config.config.rootURL;

  uploadFile(url, fileInfo) {
    let endpoint = `${this.baseURL}${'/portal3/upload/folder/submit/?rID=UploadFolderFormObject&JSON=1'}`;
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
}

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { throwError, BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { catchError, map, filter, switchMap, debounceTime, tap, skip } from 'rxjs/operators';
import { Router } from '@angular/router';
import HttpStatusCode from '../../services/http-status-code.enum';
import { AppConfig } from '../../app.config';
import { KEYS } from '../../services/keys';
import Swal, { SweetAlertOptions } from 'sweetalert2';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';

@Injectable({
  providedIn: 'root'
})
export class SidebarService {
  

  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
    public router: Router,
    private translate: TranslateService,
    private toastr: ToastrService,
  ) {

  }
  private readonly API_URL = this._config.config.apiURL;

  handleERROR(error) {
    try {
      if (error.status == HttpStatusCode.UNAUTHORIZED)
        this.router.navigate(['login']);
    } catch (err) { }
    return throwError(error);
  }

  getLeftMenu(Permalink) {
    const urlParams = '/public/?rID=LeftMenu&Permalink=' + Permalink;
    const endpoint = `${this.API_URL}${urlParams}`;

    return this.http.get<any>(endpoint)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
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


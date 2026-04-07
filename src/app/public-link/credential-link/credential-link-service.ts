import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, Subject, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from './../../app.config';

@Injectable({ providedIn: 'root', })
export class CredentialService {
    config: any;
    constructor(private _config: AppConfig, protected http: HttpClient, public router: Router,
        private storageManager: LocalStoreManager) {
        this.config = _config.getConfig();
    }
    private readonly API_URL = this._config.config.apiURL;

    displayPassword(permalink, data, encryption) {
        let endpoint = `${this.API_URL}${'/credentials/?rID=SharePasswordDisplay'}`;
        if (permalink)
            endpoint += `${'&Permalink='}${permalink}`;
        if (data)
            endpoint += `${'&Data='}${data}`;
        if (encryption)
            endpoint += `${'&EncKey='}${encryption}`;
        return this.http.get<any>(endpoint, this.getRequestHeaders())
            .pipe(
                catchError(err => {
                    if (err.status == 401) this.router.navigateByUrl('/login');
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

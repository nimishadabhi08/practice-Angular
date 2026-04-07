import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class BrandingService {
  private readonly BRANDING_INFO_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/branding/branding';
  private readonly SAVE_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/branding/savebranding';
  private readonly SAVE_GLOBAL_THEME_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/branding/saveglobalthemesettings';
  private readonly UPLOAD_FAV_ICON_URL = this._config.config.apiURL + '/uploads/?rID=UploadForm&ClientID=8858&Type=FavIcon&ID=8858';

  constructor(
    private _config: AppConfig, 
    protected http: HttpClient) { 
  }

  getBrandingInfo(): Observable<any> {
    return this.http.get<any>(this.BRANDING_INFO_URL)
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

  saveGlobalTheme(data): Observable<any> {
    const endpoint = `${this.SAVE_GLOBAL_THEME_URL}`;
    return this.http.post<any>(endpoint, JSON.stringify(data), this.getRequestHeaders())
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
  
}

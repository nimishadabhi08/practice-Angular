import { Injectable } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { throwError, Observable } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { HttpHeaders, HttpClient } from '@angular/common/http';

@Injectable()
export class ImportTemplatesService {
  private readonly GET_IMPORT_TEMPLATES_SETTINGS = this._config.config.p5apiURL + '/api/admin/sitesettings/template/importtemplates';
  private readonly IMPORT_TEMPLATES_SEARCH_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/template/searchtemplatecloud';
  private readonly PUBLISH_TEMPLATE_CLOUD_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/template/publishtemplatecloud';
  private readonly IMPORT_SCHEMA_URL = this._config.config.p5apiURL + '/api/upload/importschema?Item=Template';
  private readonly IMPORT_TEMPLATE_CLOUD_URL = this._config.config.p5apiURL + '/api/admin/sitesettings/template/importtemplatecloud';

  constructor(
    private _config: AppConfig,
    protected http: HttpClient) {
  }

  getSetting(): Observable<any> {
    return this.http.get<any>(this.GET_IMPORT_TEMPLATES_SETTINGS)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  searchCloudTemplates(name, description, author): Observable<any> {
    return this.http.get<any>(this.IMPORT_TEMPLATES_SEARCH_URL + '?Name=' + name + '&Description=' + description + '&Author=' + author)
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  importCloudTemplate(data): Observable<any> {
    return this.http.post<any>(this.IMPORT_TEMPLATE_CLOUD_URL, JSON.stringify(data), this.getRequestHeaders())
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  publishCloudTemplate(formId, authorName, displayAuthor, authorEmail, displayEmail): Observable<any> {
    let endpoint = this.PUBLISH_TEMPLATE_CLOUD_URL;
    endpoint += `${'?TemplateID='}${formId}${'&AuthorName='}${authorName}${'&DisplayAuthor='}${displayAuthor}${'&AuthorEmail='}${authorEmail}${'&DisplayEmail='}${displayEmail}`;
    return this.http.post<any>(endpoint, '')
      .pipe(
        catchError(err => {
          return throwError(err);
        })
      );
  }

  importSchema(fileInfo) {
    let endpoint = this.IMPORT_SCHEMA_URL;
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

  protected getRequestHeaders(): { headers: HttpHeaders | { [header: string]: string | string[]; } } {
    let headers;
    headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });
    return { headers: headers };
  }


}


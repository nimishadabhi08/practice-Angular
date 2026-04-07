import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { from, of, throwError } from 'rxjs';
import { catchError, map, mergeMap, mergeMapTo, tap } from 'rxjs/operators';
import { AppConfig } from '../../app.config';
import { FileContentType } from './models/file-content-type.enum';
import { FileRepositoryContent } from './models/file-repository-content.model';
import { FileRepositoryNode } from './models/file-repository-node.model';
import { uniqueId } from 'lodash';

@Injectable({
  providedIn: 'root'
})
export class FileRepositoriesService {
  config: any;
  cachedData: { [id: string]: FileRepositoryNode[] };

  constructor(
    private _config: AppConfig,
    protected http: HttpClient,
    public router: Router,
  ) {
    this.config = _config.getConfig();
  }
  private readonly baseURL = this._config.config.rootURL;
  private readonly API_URL = this._config.config.apiURL;

  /**
   * Retrieves all the file repositories.
   * 
   * @returns an Observable that contains the result of the file repositories call
   */
  getFileRepositories() {
    let endpoint = `${this.API_URL}/repositories/?rID=FileRepositories`;

    return this.http.get<any>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err =>  throwError(err))
      );
  }

  /**
   * Gets the directory contents of the root of the repository.
   * 
   * @param repositoryId is the repository ID to obtain
   * @returns the file structure
   */
  getDirectory(repositoryId: number | string) {
    let endpoint = `${this.API_URL}/repositories/?rID=FileRepositoryContent&RepositoryID=${repositoryId}&LinkMode=`;

    return this.http.get<FileRepositoryContent>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err =>  throwError(err)),
        map(response => {
          return {
            response,
            nodes: [
              ...response.Folders.map(f => ({ ...f, Type: FileContentType.FOLDER, Id: uniqueId() })),
              ...response.Files.map(f => ({ ...f, Type: FileContentType.FILE, Id: uniqueId() }))
            ] as FileRepositoryNode[]
          }
        }),
      );
  }

  /**
   * Gets the content of the directory given the node URL.
   * 
   * @param nodeUrl is the URL of the node contents
   * @returns the contents of the directory
   */
  getNodeDirectory(nodeUrl: string) {
    // If cached data was found, return immediately
    if (this.cachedData && this.cachedData.hasOwnProperty(nodeUrl)) {
      return of(this.cachedData[nodeUrl]);
    }
    // If not, we require to send a request to backend
    else {
      return this.http.get<FileRepositoryContent>(nodeUrl, this.getRequestHeaders())
        .pipe(
          catchError(err =>  throwError(err)),
          map(response => {
            return [
              ...response.Folders.map(f => ({ ...f, Type: FileContentType.FOLDER, Id: uniqueId() })),
              ...response.Files.map(f => ({ ...f, Type: FileContentType.FILE, Id: uniqueId() }))
            ] as FileRepositoryNode[];
          }),
          tap((nodes) => {
            if (!this.cachedData) {
              this.cachedData = {
                [nodeUrl]: nodes,
              };
            }
            else {
              this.cachedData[nodeUrl] = nodes; 
            }
          }),
        );
    }
  }

  downloadFile(filename: string, url: string) {
    const ext = filename.slice((Math.max(0, filename.lastIndexOf(".")) || Infinity) + 1);
    const name = filename.slice(0, (Math.max(0, filename.lastIndexOf("."))));

    return this.http.get(url, {
      withCredentials: true,
      responseType: 'blob' as 'json',
      headers: {
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.9'
      }
    }).pipe(
        tap((response: Blob) => response instanceof HttpErrorResponse || this._downloadFile(response, name, ext)),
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

  private _downloadFile(data: Blob, fileName: string, ext: string) {
    const downloadURL = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = downloadURL;
    link.download = `${fileName}.${ext}`;
    link.click();

    setTimeout(() => {
      link.remove();
    });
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

import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { uniqueId } from 'lodash';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { AppConfig } from '../../app.config';
import { TagColorModel } from './models/tag-color.model';
import { TagInstanceModel } from './models/tag-instance.model';
import { TagModel } from './models/tag.model';

@Injectable({
  providedIn: 'root'
})
export class TagsService {
  private readonly API_URL = this._config.config.apiURL;
  cachedColors: TagColorModel[];

  constructor(
    private _config: AppConfig,
    private http: HttpClient,
  ) { }

  /**
   * Gets the tag colors configured for the application.
   * 
   * @returns a list of TagColorModel objects
   */
  getTagColors() {
    let endpoint = `${this.API_URL}/view/?rID=Colors&ColorType=&ColorSet=ObjectTag`;

    if (!this.cachedColors) {
      this.cachedColors = [];
      return this.http.get(endpoint).pipe(
        catchError((err) => throwError(err)),
        map((res: { ColorCount: number, Colors: TagColorModel[] }) => res.Colors),
        tap((colors) => this.cachedColors = colors),
      );
    }
    else {
      return of(this.cachedColors);
    }
  }

  /**
   * Gets a list of tags by a search term.
   * 
   * @param searchTerm is the search term for tag searching
   * @returns a list of tag objects
   */
  getTags(searchTerm: string): Observable<TagModel[]> {
    let endpoint = `${this.API_URL}/view/?rID=Tags&ColorType=&ColorSet=ObjectTag`;

    if (searchTerm) {
      endpoint += `&SearchTerm=${searchTerm}`;
    }

    return this.http.get(endpoint).pipe(
      catchError((err) => throwError(err)),
      map((res: { ObjectTags: TagModel[] }) => res.ObjectTags),
    );
  }

  /**
   * Obtains all the tags. We should only request only by a search term however.
   * 
   * @returns a lis of the tags.
   */
  getAllTags() {
    let endpoint = `${this.API_URL}/view/?rID=Tags&ColorType=&ColorSet=ObjectTag`;

    return this.http.get(endpoint).pipe(
      catchError((err) => throwError(err))
    );
  }

  /**
   * Gets the object tags.
   * 
   * @param itemType is the item type to search for
   * @param itemId is the id of the item
   * @returns a list of object tags
   */
  getObjectTags(itemType: string, itemId: string) {
    return of([]);
  }

  /**
   * Creates a new object tag and assign it into an existing object.
   * 
   * @param itemType is the item type to assign this tag
   * @param itemId is the id of the item to assign this tag
   * @param objectTagName is the tag name
   * @param colorId is the color id of the tag
   */
  createObjectTag(itemType: string, itemId: string, objectTagName: string, colorId: number): Observable<TagInstanceModel> {
    let endpoint = `${this.API_URL}/submit/?rID=SubmitObjectTagInstance`;

    const body: any = new URLSearchParams();
    body.set('ItemType', itemType);
    body.set('ItemID', itemId);
    body.set('ObjectTagName', objectTagName);
    body.set('ObjectTagID', '');
    body.set('ColorID', colorId.toString());

    return this.http.post(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    }).pipe(
      catchError(err => throwError(err)),
      map(() => ({
        ObjectTagID: uniqueId(),
        ObjectTagInstanceID: uniqueId(),
        ObjectTagName: objectTagName,
        BackColor: this.cachedColors.find(c => c.ColorID === colorId).BackColor,
        ColorType: '',
        Forecolor: '',
        ColorSet: '',
      }) as TagInstanceModel)
    );
  }

  /**
   * Adds an existing tag to an object.
   * 
   * @param itemType is the item type to assign this tag
   * @param itemId is the id of the item to assign this tag
   * @param objectTagName is the tag name
   * @param objectTagId is the existing tag id
   * @param colorId is the color id of the tag
   */
  addObjectTag(itemType: string, itemId: string, objectTagName: string, objectTagId: number, colorId: number) {
    let endpoint = `${this.API_URL}/submit/?rID=SubmitObjectTagInstance`;

    const body: any = new URLSearchParams();
    body.set('ItemType', itemType);
    body.set('ItemID', itemId);
    body.set('ObjectTagName', objectTagName);
    body.set('ObjectTagID', '');
    body.set('ColorID', colorId.toString());

    return this.http.post(endpoint, body.toString(), {
      headers: new HttpHeaders({
        'Content-Type': 'application/x-www-form-urlencoded',
      })
    }).pipe(
      catchError(err => throwError(err)),
      map(() => ({
        ObjectTagID: objectTagId,
        ObjectTagInstanceID: uniqueId(),
        ObjectTagName: objectTagName,
        BackColor: this.cachedColors.find(c => c.ColorID === colorId).BackColor,
        ColorType: '',
        Forecolor: '',
        ColorSet: '',
      }) as TagInstanceModel),
    );
  }

  /**
   * Removes a tag from the given object.
   * 
   * @param tag is the tag to remove from the object
   * @returns 
   */
  removeObjectTag(tag: TagInstanceModel) {
    let endpoint = `${this.API_URL}/delete/?rID=Entity&Type=ObjectTagInstance&ID=${tag.ObjectTagInstanceID}`;

    return this.http.get(endpoint, this.getRequestHeaders()).pipe(
      catchError(err => throwError(err))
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

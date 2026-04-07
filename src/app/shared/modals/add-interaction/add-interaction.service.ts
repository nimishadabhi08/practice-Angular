import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AppConfig } from '../../../app.config';
import { UserModel } from '../../models/user.model';
import { InteractionSaveModel } from '../../models/interaction-save.model';

@Injectable({
  providedIn: 'root'
})
export class AddInteractionService {

  constructor(
    private config: AppConfig, 
    protected http: HttpClient,
  ) { }

  /**
   * Gets the reviewers information.
   * 
   * @returns an Observable of this HTTP call (GET).
   */
  public getReviewers() {
    let endpoint = `${this.config.config.apiURL}/updates/dropdowns/?rID=PortalObject&ItemType=User`;

    return this.http.get<{ Users: UserModel[] }>(endpoint, this.getRequestHeaders())
      .pipe(
        catchError(err => throwError(err)),
      );
  }

  /**
   * Saves the current interaction into the database.
   * 
   * @param interaction is the interaction to be saved
   * @returns the Observable of this HTTP call (POST)
   */
  public saveInteraction(interaction: InteractionSaveModel) {
    let endpoint = `${this.config.config.apiURL}/submit/?rID=SubmitInteraction`;

    let body = new HttpParams();
    body = body.set('ItemType', interaction.ItemType);
    body = body.set('ItemID', interaction.ItemID.toString());
    body = body.set('FollowupByID', interaction.FollowupByID.toString());

    if (interaction.FollowupByDate)
      body = body.set('FollowupByDate', interaction.FollowupByDate);

    body = body.set('WHNote', interaction.WHNote);

    return this.http.post<any>(endpoint, body.toString(), {
        headers: new HttpHeaders({
          'Content-Type': 'application/x-www-form-urlencoded',
        })
      })
      .pipe(
        catchError(err => throwError(err)),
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

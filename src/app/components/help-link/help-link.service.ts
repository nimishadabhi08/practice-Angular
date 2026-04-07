import { Injectable } from '@angular/core';
import { ReplaySubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HelpLinkService {
  helpLinkVisibility = new ReplaySubject();

  constructor() { }

  hideHelpLinks() {

  }

  showHelpLinks() {

  }
}

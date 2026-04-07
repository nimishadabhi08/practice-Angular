import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PortalModalStateService {

  public popupStep$ = new BehaviorSubject(0);

  public successfulImport$ = new BehaviorSubject(false);

  constructor() { }
}

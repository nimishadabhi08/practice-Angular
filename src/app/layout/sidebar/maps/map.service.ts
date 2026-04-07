import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

export enum MapInteraction {
  SHOW = 'show',
  HIDE = 'hide',
}

@Injectable({
  providedIn: 'root'
})
export class MapService {
  mapSubject = new Subject<{ action: MapInteraction, payload: any }>();
  map$: Observable<{ action: MapInteraction, payload: any }>;

  constructor() {
    this.map$ = this.mapSubject.asObservable();
  }

  show(payload: any) {
    this.mapSubject.next({ action: MapInteraction.SHOW, payload });
  }

  hide() {
    this.mapSubject.next({ action: MapInteraction.HIDE, payload: null });
  }
}

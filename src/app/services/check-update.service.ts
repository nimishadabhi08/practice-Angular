import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CheckUpdateService {
  private _updateIsAvailable: BehaviorSubject<boolean>;
  private _updateIsAvailable$: Observable<boolean>;

  constructor() {
    this._updateIsAvailable = new BehaviorSubject<boolean>(false);
    this._updateIsAvailable$ = this._updateIsAvailable.asObservable();
  }

  public getUpdateIsAvailable() {
    return this._updateIsAvailable$;
  }

  public setUpdateIsAvailable(value: boolean) {
    return this._updateIsAvailable.next(value);
  }

}

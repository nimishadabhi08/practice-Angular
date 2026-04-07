import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ErrorService {
  private _errorMessage: BehaviorSubject<string>;
  private _errorMessage$: Observable<string>;
  private errorMsg = '';
  constructor() {
    this._errorMessage = new BehaviorSubject<string>('');
    this._errorMessage$ = this._errorMessage.asObservable();
  }

  public getErrorMessage(): Observable<string> {
    return this._errorMessage$;
  }

  public setErrorMessage(error: string): void {
    this._errorMessage.next(error);
  }

  public getErrorMsg() : string {
    return this.errorMsg;
  }

  public setErrorMsg(errorMsg): void {
    this.errorMsg = errorMsg;
  } 
}

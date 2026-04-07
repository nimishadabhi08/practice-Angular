import { ErrorHandler, Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor() { }
  handleError(error: any) {
    this.logError(error);
  }

  private logError(error: any): void {
    if (!navigator.onLine) {
      console.log('[ERROR] No Internet Connection.');
    } else if ((error.rejection && error.rejection.name === 'HttpErrorResponse') || error instanceof HttpErrorResponse) {
      console.log('[HTTP ERROR] ', error);
    } else {
      console.log('[CLIENT ERROR] ', error);
    }
  }

}

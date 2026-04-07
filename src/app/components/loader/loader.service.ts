import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LoaderService {
  loading: boolean;
  loadingChange: Subject<boolean> = new Subject<boolean>();

  constructor() {
    this.loadingChange.subscribe((loading) => {
      this.loading = loading;
    });
  }

  show() {
    this.loadingChange.next(true);
  }

  hide() {
    this.loadingChange.next(false);
  }

  toggle() {
    this.loadingChange.next(!this.loading);
  }

  set(visible: boolean) {
    this.loadingChange.next(visible);
  }
}

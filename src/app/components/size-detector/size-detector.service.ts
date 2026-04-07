import { Injectable } from '@angular/core';
import { Observable, ReplaySubject, Subject } from 'rxjs';
import { distinctUntilChanged } from 'rxjs/operators';
import { ScreenSize } from './screen-size.enum';

@Injectable({
  providedIn: 'root'
})
export class SizeDetectorService {
  get onResize$(): Observable<ScreenSize> {
    return this.resizeSubject.asObservable().pipe(distinctUntilChanged());
  }

  private resizeSubject: ReplaySubject<ScreenSize>;

  constructor() {
    this.resizeSubject = new ReplaySubject();
  }

  onResize(size: ScreenSize) {
    this.resizeSubject.next(size);
  }
}

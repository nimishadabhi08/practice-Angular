import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ExecutedReportService {
  private _report: BehaviorSubject<any>;
  private _report$: Observable<any>;

  constructor() {
    this._report = new BehaviorSubject<any>(null);
    this._report$ = this._report.asObservable();
  }

  public setReport(report: any) {
    this._report.next(report);
  }

  public getReportIfExist(): Observable<any> {
    return this._report$;
  }

}

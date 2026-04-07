import { Injectable } from '@angular/core';
import { AppConfig } from '../app.config';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DateFormat } from '../shared/models/date-format.model';
import { BehaviorSubject } from 'rxjs/internal/BehaviorSubject';
import { Router } from '@angular/router';
import { parseJSON } from 'jquery';

@Injectable({
  providedIn: 'root'
})
export class DateFormatService {
  private readonly GET_DATE_FORMAT_URL: string;
  private _dateFormat: BehaviorSubject<DateFormat>;
  private _dateFormat$: Observable<DateFormat>;

  constructor(
    private _config: AppConfig,
    private _http: HttpClient,
    private router: Router
  ) {
    this.GET_DATE_FORMAT_URL = `${this._config.config.p5apiURL}/api/config/dateformat`;
    this._dateFormat = new BehaviorSubject<DateFormat>({
      DatePickerFormat: 'M/D/YYYY',
      DatePickerFormatV3: 'm/d/yy'
    });

    this._dateFormat$ = this._dateFormat.asObservable();
    if (this.router.url.toLowerCase().indexOf("/public/") < 0 && this.router.url.toLowerCase().indexOf("/permalink/") < 0)
      this.initDateFormat();
  }

  public getDateFormat(): Observable<DateFormat> {
    return this._dateFormat$;
  }

  public initDateFormat(): void {
    const key = this._config.config.settings.cacheKeys.dateFormat;
    if (sessionStorage.getItem(key)) {
      this._dateFormat.next(JSON.parse(sessionStorage.getItem(key)));
    }
    else {
      this._http.get<DateFormat>(this.GET_DATE_FORMAT_URL).subscribe(dateFormat => {
        sessionStorage.setItem(key,JSON.stringify(dateFormat))
        this._dateFormat.next(dateFormat);
      });
    }
  }
}

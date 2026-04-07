import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import * as moment from 'moment';
import { DateFormatService } from '../../../../services/date-format.service';
import { PasswordSection } from './models/passwords-section.model';

@Component({
  selector: 'app-passwords',
  templateUrl: './passwords.component.html',
  styleUrls: ['./passwords.component.scss']
})
export class PasswordsComponent implements OnInit {
  @ViewChild('content', { static: true }) content: ElementRef;
  
  @Input() sections: PasswordSection[];
  @Input() displayFooter: boolean = true;
  @Input() footerImg: string = '';
  @Input() passwordList: any;
  dateFormatForMoment: any;
  constructor(private _dateFormatService: DateFormatService) { }

  ngOnInit(): void {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  displaySection(subSections) {
    if (subSections) {
      var isSubSectionValue = subSections.filter((obj) => (obj.ObjectCredentials && (obj.ObjectCredentials.UserName || obj.ObjectCredentials.UserPassword || obj.ObjectCredentials.TwoFactorCode)));
      if (isSubSectionValue.length>0) {
          return true;
        }
        else {
          return false;
        }
    }
  }

  getDate(date) {
    try {
      if (date)
        return moment(date).format(this.dateFormatForMoment);

      return date;
    }
    catch (e) {
      return "";
    }
  }
}

import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { FormGroup, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { ClausesModel, ClauseItem, RadioOption, User, Group } from '../models/clauses.model';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { RuleEditClauseComponent } from '../edit-clause/edit-clause.component';
import { RuleService } from '../service/rule.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { DateFormatService } from '../../../../../services/date-format.service';

declare let moment: any;

@Component({
  selector: 'security-rule-breach-logs',
  templateUrl: './breachlogs.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RuleBreachLogsComponent implements OnInit {

  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;

  moment = moment;

  length: number = 0;

  public ruleBreachLogs: any = [];
  public paginatedRuleBreachLogs: any[] = [];
  public page: number = 1;
  public numPages: number = 1;
  perPageList: any = [10, 25, 50, 100];
  public itemsPerPage: number = 10;

  logInfoData: any = [];
  logAccessDetails: any = [];

  config: any = {
    paging: true,
    className: ['document-table', 'table-striped', 'table-bordered']
  };

  public name: string;

  @ViewChild('ruleBreachLogsModal', { static: true }) public ruleBreachLogsModal: ModalDirective;
  @ViewChild('ruleBreachLogInfoModal', { static: true }) public ruleBreachLogInfoModal: ModalDirective;

  selectedLog: any = null;

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  constructor(
    private _ruleService: RuleService,
    private _toastr: ToastrService,
    private _dateFormatService: DateFormatService
  ) {

  }

  ngOnInit() {

  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedRuleBreachLogs = this.ruleBreachLogs.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  public changePage(event) {
    this.page = event.page + 1;
    const end = (event.first + +event.rows);
    this.paginatedRuleBreachLogs = this.ruleBreachLogs.slice(event.first, end);
  }

  getDateTimeFormat(callback) {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();

        callback();
      });
  }

  public show(ruleId: number, ruleName: string) {
    this.ruleBreachLogs = [];
    var self = this;
    this.name = ruleName;
    this.getDateTimeFormat(function () {
      self._ruleService.getRulesBreachLogs(ruleId).pipe(
        takeUntil(self._ngUnsubscribe)
      ).subscribe(response => {
        if (response) {
          self.ruleBreachLogs = response;
          self.paginatedRuleBreachLogs = self.handlePaging(self.ruleBreachLogs);

          self.length = parseInt(self.ruleBreachLogs.length);
          self.numPages = (self.length % self.itemsPerPage) == 0
            ? (self.length / self.itemsPerPage)
            : (Math.floor((self.length / self.itemsPerPage)) + 1);

          self.ruleBreachLogsModal.show();
        }
        
      }, error => {
        self._toastr.error('Error while getting logs(s).');
        throw error;
      });
    });
  }

  private handlePaging(originalArray: any[]): any[] {
    const length = originalArray.length;
    this.numPages = (length % this.itemsPerPage) == 0
      ? (length / this.itemsPerPage)
      : (Math.floor((length / this.itemsPerPage)) + 1);

    return originalArray.slice(0, this.itemsPerPage);
  }

  public close() {
    this.ruleBreachLogsModal.hide();
  }

  public getTime(record) {
    if (record.submittime) {
      if (record.RuleTimeZone) {
        return moment(record.submittime).add(record.RuleTimeZone, 'm').toDate();
      }
      else
        return record.submittime;
    }
    else
      return null;
  }

  public getLogInfoTime(record) {
    if (record.SubmitTime) {
      if (record.RuleTimeZone) {
        return moment(record.SubmitTime).add(record.RuleTimeZone, 'm').toDate();
      }
      else
        return record.SubmitTime;
    }
    else
      return null;
  }

  viewLogInfo(log) {
    this.logInfoData = [];
    this.logAccessDetails = [];
    this.selectedLog = log;
    this._ruleService.getLogInformation(log.Id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response) {
        this.logInfoData = response.Logs;
        this.logAccessDetails.push({
          SubmitDate: log.submitdate,
          SubmitTime: log.submittime,
          LogType: log.LogType,
          Host: log.IP,
          ObjectName: log.ObjectName,
          ClientName: log.ClientName
        })
        this.ruleBreachLogInfoModal.show();
      }
      else
        this._toastr.error('Error while getting log info.');
    }, error => {
      this._toastr.error('Error while getting log info.');
      throw error;
    });
  }

  closeLogInfoModal() {
    this.ruleBreachLogInfoModal.hide();
  }
}

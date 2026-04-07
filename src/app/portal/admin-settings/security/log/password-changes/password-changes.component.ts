import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { LogsModel, RadioOption, CompanyRadioOption } from '../models/logs.model';
import { LogsService } from '../service/logs.service';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs/operators';
import { LogListModal } from '../../../components/log-list/log-list.component';
import { DateFormatService } from '../../../../../services/date-format.service';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';
import { TranslateService } from '@ngx-translate/core';
declare let moment: any;

@Component({
  selector: 'app-password-changes',
  templateUrl: './password-changes.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class PasswordChangesComponent implements OnInit {
  moment = moment;
  @ViewChild('logListModal', { static: true }) logListModal: LogListModal;
  private readonly _itemType: string = 'LogsPasswordChanges';
  
  public logsModel: LogsModel;
  public passwordChangesGroup: UntypedFormGroup;
  public userOptions: any[] = [];
  public objectTypeOptions: any[] = [];
  public dateFormatForMoment: string;
  public dateFormatForNg2Datetime: string;

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;

  selectedCompany: any;

  constructor(
    private _fb: UntypedFormBuilder,
    private _logsService: LogsService,
    private _toastr: ToastrService,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
    private sharedService: SharedService,
    private translate: TranslateService
  ) { 
    this.getDateTimeFormat();
    this.getLogs();
  }

  ngOnInit() {
    this.passwordChangesGroup = this._fb.group({
      startDate: [''],
      finishDate: [''],
      objectName: [''],
      user: ['']
    });
  }

  private getLogs() {
    this.loader.show();
    this._logsService.getLogs(this._itemType).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.logsModel = response;
      this.sharedService.setAdminSettingsTitle(response, this.translate.instant('langPasswordAccessLogs'));
      this.userOptions.push({ label: 'Select ', value: '0' })
      this.logsModel.Tabs[0].Users.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.userOptions.push({
          label: item.User,
          value: item.UserID
        });
      });

      this.passwordChangesGroup.patchValue({
        startDate: new Date(),
        finishDate: new Date(),
        user: this.userOptions[0].value
      });

    }, error => {
      this._toastr.error('Error while getting the Logs.');
      throw error;
    });
  }

  public onSubmit() {
    const data = {
      itemType: this._itemType, 
      clientId: this.selectedCompany && this.selectedCompany.clientId ? this.selectedCompany.clientId : 0,
      startDate: this.passwordChangesGroup.value.startDate.getFullYear() + '-' + (this.passwordChangesGroup.value.startDate.getMonth() + 1) + '-' + this.passwordChangesGroup.value.startDate.getDate(),
      endDate: this.passwordChangesGroup.value.finishDate.getFullYear() + '-' + (this.passwordChangesGroup.value.finishDate.getMonth() + 1) + '-' + this.passwordChangesGroup.value.finishDate.getDate(), 
      userName: this.passwordChangesGroup.value.user === '0' ? '' : this.userOptions.find(i => i.value === this.passwordChangesGroup.value.user).label, 
      hostName: this.passwordChangesGroup.value.objectName, 
    };

    this._logsService.generatePasswordChangesLogs(data).subscribe(response => {
      if (response.Success === true) {
        if (response.Logs.length <= 0) {
          this._toastr.warning('No Logs found.');
        } else {
          this.logListModal.show(null, null, null, null, response.Logs);
        }
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while generating Logs.');
      throw error;
    });
  }

  public onClearLogsSubmit(event) {
    const date = event.date.getFullYear() + '-' + (event.date.getMonth() + 1) + '-' + event.date.getDate();
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to clear logs?`;
    this.confirmationMessageHeader = `Clear Logs`;
    this.confirmationId = date;
    this.confirmationType = 'ClearLogs';
    this.objectID = 0;
  }

  public confirmationEvent(value) {
    switch (this.confirmationType) {
      case 'ClearLogs': this.confirmClearLogs(value);
        break;
    }
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  private confirmClearLogs(value) {
    const data = {
      ItemType: this._itemType,
      Data: {
        ClearDate: value
      }
    };

    this._logsService.clearLogsSubscription(data).pipe(
      finalize(() => this.closeConfirmation())
    ).subscribe(response => {
      if (response.Success === true) {
        this._toastr.success(response.Message);
      } else if (response.Success === false) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while clearing the Logs.');
      throw error;
    });
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
      });
  }

}

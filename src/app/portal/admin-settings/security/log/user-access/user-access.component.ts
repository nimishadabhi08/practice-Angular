import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { LogsService } from '../service/logs.service';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs/operators';
import { LogsModel, CompanyRadioOption, ObjectTypeRadioOption, RadioOption } from '../models/logs.model';
import { LogListModal } from '../../../components/log-list/log-list.component';
import { DateFormatService } from '../../../../../services/date-format.service';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';
import { TranslateService } from '@ngx-translate/core';
declare let moment: any;

@Component({
  selector: 'app-user-access',
  templateUrl: './user-access.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class UserAccessComponent implements OnInit {
  moment = moment;
  @ViewChild('logListModal', { static: true }) logListModal: LogListModal;

  private readonly _itemType: string = 'LogsAccess';
  public userAccessLogsModel: LogsModel;

  public userAccessGroup: UntypedFormGroup;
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
    this.userAccessGroup = this._fb.group({
      startDate: [''],
      finishDate: [''],
      user: [''],
      ipAddress: [''],
      objectType: [''],
      title: ['']
    });
  }

  private getLogs() {
    this.loader.show();
    this._logsService.getLogs(this._itemType).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.userAccessLogsModel = response;
      this.sharedService.setAdminSettingsTitle(response, this.translate.instant('langUserAccess'));
      this.userOptions.push({ label: 'Select User', value: '0' })
      this.userAccessLogsModel.Tabs[0].Users.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.userOptions.push({
          label: item.User,
          value: item.UserID
        });
      });
      this.userAccessLogsModel.Tabs[0].ObjectType.Options[0].RadioOptions.forEach((item: ObjectTypeRadioOption) => {
        this.objectTypeOptions.push({
          label: item.Text,
          value: item.Value
        });
      });
 
      this.userAccessGroup.patchValue({
        startDate: new Date(),
        finishDate: new Date(),
        user: this.userOptions[0].value,
        objectType: this.objectTypeOptions[0].value
      });

    }, error => {
      this._toastr.error('Error while getting Logs.');
      throw error;
    });
  }

  public onSubmit() {
    const data = {
      itemType: this._itemType, 
      clientId: this.selectedCompany && this.selectedCompany.clientId ? this.selectedCompany.clientId : 0,
      startDate: this.userAccessGroup.value.startDate.getFullYear() + '-' + (this.userAccessGroup.value.startDate.getMonth() + 1) + '-' + this.userAccessGroup.value.startDate.getDate(),
      endDate: this.userAccessGroup.value.finishDate.getFullYear() + '-' + (this.userAccessGroup.value.finishDate.getMonth() + 1) + '-' + this.userAccessGroup.value.finishDate.getDate(), 
      userName: (this.userAccessGroup.value.user === '0' || !this.userAccessGroup.value.user) ? '' : this.userOptions.find(i => i.value === this.userAccessGroup.value.user).label,
      userid: (this.userAccessGroup.value.user === '0' || !this.userAccessGroup.value.user ) ? 0 : this.userOptions.find(i => i.value === this.userAccessGroup.value.user).value,
      ipAddress: this.userAccessGroup.value.ipAddress, 
      objectType: this.userAccessGroup.value.objectType,
      title: this.userAccessGroup.value.title
    };

    this._logsService.generateLogs(data).subscribe(response => {
      if (response.Success === true) {
        if (response.Logs.length <= 0) {
          this._toastr.warning('No Logs found.');
        } else {
          this.logListModal.show(response.Logs);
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
    this.confirmationMessage = `Are you sure you want to clear the Logs?`;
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
      this._toastr.error('Error while clearing Logs.');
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

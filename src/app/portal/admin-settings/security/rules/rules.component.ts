import { Component, OnInit, ViewEncapsulation, OnDestroy, ViewChild } from '@angular/core';
import { RuleService } from './service/rule.service';
import { finalize, takeUntil, map, flatMap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { RuleModal, PasswordRule, RuleType, RadioOption, TimeZoneRadioOption } from './models/rule-model';
import { Subject, Subscription, timer, empty } from 'rxjs';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { PrimeOption } from '../../../../shared/models/prime-option.model';
import { RuleClausesComponent } from './clauses/clauses.component';
import { RuleBreachLogsComponent } from './breachlogs/breachlogs.component';
import { ClauseItem } from './models/clauses.model';
import { DateFormatService } from '../../../../services/date-format.service';

import Swal from 'sweetalert2'
import { LoaderService } from '../../../../components/loader/loader.service';
import { SharedService } from '../../../../shared/shared.service';

declare let moment: any;


@Component({
  selector: 'app-security-rule',
  templateUrl: './rules.component.html',
  styleUrls: ['./rules.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RuleComponent implements OnInit, OnDestroy {

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild('clausesModal', { static: true }) public clausesModal: RuleClausesComponent;
  @ViewChild('breachLogsModal', { static: true }) public breachLogsModal: RuleBreachLogsComponent;

  public ruleModal: RuleModal;

  public addRuleGroup: UntypedFormGroup;

  public objectID: any;

  RuleId: number = 0;

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';

  public addRuleBoxIsOpen: boolean;

  public isSearchItem: boolean = false;
  public isItemSearch: boolean = false;

  private actionsByElement = new Map<HTMLElement, Subscription>();
  public searchResult: any[] = [];

  get ruleName(): AbstractControl { return this.addRuleGroup.get('ruleName'); }
  get ruleDescription(): AbstractControl { return this.addRuleGroup.get('ruleDescription'); }
  get ruleType(): AbstractControl { return this.addRuleGroup.get('ruleType'); }

  public ruleTypeOptions: PrimeOption[];
  public timeZoneOptions: PrimeOption[] = [];

  

  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;

  moment = moment;

  constructor(
    private _ruleService: RuleService,
    private _toastr: ToastrService,
    private _fb: UntypedFormBuilder,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
    private sharedService : SharedService
  ) {

    this.addRuleGroup = this._fb.group({
      ruleName: ['', [Validators.required, Validators.maxLength(50)]],
      ruleDescription: [''],
      ruleType: [1],
      selectedTimeZone: ['', Validators.required]
    });

    var self = this;
    this.getDateTimeFormat(function () {
      self.getRules();
    });
    
  }

  ngOnInit() {

  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private getRules() {
    this.loader.show();

    this._ruleService.getRules().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.loader.hide();
      this.ruleModal = response;
      this.sharedService.setAdminSettingsTitle(response, "");
      this.ruleTypeOptions = [];
      this.ruleModal.RuleTypes.Options[0].RadioOptions.forEach((item: RadioOption) => {
        this.ruleTypeOptions.push({
          label: item.Text,
          value: item.Value
        });
      });

      this.timeZoneOptions = [];
      this.ruleModal.TimeZones.Options[0].RadioOptions.forEach((item: TimeZoneRadioOption) => {
        this.timeZoneOptions.push({
          label: item.TimeZoneName,
          value: item.TimeZoneID
        });
      });

      if (this.timeZoneOptions.length > 0) {
        this.addRuleGroup.patchValue({
          selectedTimeZone: this.timeZoneOptions[0].value
        });
      }

    }, error => {
      this.loader.hide();
      this._toastr.error('Error while getting security rule(s).');
      throw error;
    });
  }

  public deleteRule(item: any) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete rule ${item.Name}?`;
    this.confirmationMessageHeader = `Delete Rule`;
    this.confirmationId = item.RuleId.toString();
    this.confirmationType = 'DeleteRule';
    this.objectID = item.RuleId;
  }

  public deleteClause(item: ClauseItem) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete selected clause ?`;
    this.confirmationMessageHeader = `Delete Clause`;
    this.confirmationId = item.RuleClauseId.toString();
    this.confirmationType = 'DeleteClause';
    this.objectID = item.RuleClauseId;
  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeleteRule': this.confirmDeleteRule(id);
        break;

      case 'DeleteClause': this.confirmDeleteClause(id);
        break;
    }
  }

  private confirmDeleteRule(id: string) {
    this._ruleService.deleteRule(id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && (response.Success === true || response.Success === "true")) {
        this.ruleModal.RuleList =
          this.ruleModal.RuleList.filter(i => i.RuleId !== Number(id));

        this._toastr.success('Rule deleted successfully');
        this.closeConfirmation();
        this.addRuleBoxIsOpen = false;
      } else {
        this._toastr.error('Error while deleting rule');
      }
    }, error => {
      this._toastr.error('Error while deleting rule');
      throw error;
    });
  }

  private confirmDeleteClause(id: string) {
    this._ruleService.deleteClause(id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && (response.Success === true || response.Success === "true")) {
        this.clausesModal.clausesModel.ClauseList =
          this.clausesModal.clausesModel.ClauseList.filter(item => item.RuleClauseId !== Number(id));
        this._toastr.success('Clause deleted successfully');
        this.closeConfirmation();
      } else {
        this._toastr.error('Error while deleting Clause');
      }
    }, error => {
      this._toastr.error('Error while deleting Clause');
      throw error;
    });
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public openAddRuleBox() {
    this.addRuleBoxIsOpen = true;
  }

  public closeAddRuleBox(value: boolean) {
    if (true)
      this.RuleId = 0;
    this.addRuleBoxIsOpen = !value;

    this.ruleName.reset();
    this.ruleDescription.reset();
    this.RuleId = 0;
  }

  public addRule() {
    if (this.addRuleGroup.invalid) {
      this.addRuleGroup.markAllAsTouched();
      this.addRuleGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        RuleID: this.RuleId,
        Name: this.addRuleGroup.value.ruleName,
        Description: this.addRuleGroup.value.ruleDescription,
        RuleType: this.addRuleGroup.value.ruleType,
        TimeZoneID : this.addRuleGroup.value.selectedTimeZone
      }
    };

    this._ruleService.addRule(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success === true) {
        this._toastr.success(response.Message);
        this.closeAddRuleBox(true);
        this.getRules();
        this.ruleName.reset();
        this.ruleDescription.reset();
        this.RuleId = 0;
      } else {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while adding password access rule.');
      throw error;
    });
  }

  public getClauses(item: PasswordRule) {
    this._ruleService.getClauses(item.RuleId).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response) {
        this.clausesModal.show(item.Name, item.RuleId, item.RuleType, response);
      }
    }, error => {
      this._toastr.error('Error while getting Clauses');
      throw error;
    });
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  public editRule(item: PasswordRule) {
    var self = this;
    this.loader.show();
    setTimeout(function () {
      self.addRuleGroup.patchValue({
        ruleName: item.Name,
        ruleDescription: item.Description,
        ruleType: item.RuleTypeID,
        selectedTimeZone: item.TimeZoneID
      });

      self.RuleId = item.RuleId;
      self.addRuleBoxIsOpen = true;
      self.loader.hide();
    }, 1000);
  }

  public addEditClause(event) {
    if (!event) {
      this._toastr.error('Error while saving Clause');
      console.log('The event cannot be null.');
      return;
    }

    if (event.form.clauseType == 1) {
      if (event.form.accessBefore)
        event.form.accessBefore = moment(event.form.accessBefore).format('MM/DD/YYYY hh:mm:ss A')
      if (event.form.accessBefore)
        event.form.accessAfter = moment(event.form.accessAfter).format('MM/DD/YYYY hh:mm:ss A')
    }
    else {
      event.form.accessAfter = "";
      event.form.accessBefore = "";
    }

    const data = {
      Data: {
        RuleID: event.ruleId,
        RuleClauseID: event.clauseId ? event.clauseId : '0',
        ClauseType: event.form.clauseType,
        ActionType: event.form.actionType,
        NumberOfPasswordAccess: event.form.numberOfPasswordAccess,
        NumberOfCompanyAccess: event.form.numberOfCompanyAccess,
        AccessBefore: event.form.accessBefore,
        AccessAfter: event.form.accessAfter,
        GroupID: event.form.groupID,
        UserID: event.form.userID,
        WithinHours: event.form.withinHours,
        Description: event.form.description,
        NotificationEmail: event.form.notificationEmail,
        UserType: event.form.userType
      }
    };



    this.loader.show();
    this._ruleService.saveClause(data).pipe(
      takeUntil(this._ngUnsubscribe),
      map(response => {
        if (response && response.Success) {
          this._toastr.success(response.Message);
          if (data.Data.RuleClauseID > 0)
            this.clausesModal.closeEditModal();
          return true;
        } else if (response && !response.Success) {
          this._toastr.error(response.Message);
        }
      }),
      flatMap((val) => {
        if (val) {
          return this._ruleService.getClauses(event.ruleId);
        }

        return empty();
      }),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.ClauseList) {
        this.clausesModal.addClauseGroup.reset();
        this.clausesModal.addClauseBoxIsOpen = false;
        this.clausesModal.setUpInputs();
        this.clausesModal.clausesModel.ClauseList = response.ClauseList;
      }
    }, error => {
      this.loader.hide();
      this._toastr.error('Error while adding Rule clause');
      throw error;
    });
  }

  getDateTimeFormat(callback) {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();

        callback();
      });
  }

  getLogs(item) {
    this.breachLogsModal.show(item.RuleId,item.Name);
  }
}

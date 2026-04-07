import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ClauseItem, ClausesModel, RadioOption } from '../models/clauses.model';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { AbstractControl, UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { RuleService } from '../service/rule.service';

declare let moment: any;

@Component({
  selector: 'security-rule-edit-clause',
  templateUrl: './edit-clause.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RuleEditClauseComponent implements OnInit {

  @Output() public editClause: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editClauseModal', { static: true }) public editClauseModal: ModalDirective;

  public clauseItem: ClauseItem;
  public clausesModel: ClausesModel;
  private _ruleId: number = 0;
  public ruleType: string;

  public userOptions: PrimeOption[];
  public userTypeOptions: PrimeOption[];
  public groupOptions: PrimeOption[];
  public actionTypeOptions: PrimeOption[];
  public clauseTypeOptions: PrimeOption[];

  public editClauseGroup: UntypedFormGroup;

  get value(): AbstractControl { return this.editClauseGroup.get('value'); }

  constructor(
    private _fb: UntypedFormBuilder,
    private _ruleService: RuleService
  ) {

    this.editClauseGroup = this._fb.group({
      numberOfPasswordAccess: [''],
      numberOfCompanyAccess: [''],
      actionType: [''],
      clauseType: [''],
      accessBefore: [''],
      accessAfter: [''],
      groupID: [''],
      userID: [''],
      withinHours: [''],
      description: [''],
      userType : [''],
      notificationEmail: ['']
    });
  }

  ngOnInit() {
  }

  public show(
    item: ClauseItem,
    clausesModel: ClausesModel,
    ruleId: number,
    ruleType: string,
    userOptions: PrimeOption[],
    groupOptions: PrimeOption[],
    actionTypeOptions: PrimeOption[],
    clauseTypeOptions: PrimeOption[],
    userTypeOptions: PrimeOption[]) {
    this.reset();

    this.clauseItem = item;
    this.clausesModel = clausesModel;
    this._ruleId = ruleId;
    this.ruleType = ruleType;

    this.userOptions = userOptions;
    this.groupOptions = groupOptions;
    this.actionTypeOptions = actionTypeOptions;
    this.clauseTypeOptions = clauseTypeOptions;
    this.userTypeOptions = userTypeOptions;

    this.editClauseGroup.patchValue({
      actionType: item.ActionTypeID.toString(),
      clauseType: item.ClauseTypeID.toString(),
      numberOfPasswordAccess: item.NumberOfPasswordAccess,
      numberOfCompanyAccess: item.NumberOfCompanyAccess,
      accessBefore: this.getDate(item.AccessBefore),
      accessAfter: this.getDate(item.AccessAfter),
      groupID: item.GroupID,
      userID: item.UserID,
      withinHours: item.WithInHours,
      description: item.Description,
      notificationEmail: item.NotificationEmail,
      userType : item.UserTypeID.toString()
    });

    this.editClauseModal.show();
  }

  private reset() {
    this.editClauseGroup.reset();
    this.clauseItem = null;
    this.clausesModel = null;
    this._ruleId = 0;
    this.ruleType = '';
    this.userOptions = [];
    this.groupOptions = [];
    this.actionTypeOptions = [];
    this.clauseTypeOptions = [];
  }

  public close() {
    this.editClauseModal.hide();
  }

  public onEditClause() {
    if (this.editClauseGroup.invalid) {
      this.editClauseGroup.markAllAsTouched();
      this.editClauseGroup.updateValueAndValidity();
      return;
    }

    this.editClause.emit({
      ruleId: this._ruleId,
      clauseId: this.clauseItem.RuleClauseId,
      form: this.editClauseGroup.value
    });


  }

  closeModal() {
    this.editClauseModal.hide();
  }

  getDate(value) {
    if (value) {
      return new Date(moment(value, "YYYY-MM-DD HH:mm:ss.SS").utc(false));
    }
    else
      return new Date(new Date().setHours(0, 0, 0, 0));
  }
}

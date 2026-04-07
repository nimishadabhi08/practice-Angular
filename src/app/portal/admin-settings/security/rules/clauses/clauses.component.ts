import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { ClausesModel, ClauseItem, RadioOption, User, Group } from '../models/clauses.model';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { RuleEditClauseComponent } from '../edit-clause/edit-clause.component';
import { conforms } from 'lodash';
import { DirectionEnum } from '../../../../../shared/models/enums/direction.enum';
import { RuleService } from '../service/rule.service';
import { finalize, takeUntil } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { Subject, Subscription, timer } from 'rxjs';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';

declare let moment: any;

@Component({
  selector: 'security-rule-clauses',
  templateUrl: './clauses.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RuleClausesComponent implements OnInit {

  public
  moment = moment;

  @Output() public addEditClause: EventEmitter<any> = new EventEmitter<any>();

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  @ViewChild('clausesModal', { static: true }) public clausesModal: ModalDirective;
  @ViewChild('editClauseModal', { static: true }) public editClauseModal: RuleEditClauseComponent;

  actionsByElement = new Map<HTMLElement, Subscription>();

  searchResult = [];
  filterObjectsForView = [];
  debounce: any = null;
  searchValue: any = "";

  public addClauseGroup: UntypedFormGroup;
  public name: string;
  private _ruleId: number;
  public ruleType: string;
  public addClauseBoxIsOpen: boolean;
  public clausesModel: ClausesModel;

  public userOptions: PrimeOption[];
  public userTypeOptions: PrimeOption[];
  public groupOptions: PrimeOption[];
  public actionTypeOptions: PrimeOption[];
  public clauseTypeOptions: PrimeOption[];
  public objectCategory: PrimeOption[];
  public objects: any[];
  get value(): AbstractControl { return this.addClauseGroup.get('value'); }

  public advancedGroup: UntypedFormGroup;
  public criteriaList: any[] = [];
  public criteriaOptions: PrimeOption[];
  public directionEnum = DirectionEnum;

  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';

  deletedIndex: number = 0;

  canShow: boolean = false;
  seachObjectIndex: any;
  constructor(
    private _ruleService: RuleService,
    private _fb: UntypedFormBuilder,
    private toastr: ToastrService,
    private cdr: ChangeDetectorRef,
    private translate: TranslateService,
    private loader: LoaderService,
    private sharedService: SharedService
  ) {

    this.advancedGroup = this._fb.group({});
  }

  ngOnInit() {

  }

  public show(name: string, ruleId: number, ruleType: string, model: ClausesModel) {
    this.reset();

    this.name = name;
    this._ruleId = ruleId;
    this.ruleType = ruleType;
    this.clausesModel = model;

    this.setUpInputs();
    this.criteriaOptions.push({
      label: 'AND',
      value: 'AND'
    },
      {
        label: 'OR',
        value: 'OR'
      });

    this.clausesModal.show();

    this.renderClauses();

    this.canShow = true;

    this.cdr.detectChanges();
  }

  public setUpInputs() {

    this.userTypeOptions = [];
    this.clausesModel.UserType.Options[0].RadioOptions.forEach((item: RadioOption) => {
      this.userTypeOptions.push({
        label: item.Text,
        value: item.Value
      });
    });

    this.userOptions = [];
    this.userOptions.push({
      label: "All Users",
      value: ""
    });

    this.clausesModel.Users.forEach((item: User) => {
      this.userOptions.push({
        label: item.UserFullName,
        value: item.UserID.toString()
      });
    });

    this.groupOptions = [];
    this.groupOptions.push({
      label: "All Groups",
      value: ""
    });
    this.clausesModel.Groups.forEach((item: Group) => {
      this.groupOptions.push({
        label: item.GroupName,
        value: item.GroupID.toString()
      });
    });

    this.actionTypeOptions = [];
    this.clausesModel.ActionType.Options[0].RadioOptions.forEach((item: RadioOption) => {
      this.actionTypeOptions.push({
        label: item.Text,
        value: item.Value
      });
    });

    this.clauseTypeOptions = [];
    this.clausesModel.ClauseType.Options[0].RadioOptions.forEach((item: RadioOption) => {
      this.clauseTypeOptions.push({
        label: item.Text,
        value: item.Value
      });
    });

    this.objectCategory = [];
    this.clausesModel.ObjectCategory.Options[0].RadioOptions.forEach((item: RadioOption) => {
      this.objectCategory.push({
        label: item.Text,
        value: item.Value
      });
    });
  }

  private reset() {
    this.name = '';
    this._ruleId = 0;
    this.ruleType = '';
    this.addClauseBoxIsOpen = false;
    //this.addClauseGroup.reset();
    this.userOptions = [];
    this.groupOptions = [];
    this.actionTypeOptions = [];
    this.clauseTypeOptions = [];
    this.userTypeOptions = [];
    this.criteriaList = [];
    this.criteriaOptions = [];
    this.canShow = false;
    this.advancedGroup = this._fb.group({});
  }

  public close() {
    this.clausesModal.hide();
  }

  public openAddClauseBox() {
    this.addClauseBoxIsOpen = true;
  }

  public closeAddClauseBox(value: boolean) {
    this.addClauseBoxIsOpen = !value;
  }

  //public onAddClause() {
  //  if (this.addClauseGroup.invalid) {
  //    this.addClauseGroup.markAllAsTouched();
  //    this.addClauseGroup.updateValueAndValidity();
  //    return;
  //  }

  //  this.addEditClause.emit({ ruleId: this._ruleId, form: this.addClauseGroup.value });
  //}

  //public onEditClause(event) {
  //  this.addEditClause.emit(event);
  //}

  closeEditModal() {
    this.editClauseModal.closeModal()
  }

  //public openEditClauseModal(item: ClauseItem) {
  //  this.editClauseModal.show(
  //    item,
  //    this.clausesModel,
  //    this._ruleId,
  //    this.ruleType,
  //    this.userOptions,
  //    this.groupOptions,
  //    this.actionTypeOptions,
  //    this.clauseTypeOptions,
  //    this.userTypeOptions);
  //}

  public onDeleteClause(i: number) {
    var clauseId = this.advancedGroup.controls[i].value.clauseId;

    if (i === 0 && clauseId == 0) {
      return;
    }

    this.deletedIndex = i;

    if (clauseId == 0) {
      this.criteriaList.splice(this.deletedIndex, 1);
      this.advancedGroup.removeControl(this.deletedIndex.toString());
      this.advancedGroup.updateValueAndValidity();
      this.cdr.detectChanges();
    }
    else {
      this.deleteClause(this.advancedGroup.controls[i].value.clauseId);
    }
  }

  public deleteClause(RuleClauseId) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete selected clause ?`;
    this.confirmationMessageHeader = `Delete Clause`;
    this.confirmationId = RuleClauseId;
    this.confirmationType = 'DeleteClause';

  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeleteClause': this.confirmDeleteClause(id);
        break;
    }
  }

  private confirmDeleteClause(id: string) {
    this._ruleService.deleteClause(id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && (response.Success === true || response.Success === "true")) {
        this.criteriaList.splice(this.deletedIndex, 1);
        this.advancedGroup.removeControl(this.deletedIndex.toString());
        this.advancedGroup.updateValueAndValidity();
        this.cdr.detectChanges();

        this.toastr.success(this.translate.instant('langClauseDeletedSuccessfully'));
        this.closeConfirmation();
      } else {
        this.toastr.error(this.translate.instant('langClauseDeletingError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langClauseDeletingError'));
      throw error;
    });
  }

  getDate(value) {
    if (value) {
      return new Date(moment(value, "YYYY-MM-DD HH:mm:ss.SS").utc(false));
    }
    else
      return new Date(new Date().setHours(0, 0, 0, 0));
  }

  getwithIn(value) {
    if (value)
      if (value > 1)
        return value + " Hour";
      else
        return value + " Hours";

    return "";
  }

  renderClauses() {
    if (this.clausesModel.ClauseList.length == 0) {
      this.addRuleClause();
    }
    else
      this.clausesModel.ClauseList.forEach((rc, index) => {
        this.addRuleClause(null, rc, index);
      });
  }

  public addRuleClause(criteriaOption?: PrimeOption, rc?: ClauseItem, index?: any): void {
    if (this.advancedGroup.invalid) {
      this.advancedGroup.markAllAsTouched();
      this.advancedGroup.updateValueAndValidity();
      this.toastr.error(this.translate.instant('langVerifyFields'));
      return;
    }

    this.criteriaList.push({
      numberOfPasswordAccess: "",
      objectList: (rc && rc.ObjectCategory) ? this.getObject(rc, index) : []
    });

    if (rc) {
      const group = this._fb.group({
        clauseId: rc.RuleClauseId,
        actionType: rc.ActionTypeID,
        clauseType: rc.ClauseTypeID,
        numberOfPasswordAccess: rc.NumberOfPasswordAccess,
        numberOfCompanyAccess: rc.NumberOfCompanyAccess,
        accessBefore: this.getDate(rc.AccessBefore),
        accessAfter: this.getDate(rc.AccessAfter),
        groupID: rc.GroupID?.toString(),
        userID: rc.UserID?.toString(),
        withinHours: rc.WithInHours,
        description: rc.Description,
        notificationEmail: rc.NotificationEmail,
        userType: rc.UserTypeID,
        criteriaOption: [rc ? rc.CriteriaAndOr : criteriaOption ? criteriaOption.value : ''],
        ObjectCategory: rc.ObjectCategory,
        ObjectID: rc.ObjectID,
        searchValue: rc.ObjectName ? rc.ObjectName:''
      });

      // this.searchValue = rc.ObjectName;

      this.advancedGroup.addControl((this.criteriaList.length - 1).toString(), group);
    }
    else {
      const group = this._fb.group({
        clauseId: 0,
        numberOfPasswordAccess: '',
        numberOfCompanyAccess: '',
        actionType: ['1'],
        clauseType: ['1'],
        accessBefore: [new Date(new Date().setHours(0, 0, 0, 0))],
        accessAfter: [new Date(new Date().setHours(0, 0, 0, 0))],
        groupID: '',
        userID: '',
        withinHours: '',
        description: '',
        userType: ['3'],
        notificationEmail: [''],
        criteriaOption: [rc ? rc.CriteriaAndOr : criteriaOption ? criteriaOption.value : ''],
        ObjectCategory: null,
        ObjectID: 0,
        searchValue:''
      });

      this.advancedGroup.addControl((this.criteriaList.length - 1).toString(), group);

      this.searchValue = "";
    }
  }

  private getRuleClauseData(): any[] {
    const result = [];

    for (const field in this.advancedGroup.controls) {
      const control = this.advancedGroup.get(field);

      var ruleClause = JSON.parse(JSON.stringify(control.value));

      if (ruleClause.clauseType == 1) {
        if (ruleClause.accessBefore)
          ruleClause.accessBefore = moment(ruleClause.accessBefore).format('MM/DD/YYYY hh:mm:ss A')
        if (ruleClause.accessBefore)
          ruleClause.accessAfter = moment(ruleClause.accessAfter).format('MM/DD/YYYY hh:mm:ss A')
      }
      else {
        ruleClause.accessAfter = "";
        ruleClause.accessBefore = "";
      }

      result.push({
        RuleId: this._ruleId,
        RuleClauseId: ruleClause.clauseId,
        ClauseType: ruleClause.clauseType,
        ActionType: ruleClause.actionType,
        NumberOfPasswordAccess: ruleClause.numberOfPasswordAccess,
        NumberOfCompanyAccess: ruleClause.numberOfCompanyAccess,
        AccessBefore: ruleClause.accessBefore,
        AccessAfter: ruleClause.accessAfter,
        GroupID: ruleClause.groupID,
        UserID: ruleClause.userID,
        WithinHours: ruleClause.withinHours,
        Description: ruleClause.description,
        NotificationEmail: ruleClause.notificationEmail,
        UserType: ruleClause.userType,
        CriteriaAndOr: Number(field) === 0 ? 'AND' : control.value.criteriaOption,
        ObjectCategory: ruleClause.ObjectCategory,
        ObjectID: ruleClause.ObjectID
      });
    }

    return result;
  }

  onSubmit() {
    if (this.advancedGroup.invalid) {
      this.advancedGroup.markAllAsTouched();
      this.advancedGroup.updateValueAndValidity();
      this.toastr.error(this.translate.instant('langVerifyFields'));
      return;
    }

    const data = {
      Data: {
        Clauses: this.getRuleClauseData()
      }
    };

    this.loader.show();
    this._ruleService.saveClause(data).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Success) {
        this.toastr.success(response.Message);
        this.close();
        return true;
      } else if (response && !response.Success) {
        this.toastr.error(response.Message);
      }

    }, error => {
      this.toastr.error(this.translate.instant('langAddingRuleClauseError'));
      throw error;
    });
  }

  public changeCondition(option: PrimeOption, index: number) {
    this.advancedGroup.controls[index].patchValue({
      criteriaOption: option.value
    });
  }

  public movePosition(i: number, direction: DirectionEnum) {
    const keys = Object.keys(this.advancedGroup.controls);

    if (direction === DirectionEnum.Previous && i === 0
      || (direction === DirectionEnum.Next && i === Number(keys[keys.length - 1]))) {
      return;
    }



    const desiredPosition: number = direction === DirectionEnum.Previous ? i - 1 : i + 1;

    var ruleClause = JSON.parse(JSON.stringify(this.advancedGroup.controls[desiredPosition].value));

    const desiredGroupCopy = {
      RuleClauseID: ruleClause.clauseId,
      ClauseType: ruleClause.clauseType,
      ActionType: ruleClause.actionType,
      NumberOfPasswordAccess: ruleClause.numberOfPasswordAccess,
      NumberOfCompanyAccess: ruleClause.numberOfCompanyAccess,
      AccessBefore: ruleClause.accessBefore,
      AccessAfter: ruleClause.accessAfter,
      GroupID: ruleClause.groupID,
      UserID: ruleClause.userID,
      WithinHours: ruleClause.withinHours,
      Description: ruleClause.description,
      NotificationEmail: ruleClause.notificationEmail,
      UserType: ruleClause.userType
    };

    ruleClause = JSON.parse(JSON.stringify(this.advancedGroup.controls[i].value));

    this.advancedGroup.controls[desiredPosition].patchValue({
      RuleClauseID: ruleClause.clauseId,
      ClauseType: ruleClause.clauseType,
      ActionType: ruleClause.actionType,
      NumberOfPasswordAccess: ruleClause.numberOfPasswordAccess,
      NumberOfCompanyAccess: ruleClause.numberOfCompanyAccess,
      AccessBefore: ruleClause.accessBefore,
      AccessAfter: ruleClause.accessAfter,
      GroupID: ruleClause.groupID,
      UserID: ruleClause.userID,
      WithinHours: ruleClause.withinHours,
      Description: ruleClause.description,
      NotificationEmail: ruleClause.notificationEmail,
      UserType: ruleClause.userType
    });


    this.advancedGroup.controls[i].patchValue({
      RuleClauseID: desiredGroupCopy.RuleClauseID,
      ClauseType: desiredGroupCopy.ClauseType,
      ActionType: desiredGroupCopy.ActionType,
      NumberOfPasswordAccess: desiredGroupCopy.NumberOfPasswordAccess,
      NumberOfCompanyAccess: desiredGroupCopy.NumberOfCompanyAccess,
      AccessBefore: desiredGroupCopy.AccessBefore,
      AccessAfter: desiredGroupCopy.AccessAfter,
      GroupID: desiredGroupCopy.GroupID,
      UserID: desiredGroupCopy.UserID,
      WithinHours: desiredGroupCopy.WithinHours,
      Description: ruleClause.description,
      NotificationEmail: desiredGroupCopy.NotificationEmail,
      UserType: desiredGroupCopy.UserType
    });

  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  async getObject(rc, index) {
    if (rc && rc['ObjectCategory']) {
      var response = await this.sharedService.search(rc['ObjectCategory'], null).toPromise();
      if (response) {
        var objects = [];
        response.forEach((item: any) => {
          objects.push({
            label: item.name,
            value: item.id
          });
        });
        this.criteriaList[index].objectList = objects;
      }
    }
  }
  async getObjectOnCategoryChange(event, index) {
    var response = await this.sharedService.search(event.value, null).toPromise();
    if (response) {
      var objects = [];
      response.forEach((item: any) => {
        objects.push({
          label: item.name,
          value: item.id
        });
      });
      this.criteriaList[index].objectList = objects;
    }
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(1000).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  searchAllObjects(objectType, index) {
    this.seachObjectIndex = index;
    this.sharedService.search(this.advancedGroup.controls[index].get('searchValue').value, null, objectType).subscribe(response => {
      if (response) {
        this.searchResult = response;
      }
    }, error => {
      console.log('error', error);
    });
  }

  selectObject(data, index) {

    this.advancedGroup.controls[index].patchValue({
      ObjectID: data.id,
      searchValue: data.caption
    });

    this.searchResult = [];
    this.seachObjectIndex = '';
  }
}

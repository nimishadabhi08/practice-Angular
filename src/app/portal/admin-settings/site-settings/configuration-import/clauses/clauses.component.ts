import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { ClausesModel, ClauseItem, RadioOption } from '../models/clauses.model';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { EditClauseComponent } from '../edit-clause/edit-clause.component';

@Component({
  selector: 'clauses',
  templateUrl: './clauses.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ClausesComponent implements OnInit {
  @Output() public deleteClause: EventEmitter<ClauseItem> = new EventEmitter<ClauseItem>();
  @Output() public addEditClause: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('clausesModal', { static: true }) public clausesModal: ModalDirective;
  @ViewChild('editClauseModal', { static: true }) public editClauseModal: EditClauseComponent;
  public addClauseGroup: UntypedFormGroup;
  public name: string;
  private _ruleId: number;
  public ruleType: string;
  public addClauseBoxIsOpen: boolean;
  public clausesModel: ClausesModel;
  public typeOptions: PrimeOption[];
  public conditionOptions: PrimeOption[];
  public valueTypeOptions: PrimeOption[];

  get value(): AbstractControl { return this.addClauseGroup.get('value'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) {
    this.addClauseGroup = this._fb.group({
      type: [''],
      condition: [''],
      valueType: [''],
      value: ['', [Validators.maxLength(100)]],
      required: [false]
    });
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

    this.clausesModal.show();
  }

  public setUpInputs() {
    this.clausesModel.Type.Options[0].RadioOptions.forEach((item: RadioOption) => {
      this.typeOptions.push({
        label: item.Text,
        value: item.Value
      });
    });

    this.clausesModel.Condition.Options[0].RadioOptions.forEach((item: RadioOption) => {
      this.conditionOptions.push({
        label: item.Text,
        value: item.Value
      });
    });

    this.clausesModel.ClauseValueType.Options[0].RadioOptions.forEach((item: RadioOption) => {
      this.valueTypeOptions.push({
        label: item.Text,
        value: item.Value
      });
    });

    this.addClauseGroup.patchValue({
      type: this.typeOptions[0].value,
      condition: this.conditionOptions[0].value,
      valueType: this.valueTypeOptions[0].value,
      value: '',
      required: false
    });
  }

  private reset() {
    this.name = '';
    this._ruleId = 0;
    this.ruleType = '';
    this.addClauseBoxIsOpen = false;
    this.addClauseGroup.reset();
    this.typeOptions = [];
    this.conditionOptions = [];
    this.valueTypeOptions = [];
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

  public onAddClause() {
    if (this.addClauseGroup.invalid) {
      this.addClauseGroup.markAllAsTouched();
      this.addClauseGroup.updateValueAndValidity();
      return;
    }

    this.addEditClause.emit({ ruleId: this._ruleId, form: this.addClauseGroup.value });
  }

  public onEditClause(event) {
    this.addEditClause.emit(event);
  }

  public openEditClauseModal(item: ClauseItem) {
    this.editClauseModal.show(
      item,
      this.clausesModel,
      this._ruleId,
      this.ruleType,
      this.typeOptions,
      this.conditionOptions,
      this.valueTypeOptions);
  }

  public onDeleteClause(item: ClauseItem) {
    this.deleteClause.emit(item);
  }

}

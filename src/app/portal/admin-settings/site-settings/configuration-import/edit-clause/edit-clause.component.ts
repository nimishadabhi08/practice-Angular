import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ClauseItem, ClausesModel, RadioOption } from '../models/clauses.model';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { AbstractControl, UntypedFormGroup, UntypedFormBuilder, Validators } from '@angular/forms';
import { ConfigurationImportService } from '../service/configuration-import.service';

@Component({
  selector: 'edit-clause',
  templateUrl: './edit-clause.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class EditClauseComponent implements OnInit {
  @Output() public editClause: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('editClauseModal', { static: true }) public editClauseModal: ModalDirective;
  public clauseItem: ClauseItem;
  public clausesModel: ClausesModel;
  private _ruleId: number;
  public ruleType: string;
  public typeOptions: PrimeOption[];
  public conditionOptions: PrimeOption[];
  public valueTypeOptions: PrimeOption[];

  public editClauseGroup: UntypedFormGroup;

  get value(): AbstractControl { return this.editClauseGroup.get('value'); }

  constructor(
    private _fb: UntypedFormBuilder,
    private _configurationImportService: ConfigurationImportService
  ) { 
    this.editClauseGroup = this._fb.group({
      type: [''],
      condition: [''],
      valueType: [''],
      value: ['', [Validators.maxLength(100)]],
      required: [false]
    });
  }

  ngOnInit() {
  }

  public show(
    item: ClauseItem,
    clausesModel: ClausesModel,
    ruleId: number,
    ruleType: string,
    typeOptions: PrimeOption[],
    conditionOptions: PrimeOption[],
    valueTypeOptions: PrimeOption[]) {
    this.reset();

    this.clauseItem = item;
    this.clausesModel = clausesModel;
    this._ruleId = ruleId;
    this.ruleType = ruleType;
    this.typeOptions = typeOptions;
    this.conditionOptions = conditionOptions;
    this.valueTypeOptions = valueTypeOptions;

    this.editClauseGroup.patchValue({
      type: item.Type,
      condition: item.Condition,
      valueType: '',
      value: item.Value,
      required: item.Required === 'Yes' ? true : false
    });    

    // Check if the item has a value type
    if (this.ruleType === 'Dynamic') {
      for (let i = 0; i < this.clausesModel.ClauseValueType.Options[0].RadioOptions.length; i++) {
        const option = this.clausesModel.ClauseValueType.Options[0].RadioOptions[i];
        if (item.Value.includes(option.Value)) {
          const valueWithoutType = item.Value.slice(option.Value.length, item.Value.length);

          this.editClauseGroup.patchValue({
            valueType: option.Value,
            value: valueWithoutType
          });

          break;
        }
      }
    }

    this.editClauseModal.show();
  }

  private reset() {
    this.editClauseGroup.reset();
    this.clauseItem = null;
    this.clausesModel = null;
    this._ruleId = 0;
    this.ruleType = '';
    this.typeOptions = [];
    this.conditionOptions = [];
    this.valueTypeOptions = [];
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

    this.editClause.emit({ ruleId: this._ruleId, clauseId: this.clauseItem.ClauseID, form: this.editClauseGroup.value});
    this.editClauseModal.hide();
  }

}

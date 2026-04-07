import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { MappingRule } from '../models/device-type-mappings.model';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { PrimeOption } from '../../../../../../shared/models/prime-option.model';

@Component({
  selector: 'edit-vsa-device-type-mapping-modal',
  templateUrl: './edit-vsa-device-type-mapping.component.html',
  styleUrls: ['./edit-vsa-device-type-mapping.component.scss']
})
export class EditVsaDeviceTypeMappingComponent implements OnInit {
  private _mappingRuleId: number;
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  @Output() save: EventEmitter<any> = new EventEmitter<any>();
  public form: UntypedFormGroup;
  public foreignFieldOptions: PrimeOption[] = [];
  public filterOptions: PrimeOption[] = [];
  public deviceTypeOptions: PrimeOption[] = [];

  get value(): AbstractControl { return this.form.get('value'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) { 
    this.form = this._fb.group({
      foreignField: [''],
      filter: [''],
      value: ['', [Validators.required]],
      deviceTypes: ['']
    });
  }

  ngOnInit() {
  }

  public show(item: MappingRule, foreignFieldOptions: PrimeOption[], filterOptions: PrimeOption[], deviceTypeOptions: PrimeOption[]) {
    this._mappingRuleId = item.MappingRuleID;

    this.foreignFieldOptions = [...foreignFieldOptions];
    this.filterOptions = [...filterOptions];
    this.deviceTypeOptions = [...deviceTypeOptions];

    this.form.patchValue({
      foreignField: item.ForeignField.toString(),
      filter: item.FilterType.toString(),
      value: item.FilterValue.toString(),
      deviceTypes: item.DeviceTypeID.toString()
    });

    this.modal.show();
  }

  public close() {
    this.modal.hide();
  }

  public saveAndClose() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.form.updateValueAndValidity();
      return;
    }

    this.save.emit({mappingRuleId: this._mappingRuleId, form: this.form.value});
  }

}

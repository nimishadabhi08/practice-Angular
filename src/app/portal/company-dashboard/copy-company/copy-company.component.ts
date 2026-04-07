import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';

@Component({
  selector: 'copy-company',
  templateUrl: './copy-company.component.html',
  styleUrls: ['./copy-company.component.scss']
})
export class CopyCompanyComponent implements OnInit {
  @ViewChild('copyCompanyModal', { static: true }) public copyCompanyModal: ModalDirective;
  @Output() copyEvent: EventEmitter<string> = new EventEmitter<string>();
  public header: string;
  public description: string;
  public form: UntypedFormGroup;
  get newCompanyName(): AbstractControl { return this.form.get('newCompanyName'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) {
    this.form = this._fb.group({
      newCompanyName: ['']
    });
  }

  ngOnInit() {
  }

  public show(header: string, description: string) {
    this.form.reset();

    this.header = header;
    this.description = description;

    this.newCompanyName.setValidators([Validators.required]);
    this.newCompanyName.updateValueAndValidity();
    this.copyCompanyModal.show();
  }

  public close() {
    this.copyCompanyModal.hide();
  }

  public copy() {
    if (!this.form.valid) {
      this.newCompanyName.markAsTouched();
      this.newCompanyName.updateValueAndValidity();
      return;
    }

    this.copyEvent.emit(this.newCompanyName.value);
  }

}

import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { UntypedFormGroup, UntypedFormControl, Validators } from '@angular/forms';
import { EditAreaBase } from '../../classes/edit-area-base';
import { EditAreaBaseI } from '../../interfaces/EditAreaBaseI';

@Component({
  selector: 'app-text-area-edit',
  templateUrl: './text-area-edit.component.html',
  styleUrls: ['./text-area-edit.component.scss']
})
export class TextAreaEditComponent extends EditAreaBase implements OnInit, EditAreaBaseI {

  public form = new UntypedFormGroup({
    value: new UntypedFormControl('', [Validators.required, Validators.min(3)])
  });

  @ViewChild('textArea') textArea: ElementRef;

  constructor() {
    super();
  }

  ngOnInit() {
  }

  postEnableAction() {
    this.textArea.nativeElement.focus();
  }

  setFormValue(value: string) {
    this.form.controls.value.setValue(value);
  }

}

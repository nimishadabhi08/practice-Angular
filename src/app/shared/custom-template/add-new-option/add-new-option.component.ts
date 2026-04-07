import { Component, ElementRef, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Field } from '../../models/custom-template.model';

@Component({
  selector: 'add-new-option',
  templateUrl: './add-new-option.component.html',
  styleUrls: ['./add-new-option.component.scss']
})
export class AddNewOptionComponent implements OnInit {
  @ViewChild('addNewOption', { static: true }) public modal: ModalDirective;
  @ViewChild('valueInput', { static: true }) public valueInput: ElementRef;

  @Output() save = new EventEmitter();
  @Output() closeModel = new EventEmitter();
  value: string;
  field: Field;

  constructor() { }

  ngOnInit() {
    this.modal.onShown.subscribe(() => {
      this.valueInput.nativeElement.focus();
    })
  }

  show(field: Field) {
    this.value = '';
    this.field = field;
    
    this.modal.show();
  }

  close() {
    const updatedField = {
      ...this.field,
      OtherValue: this.value
    };
    this.closeModel.emit(updatedField);
    this.modal.hide();
  }

  onSave() {
    const updatedField = {
      ...this.field,
      OtherValue: this.value
    };
    
    this.save.emit(updatedField);
  }
}

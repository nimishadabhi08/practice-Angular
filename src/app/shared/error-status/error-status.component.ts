import { Component, ViewChild, EventEmitter, Output } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  selector: 'error-status',
  templateUrl: './error-status.template.html',
})

export class ErrorStatusComponent {

  errorMessage: string = '';
  @ViewChild('confirmActiveModal', { static: true }) public confirmActiveModal: ModalDirective;
  @Output() modalSave: EventEmitter<number> = new EventEmitter<number>();

  constructor() {
  }

  show() {
    this.errorMessage = localStorage.getItem('errorMessage');
    this.confirmActiveModal.show();
  }

  close() {
    localStorage.removeItem('errorMessage');
    this.confirmActiveModal.hide();
  }
}

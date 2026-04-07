import { Component, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { PasswordStrengthDataModel } from '../models/password-strength.model';

@Component({
  selector: 'check-password-modal',
  templateUrl: './check-password-modal.component.html',
})

export class CheckPasswordModalComponent {
  @ViewChild('checkPasswordModal', { static: true }) public modal: ModalDirective;
  @Output() run: EventEmitter<any> = new EventEmitter<any>();

  passwordPolicy: PasswordStrengthDataModel = {
    CredentialType: '',
    CredentialID: 0,
    MinLen: 8,
    UpperCase: true,
    LowerCase: true,
    SpecialChar: true,
    Numeric: true,
  };

  constructor() {
  }

  show() {
    this.modal.show();
  }

  close() {
    this.modal.hide();
  }

  runCheck() {
    this.run.emit(this.passwordPolicy);
  }
}

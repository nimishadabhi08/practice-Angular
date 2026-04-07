import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { SpellPassword } from '../../models/my-password-list/spell-password.model';

@Component({
  selector: 'view-credential',
  templateUrl: './view-credential.component.html',
  styleUrls: ['./view-credential.component.scss']
})
export class ViewCredentialComponent implements OnInit {
  private _usernameKey: string;
  private _passwordKey: string;
  @ViewChild('viewCredentialModal', { static: true }) public viewCredentialModal: ModalDirective;
  @Output() public getSpellUserNameEvent: EventEmitter<string> = new EventEmitter<string>();
  @Output() public getSpellPasswordEvent: EventEmitter<string> = new EventEmitter<string>();
  public userName: string;
  public password: string;
  public spellUserName: boolean = false;
  public spellUserPassword: boolean = false;
  public userSpelling: SpellPassword;
  public passwordSpelling: SpellPassword;

  constructor() { }

  ngOnInit() {
  }

  public show(username: string, password: string, usernameKey: string, passwordKey: string) {
    this.userName = username;
    this.password = password;
    this._usernameKey = usernameKey;
    this._passwordKey = passwordKey;

    this.viewCredentialModal.show();
  }

  public close() {
    this.viewCredentialModal.hide();
  }

  public getSpellUserName() {
    this.getSpellUserNameEvent.emit(this._usernameKey);
  }

  public getSpellPassword() {
    this.getSpellPasswordEvent.emit(this._passwordKey);
  }
}

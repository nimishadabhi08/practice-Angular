import { Component, OnInit } from '@angular/core';
import { KEYS } from '../../../services/keys';

@Component({
  selector: 'portal-add-base',
  template: ``,
})
export class PortalAddBaseComponent implements OnInit {
  public currentUser: any = null;
  public submitting: boolean = false;
  public agreementNameLength: boolean = false;
  public accountNameLength: boolean = false;
  public configNameLength: boolean = false;
  public deviceNameLength: boolean = false;
  public documentNameLength: boolean = false;
  public kbNameLength: boolean = false;
  public companyNameLength: boolean = false;

  constructor() { }

  ngOnInit(): void {
    try {
      const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER);
      const parsedUser = JSON.parse(currentUserStr);
      this.currentUser = parsedUser;
    }
    catch (err) {
      console.error(err);
    }
  }

  /**
   * Checks if the login data contains permission for adding types.
   * @returns true if is allowed, false otherwise.
   */
  public allowAddingTypes(): boolean {
    let allow = false;

    if (this.currentUser && this.currentUser.GeneralDisabledFeatures && this.currentUser.GeneralDisabledFeatures.includes('AllowAddTypes')) {
      allow = true;
    }

    return allow;
  }

  public checkLength(type, field) {
    switch (type) {
      case 'agreementname':
        if (field.length == 100) {
          this.agreementNameLength = true;
        } else {
          this.agreementNameLength = false;
        }
        break;
      case 'accountname':
        if (field.length == 100) {
          this.accountNameLength = true;
        } else {
          this.accountNameLength = false;
        }
        break;
      case 'configName':
        if (field.length == 100) {
          this.configNameLength = true;
        } else {
          this.configNameLength = false;
        }
        break;
      case 'devicename':
        if (field.length == 255) {
          this.deviceNameLength = true;
        } else {
          this.deviceNameLength = false;
        }
        break;
      case 'documentName':
        if (field.length == 500) {
          this.documentNameLength = true;
        } else {
          this.documentNameLength = false;
        }
        break;
      case 'kbName':
        if (field.length == 500) {
          this.kbNameLength = true;
        } else {
          this.kbNameLength = false;
        }
        break;
      case 'companyName':
        if (field.length == 100) {
          this.companyNameLength = true;
        } else {
          this.companyNameLength = false;
        }
        break;
    }
  }

  checkFieldValid(value) {
    return /^\s*$/.test(value);
  }

}

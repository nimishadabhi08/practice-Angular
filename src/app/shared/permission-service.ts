import {Injectable} from '@angular/core';
import {UserInfoStateService} from '../core/servies/state/user-info-state.service';
import { UserModel } from '../feature-modules/my-portal/models/user.model';

@Injectable({providedIn: 'root'})
export class PermissionService {

  get hasEditPermissions(): boolean {
    return this._hasEditPermissions;
  }

  set hasEditPermissions(value: boolean) {
    this._hasEditPermissions = value;
  }

  get hasDeletePermissions(): boolean {
    return this._hasDeletePermissions;
  }

  set hasDeletePermissions(value: boolean) {
    this._hasDeletePermissions = value;
  }

  private _hasDeletePermissions: boolean;
  private _hasEditPermissions: boolean;

  constructor(private userInfoStateService: UserInfoStateService) {
    this.userInfoStateService.userData$.subscribe((result: UserModel) => {
      if ((result.AccessLevel === 100 && result.delpermissions) ||
        (result.GeneralDisabledFeatures && result.GeneralDisabledFeatures.indexOf('AllowMassDelete') !== -1 && result.delpermissions)) {
        this._hasDeletePermissions = true;
      } else {
        this._hasDeletePermissions = false;
      }
      if (result && result.editpermissions) {
        this._hasEditPermissions = true;
      } else {
        this._hasEditPermissions = false;
      }
    });
  }
}

import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { UserModel } from './../../../feature-modules/my-portal/models/user.model';
import { LocalStoreManager } from './../../../services/local-store-manager.service';
import { KEYS } from './../../../services/keys';

@Injectable({
  providedIn: 'root'
})
export class UserInfoStateService {

  public userData$ = new BehaviorSubject<UserModel>(null);

  constructor(
    private storageManager: LocalStoreManager
  ) {
    this._loadSavedUserData();

  }

  private _loadSavedUserData() {
    const savedData: UserModel = this.storageManager.getDataObject(KEYS.CURRENT_USER);
    this.userData$.next(savedData);

  }

}

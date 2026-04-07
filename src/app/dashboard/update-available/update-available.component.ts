import { Component, OnInit, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../services/keys';
import { LocalStoreManager } from '../../services/local-store-manager.service';

@Component({
  selector: 'update-available',
  templateUrl: './update-available.component.html',
  styleUrls: ['./update-available.component.scss']
})
export class UpdateAvailableComponent implements OnInit {
  @ViewChild('updateAvailableModal', { static: true }) public modal: ModalDirective;

  constructor(protected storageManager: LocalStoreManager) { }

  ngOnInit() {
    var currentUser = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (currentUser && this.shouldDisplayUpdateMessageWarning(currentUser)) {
      if (currentUser.hasOwnProperty("updateIsAvailable") && currentUser.updateIsAvailable === true &&
        currentUser.hasOwnProperty("AccessLevel") && currentUser.AccessLevel === 100 ) {
        if (currentUser.UserVersion < currentUser.VersionMinor) {
          setTimeout(() => {
            this.setMessageDisplayLocalStorage(currentUser);
            this.show();
          }, 2000); //any millisecond
        }
      }
    }
  }

  shouldDisplayUpdateMessageWarning(data): boolean {
    const displayMessageWasViewedAt = JSON.parse(localStorage.getItem("UpdateMessage_" + data.UserID));
    if (!displayMessageWasViewedAt) {
      return true;
    }
    const displayMessagesWasViewedAt = new Date(displayMessageWasViewedAt.timestamp);

    const now = new Date();
    const diffTime = now.valueOf() - displayMessagesWasViewedAt.valueOf();
    const diffInHours = diffTime / 1000 / 60 / 60;

    if (diffInHours > 24) {
      return true;
    }
    return false;
  }

  setMessageDisplayLocalStorage(data) {
    const object = { timestamp: new Date() };
    localStorage.setItem("UpdateMessage_" + data.UserID, JSON.stringify(object));
  }

  public show(): void {
    this.modal.show();
  }

  public close(): void {
    this.modal.hide();
  }

}

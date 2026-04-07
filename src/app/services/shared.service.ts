import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { GlobalConstants } from '../core/helpers/global-constants';

@Injectable()
export class SharedServiceForEditor {

  private messageSource = new Subject<any>();
  receiveEditorFullScreen = this.messageSource.asObservable();
  executeCount = 0;
  constructor() { }

  sendEditorFullScreenMessage(message: any) {
    GlobalConstants.receivedEditorFullScreenCommand = false;
    this.messageSource.next({
      command: "fullScreen",
      executeCount : this.executeCount
    })
  }

  updateExecuteCount() {
    this.executeCount = this.executeCount + 1;
  }

}

import { Component, OnInit, Input, OnDestroy } from '@angular/core';
import { ImportType } from '../../models/import-type';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { PortalModalStateService } from '../../services/portal-modal-state.service';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-portal-import',
  templateUrl: './portal-import.component.html',
  styleUrls: ['./portal-import.component.scss']
})
export class PortalImportComponent implements OnInit, OnDestroy {
  @Input() type: ImportType;

  successfulImport$: BehaviorSubject<boolean>;

  constructor(
    private _modalRef: BsModalRef,
    private _portalModalStateService: PortalModalStateService,
  ) {
    this.successfulImport$ = _portalModalStateService.successfulImport$;
  }

  ngOnInit() {
    if (this.type && this.type.Type) {
      localStorage.setItem('type', this.type.Type);      
    }
  }

  ngOnDestroy() {
    localStorage.removeItem('type');
  }

  closeModal() {
    this._modalRef.hide();
    this._portalModalStateService.popupStep$.next(0);
    this.successfulImport$.next(false);
  }

  getHelpLink() {
    if (this.type && this.type.Type) {
      switch (this.type.Type) {
        case 'ADCredentials':
          return 'http://kb.siportal.com/?U=GEslGGwN';
        default:
          return 'https://kb.siportal.com/?U=15694378939931';
      }
    }

    return 'https://kb.siportal.com/?U=15694378939931';
  }
}

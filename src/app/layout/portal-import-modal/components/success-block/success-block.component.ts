import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { SidebarService } from '../../../../../app/layout/sidebar/sidebar.service'
import { PortalModalStateService } from '../../services/portal-modal-state.service';

@Component({
  selector: 'app-success-block',
  templateUrl: './success-block.component.html',
  styleUrls: ['./success-block.component.scss']
})
export class SuccessBlockComponent implements OnInit {
  @Output() refreshMenu: EventEmitter<any> = new EventEmitter();
  constructor(
    private _modalRef: BsModalRef,
    private _portalModalStateService: PortalModalStateService,
    private sidebarService: SidebarService
  ) { }

  ngOnInit() {

  }

  closeAlert() {
    this.sidebarService.manualUpdate.next(true);
    this.refreshMenu.emit();
    this._portalModalStateService.popupStep$.next(0);
    this._portalModalStateService.successfulImport$.next(false);
    this._modalRef.hide();
  }

}

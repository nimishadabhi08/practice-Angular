import { Component, Input, ViewChild, EventEmitter, Output } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../shared.service';

@Component({
  selector: 'confim-active-inactive',
  templateUrl: './confim-active-inactive.template.html',
})

export class ConfirmActiveComponent {
  router: Router;
  file: any = {
    InOutNotes: ''
  };
  clientId;
  itemId;

  @ViewChild('confirmActiveModal', { static: true }) public confirmActiveModal: ModalDirective;
  @Output() modalSave: EventEmitter<number> = new EventEmitter<number>();

  constructor(router: Router, public sharedService: SharedService, 
    private toastr: ToastrService,private translate: TranslateService) {
    this.router = router;
  }

  show(file, clientId, itemId) {
    this.clientId = clientId;
    this.file = file;
    this.file.InOutNotes = '';
    this.itemId = itemId;
    this.confirmActiveModal.show();
  }

  close() {
    this.confirmActiveModal.hide();
  }

  updateReason(file) {
    const status = file.InOut ? 1 : 0;
    this.sharedService.activeInactive(this.clientId, file.FolderFileID, status, file.InOutNotes).subscribe(response => {
      if (response.Save == 'Success') {
        this.toastr.success(this.translate.instant('langFileStatusChangeSuccess'));
        this.modalSave.emit(file);
      } else if (response.Save == 'Failed') {
        this.toastr.error(this.translate.instant('langFileStatusChangeFailed'));
      }
      this.close();      
    }, error => {
      console.log('error', error);
      this.toastr.error(error);
    });
  }
}

import { Component, ViewChild, EventEmitter, Output } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../shared.service';

@Component({
  selector: 'confim-status',
  templateUrl: './confim-status.template.html',
})

export class ConfirmStatusComponent {
  record: any = {
    InOutNotes: ''
  };
  type: string = '';
  isMassOut: boolean = false;
  @ViewChild('confirmActiveModal', { static: true }) public confirmActiveModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  @Output() modalclose: EventEmitter<number> = new EventEmitter<number>();

  constructor(
    private sharedService: SharedService,
    private toastr: ToastrService,
    private translate: TranslateService) { }

  show(record, type, isMassOut = false) {
    this.isMassOut = isMassOut;
    if (!this.isMassOut) {
      this.record = record;
      this.type = type;
      this.record.InOutNotes = '';
      if (!this.record.inOut)
        this.confirmActiveModal.show();
      else
        this.updateReason();
    } else {
      this.type = type;
      this.record.InOutNotes = '';
      this.confirmActiveModal.show();
    }
  }

  close(val?) {
      if (val)
        this.modalSave.emit();
      this.confirmActiveModal.hide();
  }

  updateReason() {
    if (this.isMassOut) {
      this.modalSave.emit(this.record);
    } else {
      const inoutStatus = this.record.inOut;
      const query = `&ItemID=${this.record.id}&InOutStatus=${inoutStatus}&InOutNotes=${this.record.InOutNotes}`;
      this.sharedService.toggleUser(this.record.clientID, this.type, query)
        .subscribe(response => {
          if (response.AccessDenied) {
            this.toastr.error(response.Message, "", {
              enableHtml: true,
              timeOut: 3000
            });

            this.modalSave.emit(null);
          }
          else {
            if (response.Save == 'Success') {
              this.record["inout"] = inoutStatus;
              if (inoutStatus === false || inoutStatus === "false")
                this.record["AlertActive"] = response.tooltip + ",&lt;br&gt;Remarks : " + this.record.InOutNotes;
              else
                this.record["AlertActive"] = "";
              this.toastr.success(`${this.type} ` + this.translate.instant('langStatusChangeSuccess'));
              this.modalSave.emit(this.record);
            } else if (response.Save == 'Failed') {
              this.toastr.error(`${this.type} ` + this.translate.instant('langStatusChangeFailed'));
            }
            else if (response.AccessDenied == 'Failed') {
              this.toastr.error(`${this.type} ` + this.translate.instant('langStatusChangeFailed'));
            }
          }
          this.close();
        }, error => {
          this.toastr.error(error);
          throw error;
        });
    }
  }
}

import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { take } from 'rxjs/operators';
import { SharedService } from '../shared.service';

@Component({
  selector: 'rename-credential-type',
  templateUrl: './rename-credential-type.component.html',
  styleUrls: ['./rename-credential-type.component.scss']
})
export class RenameCredentialTypeComponent implements OnInit {
  @ViewChild('renameCredentialTypeModal', { static: true }) public modal: ModalDirective;

  @Output() renamed = new EventEmitter<{ oldValue: string, newValue: string }>();

  type: string;
  value: string;
  oldValue: string;
  
  constructor(
    private toastr: ToastrService,
    private sharedService: SharedService,
    private translate: TranslateService,
  ) {
  }

  ngOnInit() {

  }

  renameType(oldValue: string, newValue: string) {
    // Check if new value exists. Avoid saving empty values.
    if (!newValue || newValue.length === 0) {
      this.toastr.warning(this.translate.instant('langRenameCredentialCannotBeEmpty'));
      return;
    }

    if (oldValue !== newValue) {
      this.sharedService.renameCredentialType(this.type, oldValue, newValue).pipe(
        take(1),
      ).subscribe((res) => {        
        this.toastr.success(this.translate.instant('langRenameCredentialSuccess'));
        this.renamed.next({ oldValue, newValue });
      },
      (err) => {
        this.toastr.error(this.translate.instant('langRenameCredentialFail'));
      })
    }
    else {
      this.toastr.warning(this.translate.instant('langRenameCredentialSameValue'));
    }
  }

  show(type: string, value: string) {
    this.type = type;
    this.value = value;
    this.oldValue = value;
    this.modal.show();
  }

  close() {
    this.modal.hide();
  }
}

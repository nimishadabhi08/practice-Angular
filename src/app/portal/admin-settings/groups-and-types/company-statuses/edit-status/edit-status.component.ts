import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, AbstractControl, UntypedFormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'edit-status',
  templateUrl: './edit-status.component.html',
  styleUrls: ['./edit-status.component.scss']
})
export class EditStatusComponent implements OnInit {
  @ViewChild('editStatusModal', { static: true }) public editStatusModal: ModalDirective;
  @Output() public saveEvent = new EventEmitter();
  public statusItem: any;
  public statusGroup: UntypedFormGroup;

  public get status(): AbstractControl { return this.statusGroup.get('status'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) {
    this.statusGroup = this._fb.group({
      status: ['']
    });
   }

  ngOnInit() {
  }

  public show(status) {
    this.statusItem = status;

    this.statusGroup.reset();
    this.status.setValidators([Validators.required]);
    this.status.updateValueAndValidity();
    this.statusGroup.patchValue({
      status: this.statusItem.TypeName
    });

    this.editStatusModal.show();
  }

  public close() {
    this.editStatusModal.hide();
  }

  public save() {
    if (!this.statusGroup.valid) {
      this.status.markAsTouched();
      this.status.updateValueAndValidity();
      return;
    }

    this.saveEvent.emit({ oldStatus: this.statusItem.TypeName, form: this.statusGroup });
  }

}

import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { PrimeOption } from '../../../shared/models/prime-option.model';
import { Contact } from '../../../shared/models/contact.model';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'merge-contacts',
  templateUrl: './merge-contacts.component.html',
  styleUrls: ['./merge-contacts.component.scss']
})
export class MergeContactsComponent implements OnInit {
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  @Output() public merge: EventEmitter<any> = new EventEmitter<any>();
  public contactOptions: PrimeOption[] = [];
  public mergeContactsGroup: UntypedFormGroup;

  constructor(
    private _fb: UntypedFormBuilder
  ) { 
    this.mergeContactsGroup = this._fb.group({
      mergeFrom: [''],
      mergeTo: ['']
    });
  }

  ngOnInit() {
  }

  public show(contacts: Contact[]): void {
    this.contactOptions = [];
    
    contacts.forEach((c) => {
      this.contactOptions.push({
        label: c.item,
        value: c.ContactID.toString()
      });
    });

    this.mergeContactsGroup.patchValue({
      mergeFrom: this.contactOptions[0].value,
      mergeTo: this.contactOptions[1].value
    });

    this.modal.show();
  }

  public close(): void {
    this.modal.hide();
  }

  public tryMerge(): void {
    this.merge.emit(this.mergeContactsGroup.value);
  }

}

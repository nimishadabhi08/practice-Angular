import { Component, Input, ViewChild, Output, EventEmitter, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';


@Component({
    selector: 'edit-keys',
    templateUrl: './edit-keys.template.html',
})

export class EditKeysModalComponent {
    router: Router;
    key: any;
    accountId: any;
    field: any;
    textArea: boolean;

    @ViewChild('editKeysModal', { static: true }) public editKeysModal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    constructor(router: Router, public el: ElementRef, public toastr: ToastrService) {
        this.textArea = false;
    }   

    show(value, field) {
        this.key = Object.assign({}, value);
        this.editKeysModal.show();
        if(field.FieldName === "Ports")
            this.textArea = true;

        this.field = field;
    }

    save(key) {
        this.field.FieldValue.filter(x => {
            if (x.keyId == this.key.keyId) {
                x.key = this.key.key;
                x.value = this.key.value;
            }
        });
        this.modalSave.emit(this.field);
        this.editKeysModal.hide();
    }


    close() {
        this.editKeysModal.hide();
    }
}

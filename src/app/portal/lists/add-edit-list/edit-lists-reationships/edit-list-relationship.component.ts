import { Component, Input, ViewChild , ElementRef} from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';


@Component({
    selector: 'edit-list-relationship',
    templateUrl: './edit-lists-relationship.template.html',
})

export class EditListRelationshipModalComponent {
    router: Router;
    relation: any;
    @ViewChild('editRelationshipModal', { static: true }) public editRelationshipModal: ModalDirective;

    constructor(router: Router, public el: ElementRef) {

    }

    show(relation) {
        this.relation = relation;
        this.editRelationshipModal.show();
    }
    save(relation) {

    }


    close() {
        this.editRelationshipModal.hide();
    }
}

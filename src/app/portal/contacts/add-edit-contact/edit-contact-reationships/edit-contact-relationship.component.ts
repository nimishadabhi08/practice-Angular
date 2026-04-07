import { Component, Input, ViewChild , ElementRef, Output, EventEmitter} from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ContactsService } from '../../contacts.service';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../../shared/shared.service';
import { TranslateService } from '@ngx-translate/core';


@Component({
    selector: 'edit-contact-relationship',
    templateUrl: './edit-contact-relationship.template.html',
})

export class EditContactRelationshipModalComponent {
    router: Router;
    relation: any;
    @ViewChild('editRelationshipModal', { static: true }) public editRelationshipModal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    constructor(
        router: Router, 
        public el: ElementRef, 
        private sharedService: SharedService, 
        protected contactsService: ContactsService, 
        public toastr: ToastrService,
        private translate: TranslateService) {

    }

    show(relation) {
        this.relation = relation;
        this.editRelationshipModal.show();
    }
    save(relation) {
        const relationshipInfo = {
            LinkID: relation.LinkID,
            Notes: this.relation.Notes
        };
        this.sharedService.updateRelationship(relationshipInfo).subscribe(response => {
          if (response) {
              if (response.Save == 'Success') {
                  this.modalSave.emit(relationshipInfo);
                  this.toastr.success(this.translate.instant('langRelationshipUpdatedSuccss'));
              } else
                  this.toastr.success(this.translate.instant('langRelationshipUpdationFailed'));            
          }
            this.close();
        }, error => {
            console.log('error', error);
        });
    }


    close() {
        this.editRelationshipModal.hide();
    }
}




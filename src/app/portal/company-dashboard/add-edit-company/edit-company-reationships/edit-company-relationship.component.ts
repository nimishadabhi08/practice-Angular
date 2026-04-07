import { Component, Input, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { CompanyDashboardService } from '../../company-dashboard.service';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../../shared/shared.service';
import { TranslateService } from '@ngx-translate/core';


@Component({
  selector: 'edit-company-relationship',
  templateUrl: './edit-company-relationship.template.html',
})

export class EditCompanyRelationshipModalComponent {
  router: Router;
  relation: any;
  accountId: any;

  @ViewChild('editRelationshipModal', { static: true }) public editRelationshipModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    router: Router, 
    public el: ElementRef, 
    private sharedService: SharedService, 
    protected companyServices: CompanyDashboardService, 
    public toastr: ToastrService,
    private translate: TranslateService) {

  }

  show(relation, accountId) {
    this.relation = Object.assign({}, relation);
    this.relation.name = this.relation.name ? this.relation.name : 'NA';
    this.accountId = accountId;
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

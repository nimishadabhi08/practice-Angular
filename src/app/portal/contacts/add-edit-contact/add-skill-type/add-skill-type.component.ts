import { Component, ViewChild, Output, EventEmitter } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../../../components/loader/loader.service';
import { ContactsService } from '../../contacts.service';


@Component({
  selector: 'add-skill-type',
  templateUrl: './add-skill-type.component.html',
})

export class AddSkilTypeModalComponent {
  @ViewChild('addSkillTypeModal', { static: true }) public addSkillTypeModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  newType: string = '';
  loading: boolean = false;

  constructor(
    private contactsService: ContactsService,
    private toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {

  }

  show() {
    this.addSkillTypeModal.show();
  }

  save() {
    if (this.newType) {
      this.loader.show();
      this.contactsService.addNewSkillType(this.newType)
        .subscribe(response => {
          if (response) {
            if (response.Error == '') {
              this.modalSave.emit({ label: response.SkillType, value: response.SkillTypeID });
              this.toastr.success(this.translate.instant('langSkillTypeAddedSuccess'));
              this.close();
            } else {
              this.toastr.error(response.Error);
            }
          }
          this.loader.hide();
        }, error => {
          this.toastr.error(error);
          this.loader.hide();
        });
    }
    else
      this.toastr.error(this.translate.instant('langSkillTypeRequired'));
  }


  close() {
    this.addSkillTypeModal.hide();
  }
}

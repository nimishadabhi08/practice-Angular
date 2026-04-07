import { Component, OnInit, Output, EventEmitter, ViewChild, ViewEncapsulation, Input } from '@angular/core';
import { LinksModel, ExternalLinkGroup } from '../models/links.model';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LinksService } from '../service/links.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-edit-external-group',
  templateUrl: './add-edit-external-group.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditExternalGroupModal implements OnInit {

  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('addEditExternalGroupModal', { static: true }) public addEditExternalGroupModal: ModalDirective;
  isEdit: boolean;

  incomingLinkExternalGroup: ExternalLinkGroup;
  groupName: string;
  groupNameError: boolean;

  constructor(
    private service: LinksService,
    private toastr: ToastrService,
    private router: Router,
    private loader: LoaderService,
    private translate: TranslateService
  ) { }

  ngOnInit() {
  }

  public show(externalGroup?: any): void {
    this.loader.show();
    this.reset();

    if (externalGroup) {
      this.isEdit = true;
      this.incomingLinkExternalGroup = externalGroup;
      this.groupName = this.incomingLinkExternalGroup.LinkGroupName;
    }

    this.addEditExternalGroupModal.show();
    this.loader.hide();
  }

  private reset() {
    this.isEdit = false;
    this.incomingLinkExternalGroup = null;
    this.groupName = '';
    this.groupNameError = false;
  }

  close() {
    this.addEditExternalGroupModal.hide();
  }

  async onSubmit(close: boolean) {
    try {
      this.loader.show();
      if (!this.isEdit && !this.groupName) {
        this.groupNameError = true;
        return;
      }

      const data = {
        Data: {
          LinkGroupID: this.isEdit ? this.incomingLinkExternalGroup.LinkGroupID : 0,
          LinkGroupName: this.groupName
        }
      };

      const response = await this.service.addExternalGroup(data).toPromise();

      if (response.Success) {
        this.groupNameError = false;
        if (this.incomingLinkExternalGroup)
          this.incomingLinkExternalGroup.LinkGroupName = this.groupName;
        this.toastr.success(response.Message);
        if (close) {
          this._emitter.emit();
          this.close();
        }
      } else {
        if (response.Message)
          this.toastr.error(response.Message);
        else
          this.toastr.error(this.translate.instant('langExternalGroupSavingError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langExternalGroupSavingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public saveAndClose() {
    this.onSubmit(true);
  }
}

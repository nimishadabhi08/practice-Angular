import { Component, OnInit, Output, EventEmitter, ViewChild, ViewEncapsulation } from '@angular/core';
import { SecurityGroup } from '../models/security-groups.model';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { SecurityGroupsService } from '../service/security-groups.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { SingleSecurityGroupModel, SecurityGroupMemberClass } from '../models/single-security-group.model';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-edit-security-group',
  templateUrl: './add-edit-security-group.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditSecurityGroupModal implements OnInit {
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('addEditSecurityGroupModal', { static: true }) public addEditSecurityGroupModal: ModalDirective;
    isEdit: boolean;

  incomingSecurityGroup: SecurityGroup;
  singleSecurityGroup: SingleSecurityGroupModel;
  groupName: string;
  groupNameError: boolean;

  constructor(
    private service: SecurityGroupsService,
    private toastr: ToastrService,
    private router: Router,
    private loader: LoaderService,
    private translate: TranslateService
  ) { }

  ngOnInit() {
  }

  public show(securityGroup?: SecurityGroup): void {
    this.loader.show();
    this.reset();
    let groupId = '0';
    if (securityGroup) {
      this.isEdit = true;
      this.incomingSecurityGroup = securityGroup;
      groupId = securityGroup.GroupID;
    }
    this.getSecurityGroup(groupId);
    this.addEditSecurityGroupModal.show();
  }

  private reset() {
    this.isEdit = false;
    this.incomingSecurityGroup = null;
    this.singleSecurityGroup = null;
    this.groupName = '';
    this.groupNameError = false;
  }

  private async getSecurityGroup(id: string) {
    try {
      this.loader.show();

      const response = await this.service.getSingleSecurityGroup(id).toPromise();

      this.singleSecurityGroup = response;
      if (this.incomingSecurityGroup)
        this.groupName = this.incomingSecurityGroup.GroupName;
    } catch (error) {
      console.log("errr: ", error)
      this.toastr.error(this.translate.instant('langGettingSecurityGroupsError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  close() {
    this.addEditSecurityGroupModal.hide();
  }

  async onSubmit(close: boolean) {
    try {
      this.loader.show();

      if (!this.isEdit && !this.groupName) {
        this.groupNameError = true;
        return;
      }

      const data = {
        ItemType: 'Security',
        Dynamic: false,
        Data: {
          GroupID: this.isEdit ? this.incomingSecurityGroup.GroupID : 0,
          GroupName: this.groupName,
          GroupMembers: this.getSelectedGroupMembers()
        }
      };

      const response = await this.service.save(data).toPromise();

      if (response.Success) {
        this.groupNameError = false;
        if (this.incomingSecurityGroup)
          this.incomingSecurityGroup.GroupName = this.groupName;
        this.toastr.success(response.Message);
        if (close) {
          this._emitter.emit();
          this.close();
        }
      } else {
        if (response.Message)
          this.toastr.error(response.Message);
        else
          this.toastr.error(this.translate.instant('langSecurityGroupSavingError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langSecurityGroupSavingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public saveAndClose() {
    this.onSubmit(true);
  }

  private getSelectedGroupMembers(): any[] {
    const result: any[] = [];
    const copyOfArray: any[] = this.singleSecurityGroup.SecurityGroupMembers;


    for (let i = 0; i < copyOfArray.length; i++) {
      if (copyOfArray[i].Selected) {
        result.push({
          UserID: copyOfArray[i].UserID
        });
      }
    }

    return result;
  }

}

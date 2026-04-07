import { Component, OnInit, ViewEncapsulation, ViewChild } from '@angular/core';
import { SecurityGroupsService } from './service/security-groups.service';
import { ToastrService } from 'ngx-toastr';
import { SecurityGroupsModel, SecurityGroup } from './models/security-groups.model';
import { Router } from '@angular/router';
import { AddEditSecurityGroupModal } from './add-edit-security-group/add-edit-security-group.component';
import { KEYS } from '../../../../services/keys';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../../../../app.config';
import { SharedService } from '../../../../shared/shared.service';

@Component({
  selector: 'app-security-groups',
  templateUrl: './security-groups.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SecurityGroupsComponent implements OnInit {
  @ViewChild('addEditSecurityGroupModal', { static: true }) addEditSecurityGroupModal: AddEditSecurityGroupModal;

    securityGroups: SecurityGroupsModel;

  
  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  config: any;

  constructor(
    private service: SecurityGroupsService,
    private toastr: ToastrService,
    private router: Router,
    private _storageManager: LocalStoreManager,
    private loader: LoaderService,
    private translate: TranslateService,
    config: AppConfig,
    private sharedService : SharedService
  ) {
    this.config = config.getConfig();
    this.getSecurityGroups();
  }

  ngOnInit() {
  }

  public async getSecurityGroups() {
    try {
      this.loader.show();
      this.securityGroups = await this.service.getSecurityGroups().toPromise();
      this.sharedService.setAdminSettingsTitle(this.securityGroups, "");
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingSecurityGroupsError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public onEdit(event, item: SecurityGroup) {
    event.stopPropagation();
    this.addEditSecurityGroupModal.show(item);
  }

  public onDelete(event, item: SecurityGroup) {
    event.stopPropagation();
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Security Group ${item.GroupName}?`;
    this.confirmationMessageHeader = `Delete Security Group`;
    this.confirmationId = item.GroupID;
    this.confirmationType = 'Delete';
    this.objectID = Number(item.GroupID);
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDeleteSecurityGroup(val);
        break;
    }
  }

  private async confirmDeleteSecurityGroup(id: number) {

    try {
      const response = await this.service.deleteSecurityGroup(id).toPromise();

      if (response.Status === 'success') {
        this.getSecurityGroups();
        this.toastr.success(this.translate.instant('langSecurityGroupDeletedSucces'));
      } else {
        this.toastr.error(this.translate.instant('langSecurityGroupDeletingError'));
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langSecurityGroupDeletingError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public onAdd() {
    this.addEditSecurityGroupModal.show();
  }

  public onDownloadADGroupsSyncAgent() {
    const current_user = this._storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    const url = `${this.config.rootURL}/api/portal4/security/?rID=AddSecurityCollector&ClientID=${current_user.CompanyID}`
    window.open(url, '_blank');
  }

  public onDownloadAzureADGroupsSyncAgent() {
    const current_user = this._storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    const url = `${this.config.rootURL}/api/portal4/security/?rID=AddAzureADSecurityCollector&ClientID=${current_user.CompanyID}`
    window.open(url, '_blank');
  }

}

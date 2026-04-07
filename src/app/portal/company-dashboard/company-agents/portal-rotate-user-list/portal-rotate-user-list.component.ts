import { Component, Input, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LoaderService } from '../../../../components/loader/loader.service';
import { Utilities } from '../../../../services/utilities';
import { SharedService } from '../../../../shared/shared.service';
import { CompanyDashboardService } from '../../company-dashboard.service';

@Component({
  selector: 'portal-rotate-user-list',
  templateUrl: './portal-rotate-user-list.component.html',
  styleUrls: ['../../../portal.style.scss']
})
export class PortalRotateUserListComponent implements OnInit {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild('portalRotateUserListModal', { static: true }) public portalRotateUserListModal: ModalDirective;

  config: any = {
    paging: true,
    filtering: { filterString: '' },
    className: ['document-table', 'table-striped', 'table-bordered']
  };

  public PortalRotateUsers: any = [];
  public paginatedUsers: any[] = [];
  public pageUsersSync: number = 1;
  public numPagesUsersSync: number = 1;
  perPageListUsersSync: any = [10, 25, 50, 100];
  public itemsPerPageUsersSync: number = 10;
  lengthUsersSync: number = 0;

  loading: boolean = false;

  collectorID: any;
  clientId: any;
  contactAccount: any = [];
  mainContactAccount: any = [];
  constructor(protected companyServices: CompanyDashboardService, private loader: LoaderService,
    private toastr: ToastrService, private translate: TranslateService,
    private sharedService: SharedService,
    protected utilities: Utilities) { }

  ngOnInit(): void {
    
  }

  show(collector, clientId) {
    this.portalRotateUserListModal.show();
    this.contactAccount = [];
    this.getUserList(collector.CollectorID, clientId);
  }

  getUserList(collectorID, clientId) {
    var self = this;
    this.PortalRotateUsers = [];
    this.contactAccount = [];
    this.collectorID = collectorID;
    this.clientId = clientId;
    self.companyServices.getPortalRotateUsers(this.clientId, this.collectorID).pipe(
      takeUntil(self._ngUnsubscribe)
    ).subscribe(response => {
      self.loading = false;
      self.PortalRotateUsers = response;
      self.paginatedUsers = self.handlePagingUsers(self.PortalRotateUsers);
      self.paginatedUsers.forEach((record) => {
        record.checked = false;
        record.showDropdown = false;
        if (record.FullName && record.FullName.includes('contact'))
          record.typeID = Number(record.ContactID)
        else
          record.typeID = Number(record.AccountID)
      });
      this.lengthUsersSync = parseInt(this.PortalRotateUsers.length);
      this.numPagesUsersSync = (this.lengthUsersSync % this.itemsPerPageUsersSync) == 0
        ? (this.lengthUsersSync / this.itemsPerPageUsersSync)
        : (Math.floor((this.lengthUsersSync / this.itemsPerPageUsersSync)) + 1);


    }, error => {
      self.loading = false;
      self.toastr.error(this.translate.instant('langGettingPortalRotateUsersError'));
      throw error;
    });
    this.getContactAccount();
  }


  public changePageUsers(event) {
    this.pageUsersSync = event.page + 1;
    const end = (event.first + +event.rows);
    this.paginatedUsers = this.PortalRotateUsers.slice(event.first, end);
  }

  onPageLengthChangeUsersSyncAgent(event) {
    this.itemsPerPageUsersSync = event.currentTarget.value;
    this.paginatedUsers = this.PortalRotateUsers.slice(0, this.itemsPerPageUsersSync);
    this.numPagesUsersSync = (this.lengthUsersSync % this.itemsPerPageUsersSync) == 0
      ? (this.lengthUsersSync / this.itemsPerPageUsersSync)
      : (Math.floor((this.lengthUsersSync / this.itemsPerPageUsersSync)) + 1);
    this.pageUsersSync = 1;
  }

  private handlePagingUsers(originalArray: any[]): any[] {
    const length = originalArray.length;
    this.numPagesUsersSync = (length % this.itemsPerPageUsersSync) == 0
      ? (length / this.itemsPerPageUsersSync)
      : (Math.floor((length / this.itemsPerPageUsersSync)) + 1);

    return originalArray.slice(0, this.itemsPerPageUsersSync);
  }

  changeUserStatus(record) {
    var enable = record.NightlySync == true ? 1 : 0;
    this.companyServices.portalRotateNightlySync(record.CollectorID, record.ClientID, enable, record.PasswordRotateID).subscribe(response => {
      if (response) {
        if (enable == 1) {
          if (response.Status == 'Failed')
            this.toastr.error(this.translate.instant('langErrorCommittingEnableNightlySync'));
          else if (response.Status == 'Error')
            this.toastr.error(response.Message);
          else {
            this.getUserList(this.collectorID, this.clientId);
            this.toastr.success(this.translate.instant('langEnableNightlySyncSuccess'));
          }
        }
       else {
        if (response.Status == 'Failed')
          this.toastr.error(this.translate.instant('langErrorCommittingDisableNightlySync'));
        else if (response.Status == 'Error')
          this.toastr.error(response.Message);
        else {
          this.getUserList(this.collectorID, this.clientId);
          this.toastr.success(this.translate.instant('langDisableNightlySyncSuccess'));
        }
        }
      }
      });
  }

  close() {
    this.portalRotateUserListModal.hide();
  }
	  
  checkAll() {
	this.paginatedUsers.forEach(user => user.checked = true);
  }

  uncheckAll() {
	this.paginatedUsers.forEach(user => user.checked = false);
  }

  rotatePasswordNow() {
    const ids = [];
    this.paginatedUsers.filter(x => {
      if (x.checked) {
        ids.push(x.PasswordRotateID);
      }
    });

    if (ids.length > 0) {
      this.companyServices.UpdatePortalRotateUsers(this.collectorID, this.clientId, ids.join('-')).subscribe(response => {
        if (response) {
          if (response.Status == 'Failed' || response.Status == "False") {
            if (response.Error) 
              this.toastr.error(response.Error);
            else
              this.toastr.error(this.translate.instant('langErrorCommittingRotatePassword'));
          }
          else if (response.Status == 'Error') 
            this.toastr.error(response.Message);
          else {
            this.getUserList(this.collectorID, this.clientId);
            this.toastr.success(response.Message);
          }
        }
      });
    }
  }

  disableNightlySync() {
    const ids = [];
    this.paginatedUsers.filter(x => {
      if (x.checked) {
        ids.push(x.PasswordRotateID);
      }
    });

    if (ids.length > 0) {
      this.companyServices.portalRotateNightlySync(this.collectorID, this.clientId, 0, ids.join('-')).subscribe(response => {
        if (response) {
         if (response.Status == 'Failed')
          this.toastr.error(this.translate.instant('langErrorCommittingDisableNightlySync'));
         else if (response.Status == 'Error')
          this.toastr.error(response.Message);
         else {
           this.getUserList(this.collectorID, this.clientId);
           this.paginatedUsers.filter(x => {
             if (x.checked) {
               x.NightlySync = false;
             }
           });
          this.toastr.success(this.translate.instant('langDisableNightlySyncSuccess'));
        }
      }
      });
    }
  }

  enableNightlySync() {
    const ids = [];
    this.paginatedUsers.filter(x => {
      if (x.checked) {
        ids.push(x.PasswordRotateID);
      }
    });

    if (ids.length > 0) {
      this.companyServices.portalRotateNightlySync(this.collectorID, this.clientId, 1, ids.join('-')).subscribe(response => {
        if (response) {
         if (response.Status == 'Failed') 
            this.toastr.error(this.translate.instant('langErrorCommittingEnableNightlySync'));
         else if (response.Status == 'Error')
            this.toastr.error(response.Message);
         else {
           this.getUserList(this.collectorID, this.clientId);
           this.paginatedUsers.filter(x => {
             if (x.checked) {
               x.NightlySync = true;
             }
           });
            this.toastr.success(this.translate.instant('langEnableNightlySyncSuccess'));
          }
        }
      });
    }
  }

  isRecordChecked() {
    var isRecordChecked = this.paginatedUsers.filter(user => user.checked == true);
    if (isRecordChecked.length > 0)
      return true;
    else
      return false;
  }
  
  toggleCheckboxes(isChecked: boolean) {
    if (isChecked) {
        this.checkAll();
    } else {
        this.uncheckAll();
    }
  }

  getContactAccount() {
    if (this.contactAccount.length <= 0) {
      this.companyServices.getPortalRotateSearch(this.clientId, 'PortalRotate').subscribe(response => {
        if (response) {
          this.mainContactAccount = response;
          this.contactAccount.push({ label: '', value:0 });
          response.forEach((obj) => {
            this.contactAccount.push({
              label: obj.caption,
              value: obj.id
            });
          });
        }
      }, error => {
        console.log('error', error);
      });
    }
  }

  closeContactAccount(record) {
    record.showDropdown = false;
  }

  contactAccountLink(record) {
    let url;
    var prefix = "";
    if (["localhost", "127.0.0.1", ""].includes(window.location.hostname)) {
      prefix = "";
    }
    else
      prefix = "v4/";

    if (record.FullName && record.FullName.includes('contact'))
      url = `/app/contacts/${prefix}${record.ClientID}/${record.ContactID}`;
    else
      url = `/app/accounts/${prefix}${record.ClientID}/${record.AccountID}`;

    window.open(url, '_blank');
  }
  contactAccountMapping(record,value) {
    this.loader.show();
    var itemType = '';
    if (value.value) {
      var isContactsAccountsSel = this.mainContactAccount.find((obj) => obj.id == value.value);
      itemType = isContactsAccountsSel.itemType;
    }
    this.companyServices.portalRotateMapping(record.PasswordRotateID, itemType, value.value, this.clientId).subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(response.Message);
            this.getUserList(this.collectorID, this.clientId);
          }
          else
            this.toastr.error(response.Message);

          this.loader.hide();
        }
      }, error => {
      console.log('error', error);
      this.loader.hide();
      });
  }

  public filterPortalUser(config: any) {
    this.config = config;
    try {
      const filteredPortalReportUserList = this.utilities.searchCombined(config, this.PortalRotateUsers);
      this.paginatedUsers = filteredPortalReportUserList.slice(0, this.itemsPerPageUsersSync);
      this.pageUsersSync = 1;
      this.lengthUsersSync = filteredPortalReportUserList.length;
      this.numPagesUsersSync = (this.lengthUsersSync % this.itemsPerPageUsersSync) == 0
        ? (this.lengthUsersSync / this.itemsPerPageUsersSync)
        : (Math.floor((this.lengthUsersSync / this.itemsPerPageUsersSync)) + 1);
    } catch (err) {
      throw err;
    }
  }

  editContactAccount(record) {
    record.showDropdown = true
  }
}

import {
  Component,
  HostBinding,
  OnInit,
  ViewChild,
  EventEmitter,
  Output,
  ViewEncapsulation,
  ElementRef,
  HostListener
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CompanyDashboardService } from '../company-dashboard.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Utilities } from '../../../services/utilities';
import { AppConfig } from '../../../app.config';
import { KEYS } from '../../../services/keys';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { timer, Subscription, Subject } from 'rxjs';
import { DateFormatService } from '../../../services/date-format.service';
import { finalize, takeUntil } from 'rxjs/operators';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { SelectListItem } from '../../../feature-modules/time-tracker/models/select-list-item';
import { CompanyItem } from '../../../feature-modules/time-tracker/models/company-item';
import { AddCollectorParams, PortalImportService } from '../../../layout/portal-import-modal/services/portal-import.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { PortalRotateUserListComponent } from './portal-rotate-user-list/portal-rotate-user-list.component';

declare let jQuery: any;
declare let moment: any;

@Component({
  selector: 'company-agents',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './company-agents.template.html',
  encapsulation: ViewEncapsulation.None
})

export class CompanyAgentsModal implements OnInit {

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild('companyAgentsModal', { static: true }) public companyAgentsModal: ModalDirective;
  @ViewChild('companyAgentsEditModal', { static: true }) public companyAgentsEditModal: ModalDirective;
  @ViewChild('portalRortateAgentsEditModal', { static: true }) public portalRortateAgentsEditModal: ModalDirective;
  @ViewChild('portalRotateUserListModal', { static: true }) portalRotateUserListModal: PortalRotateUserListComponent;
  @ViewChild('portalRortateAgents365EditModal', { static: true }) public portalRortateAgents365EditModal: ModalDirective;

  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  public boolKeyField: boolean = false;
  protected sitesrID = 'SiteList';

  public agents: any = [];
  public ADSyncagents: any = [];
  loading: boolean = false;
  clientId: number;

  dateFormatForMoment: string;
  dateFormatForNg2Datetime: string;

  moment = moment;

  companyName: string;
  length: number = 0;

  public paginatedAgents: any[] = [];
  public page: number = 1;
  public numPages: number = 1;
  perPageList: any = [10, 25, 50, 100];
  public itemsPerPage: number = 25;

  current_user: any;

  collectoryID: any;

  lengthADSync: number = 0;

  public paginatedADSyncAgents: any[] = [];
  public pageADSync: number = 1;
  public numPagesADSync: number = 1;
  perPageListADSync: any = [10, 25, 50, 100];
  public itemsPerPageADSync: number = 25;

  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';

  public sites: SelectListItem<{ SiteID: number; Name: string; }>[] = [];
  public contacts: SelectListItem<{ ContactType: string; ContactTypeID: number; }>[] = [];
  public accounts: SelectListItem<{ AccountType: string; AccountTypeID: number; }>[] = [];
  public selectedSiteID;
  public contactTypeID;
  public accountTypeID;
  public company: SelectListItem<CompanyItem> = {
    id: 0,
    text: ""
  };

  public selectedAgent: any = null;

  config: any = {
    paging: true,
    className: ['document-table', 'table-striped', 'table-bordered']
  };

  canShowADCredentialsAgentsTab: boolean = true;

  public Collectors: any = [];
  public paginatedCollectors: any[] = [];
  public pageCollectorsSync: number = 1;
  public numPagesCollectorsSync: number = 1;
  perPageListCollectorsSync: any = [10, 25, 50, 100];
  public itemsPerPageCollectorsSync: number = 10;
  lengthCollectorsSync: number = 0;

  public contactsAccountsID;
  public PasswordPolicy;
  contactsAccounts: any = [];
  contactsAccountsMain: any = [];
  PasswordPolicys = [{ value: 'Standard', label: 'Standard (Random Mix of Characters)' },
    { value: 'PassPhrases', label: 'Passphrase (Multiple Words or Phrase)' }];

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private _config: AppConfig,
    public el: ElementRef,
    private storageManager: LocalStoreManager,
    protected companyServices: CompanyDashboardService,
    protected utilities: Utilities,
    private toastr: ToastrService,
    private sharedService: SharedService,
    private _dateFormatService: DateFormatService,
    private currentCompanyService: CurrentCompanyService,
    private portalImportService: PortalImportService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
  }

  ngOnInit(): void {

    if (localStorage.getItem("boolKeyField") != null) {
      if (localStorage.getItem("boolKeyField") == "true") {
        this.boolKeyField = true;
      }
    }

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  onPageLengthChange(event) {
    this.itemsPerPage = event.currentTarget.value;
    this.paginatedAgents = this.agents.slice(0, this.itemsPerPage);
    this.numPages = (this.length % this.itemsPerPage) == 0
      ? (this.length / this.itemsPerPage)
      : (Math.floor((this.length / this.itemsPerPage)) + 1);
    this.page = 1;
  }

  onPageLengthChangeADSyncAgent(event) {
    this.itemsPerPageADSync = event.currentTarget.value;
    this.paginatedADSyncAgents = this.ADSyncagents.slice(0, this.itemsPerPageADSync);
    this.numPagesADSync = (this.lengthADSync % this.itemsPerPageADSync) == 0
      ? (this.lengthADSync / this.itemsPerPageADSync)
      : (Math.floor((this.lengthADSync / this.itemsPerPageADSync)) + 1);
    this.pageADSync = 1;
  }

  public changePageADSyncAgent(event) {
    this.pageADSync = event.page + 1;
    const end = (event.first + +event.rows);
    this.paginatedADSyncAgents = this.ADSyncagents.slice(event.first, end);
  }

  public changePage(event) {
    this.page = event.page + 1;
    const end = (event.first + +event.rows);
    this.paginatedAgents = this.agents.slice(event.first, end);
  }

  getDateTimeFormat(callback) {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();

        callback();
      });
  }

  public show(ClientID: number, CompanyName: string) {
    this.loader.show();
    this.agents = [];
    this.ADSyncagents = [];
    var self = this;
    this.clientId = ClientID;
    this.companyName = CompanyName;

    this.getDateTimeFormat(function () {
      self.getContactAgents();
      self.getPortalRotate();
      self.companyAgentsModal.show();
    });

    this.getContacts();
    this.getAccounts();
  }

  public getContactAgents() {
    var self = this;
    self.companyServices.getAgents(self.clientId, "Contact").pipe(
      takeUntil(self._ngUnsubscribe)
    ).subscribe(response => {
      self.loading = false;
      self.agents = response;
      self.paginatedAgents = self.handlePaging(self.agents);

      self.length = parseInt(self.agents.length);
      self.numPages = (self.length % self.itemsPerPage) == 0
        ? (self.length / self.itemsPerPage)
        : (Math.floor((self.length / self.itemsPerPage)) + 1);

      self.getADSyncAgents();
    }, error => {
      self.loading = false;
      self.toastr.error(this.translate.instant('langGettingAgentsError'));
      throw error;
    });
  }

  public getADSyncAgents() {
    this.companyServices.getAgents(this.clientId, "ADPasswordSync").pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.loader.hide();
      this.ADSyncagents = response;
      this.paginatedADSyncAgents = this.handlePagingAdSyncAgents(this.ADSyncagents);

      this.lengthADSync = parseInt(this.ADSyncagents.length);
      this.numPagesADSync = (this.lengthADSync % this.itemsPerPageADSync) == 0
        ? (this.lengthADSync / this.itemsPerPageADSync)
        : (Math.floor((this.lengthADSync / this.itemsPerPageADSync)) + 1);

     
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGettingAgentsError'));
      throw error;
    });
  }

  private handlePaging(originalArray: any[]): any[] {
    const length = originalArray.length;
    this.numPages = (length % this.itemsPerPage) == 0
      ? (length / this.itemsPerPage)
      : (Math.floor((length / this.itemsPerPage)) + 1);

    return originalArray.slice(0, this.itemsPerPage);
  }

  private handlePagingAdSyncAgents(originalArray: any[]): any[] {
    const length = originalArray.length;
    this.numPagesADSync = (length % this.itemsPerPageADSync) == 0
      ? (length / this.itemsPerPageADSync)
      : (Math.floor((length / this.itemsPerPageADSync)) + 1);

    return originalArray.slice(0, this.itemsPerPageADSync);
  }

  close() {
    this.agents = [];
    this.companyAgentsModal.hide();
  }

  deleteAgent(record, type) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete agent?';
    this.confirmationMessageHeader = 'Delete Agent';
    this.confirmationId = record.CollectorID;
    this.confirmationType = type;
    this.collectoryID = record.CollectorID;
  }

  confirmationEvent(val) {
    this.confirmDeleteAgent(val);
  }

  confirmDeleteAgent(val: number) {
    if (val) {
      this.companyServices.deleteAgent(this.collectoryID).subscribe(response => {
        if (response) {
          if (response.Status == true) {
            this.toastr.success(this.translate.instant('langDeletingAgentSuccess'));
            if (this.confirmationType == "Contact") {
              this.agents = this.agents.filter(x => x.CollectorID != this.collectoryID);
              this.paginatedAgents = this.agents.slice(0, this.itemsPerPage);
              this.length = parseInt(this.agents.length);
              this.numPages = (this.length % this.itemsPerPage) == 0
                ? (this.length / this.itemsPerPage)
                : (Math.floor((this.length / this.itemsPerPage)) + 1);
            }
            else if (this.confirmationType == "PortalRotate") {
              this.Collectors = this.Collectors.filter(x => x.CollectorID != this.collectoryID);
              this.paginatedCollectors = this.Collectors.slice(0, this.itemsPerPageCollectorsSync);
              this.lengthCollectorsSync = parseInt(this.Collectors.length);
              this.numPagesCollectorsSync = (this.length % this.itemsPerPageCollectorsSync) == 0
                ? (this.lengthCollectorsSync / this.itemsPerPageCollectorsSync)
                : (Math.floor((this.lengthCollectorsSync / this.itemsPerPageCollectorsSync)) + 1);
            }
            else {
              this.ADSyncagents = this.ADSyncagents.filter(x => x.CollectorID != this.collectoryID);
              this.paginatedADSyncAgents = this.ADSyncagents.slice(0, this.itemsPerPageADSync);
              this.lengthADSync = parseInt(this.ADSyncagents.length);
              this.numPagesADSync = (this.lengthADSync % this.itemsPerPageADSync) == 0
                ? (this.lengthADSync / this.itemsPerPageADSync)
                : (Math.floor((this.lengthADSync / this.itemsPerPageADSync)) + 1);
            }

          } else {
            this.toastr.error(this.translate.instant('langDeletingAgentError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langDeletingAgentError'));
        this.closeConfirmation();
      });
    } else {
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

  editAgent(agent) {
    if (agent.Data != null) {
        this.companyAgentsEditModal.show();
        this.selectedAgent = agent;
        this.selectedAgent.Configuration = this.selectedAgent.Data;
        this.company.id = this.selectedAgent.ClientID;
        this.company.text = this.selectedAgent.clientname;
        this.getSites(this.company.id.toString());
        this.contactTypeID = this.selectedAgent.ContactTypeID.toString();
      }
      else
        this.toastr.error(this.translate.instant('langGettingAgentConfig'));
  }

  public getSites(clientID: string) {
    this.sites = [];
    this.portalImportService.sitesList(clientID, this.sitesrID)
      .subscribe(response => {
        this.sites = response.map(v => ({
          id: v.SiteID,
          text: v.Name
        }));

        this.selectedSiteID = this.selectedAgent.siteID;
      });
  }

  public getContacts() {
    this.portalImportService.contactsList()
      .subscribe(response => {
        this.contacts = response.map(v => ({
          id: v.ContactTypeID,
          text: v.ContactType
        }));
      });
  }

  public getAccounts() {
    this.portalImportService.accountList()
      .subscribe(response => {
        this.accounts = response.map(v => ({
          id: v.AccountTypeID,
          text: v.AccountType
        }));
      });
  }

  public updateAgent() {
    this.loader.show();

    const request: AddCollectorParams = {
      ClientID: this.company.id.toString(),
      ContactTypeID: this.contactTypeID,
      SiteID: this.selectedSiteID,
      AgentName: this.selectedAgent.CollectorName,
      NoEmail: this.selectedAgent.Configuration.AllowContactsWithoutEmails,
      ExcludeUserNames: this.selectedAgent.Configuration.ExcludeUserNames,
      ExcludeEmailAddresses: this.selectedAgent.Configuration.ExcludeEmailAddresses,
      DistinguishedName: this.selectedAgent.Configuration.DistinguishedName,
      DefaultPasswordType: this.selectedAgent.Configuration.DefaultPasswordType,
      UpdateContactTypeForExistingContact: this.selectedAgent.Configuration.UpdateContactTypeForExistingContact,
      UpdateAccountTypeForExistingAccount: this.selectedAgent.Configuration.UpdateAccountTypeForExistingAccount,
      ServiceAccontDistinguishedName: this.selectedAgent.Configuration.ServiceAccontDistinguishedName,
      AccountTypeID: this.accountTypeID
    };

    this.portalImportService.updateCollector(request, this.selectedAgent.CollectorID)
      .subscribe(response => {
        if (response) {
          this.loader.hide();
          if (response.Success) {
            this.toastr.success(response.Message);
            this.getADSyncAgents();
            this.companyAgentsEditModal.hide();
          }
          else {
            this.toastr.error(response.Message);
          }
        }
      });
  }

  downloadUninstallAgent() {
    this.portalImportService.downloadADSyncUninstallAgent()
      .subscribe((response: any) => {
        if (response && response.Status === false && response.Message) {
          this.toastr.error(response.Message);
        }
      },
      (err) => {
        this.toastr.error(err);
      });
  }

  getPortalRotate() {
    var self = this;
    self.companyServices.getCollectors(self.clientId).pipe(
      takeUntil(self._ngUnsubscribe)
    ).subscribe(response => {
      self.loading = false;
      self.Collectors = response;
      
      self.paginatedCollectors = self.handlePagingCollectors(self.Collectors);

      this.lengthCollectorsSync = parseInt(this.Collectors.length);
      this.numPagesCollectorsSync = (this.lengthCollectorsSync % this.itemsPerPageCollectorsSync) == 0
        ? (this.lengthCollectorsSync / this.itemsPerPageCollectorsSync)
        : (Math.floor((this.lengthCollectorsSync / this.itemsPerPageCollectorsSync)) + 1);


    }, error => {
      self.loading = false;
      self.toastr.error(this.translate.instant('langGettingCollectorsError'));
      throw error;
    });
  }

  public changePagePortalRotate(event) {
    this.pageCollectorsSync = event.page + 1;
    const end = (event.first + +event.rows);
    this.paginatedCollectors = this.Collectors.slice(event.first, end);
  }

  onPageLengthChangeCollectorsSyncAgent(event) {
    this.itemsPerPageCollectorsSync = event.currentTarget.value;
    this.paginatedCollectors = this.Collectors.slice(0, this.itemsPerPageCollectorsSync);
    this.numPagesCollectorsSync = (this.lengthADSync % this.itemsPerPageCollectorsSync) == 0
      ? (this.lengthCollectorsSync / this.itemsPerPageCollectorsSync)
      : (Math.floor((this.lengthCollectorsSync / this.itemsPerPageCollectorsSync)) + 1);
    this.pageCollectorsSync = 1;
  }

  private handlePagingCollectors(originalArray: any[]): any[] {
    const length = originalArray.length;
    this.numPages = (length % this.itemsPerPageCollectorsSync) == 0
      ? (length / this.itemsPerPageCollectorsSync)
      : (Math.floor((length / this.itemsPerPageCollectorsSync)) + 1);

    return originalArray.slice(0, this.itemsPerPageCollectorsSync);
  }

  userList(collector) {
    var self = this;
    this.portalRotateUserListModal.show(collector, self.clientId);
  }

  public getContactsAccounts() {
   
    this.portalImportService.getContactsAccounts()
      .subscribe(response => {
        response.sort(this.sortContactAccount);
        this.contactsAccountsMain = response;
        var isContactsAccountsSel = this.contactsAccountsMain.find((obj) => obj.TypeID == this.contactsAccountsID);
        if (isContactsAccountsSel)
          this.selectedAgent.Data.Type = isContactsAccountsSel.TypeName;

        this.contactsAccounts = response.map(v => ({
          value: v.TypeID,
          label: v.TypeName
        }));

        this.contactsAccountsID = this.contactsAccountsID ? Number(this.contactsAccountsID) : this.contactsAccounts[0].value;
      });

  }

  sortContactAccount(a, b) {
    if (a.OrderPriority !== b.OrderPriority) {
      return a.OrderPriority - b.OrderPriority;
    } else {
      return a.TypeName.localeCompare(b.TypeName);
    }
  }

  editAgentPortalRotate(agent) {
    this.getContactsAccounts();

    if (agent.Data != null && !agent.Data['CollectorType']) {
      this.portalRortateAgentsEditModal.show();
      this.selectedAgent = agent;
      this.selectedAgent.Configuration = this.selectedAgent.Data;
      this.contactsAccountsID = this.selectedAgent.Data.TypeID.toString();
      this.PasswordPolicy = this.selectedAgent.Data.PasswordPolicy
    }
    else if (agent.Data != null && (agent.Data['CollectorType'] && agent.Data['CollectorType'] == 'Microsoft365')) {
      this.portalRortateAgents365EditModal.show();
      this.selectedAgent = agent;
      this.selectedAgent.Configuration = this.selectedAgent.Data;
      this.contactsAccountsID = this.selectedAgent.Data.TypeID.toString();
      this.PasswordPolicy = this.selectedAgent.Data.PasswordPolicy
    }
    else
      this.toastr.error(this.translate.instant('langGettingAgentConfig'));
  }

  updatePortalRotateAgent() {
    this.loader.show();
    if (this.selectedAgent.Data.TypeID != this.contactsAccountsID) {
      var isContactsAccountsSel = this.contactsAccountsMain.find((obj) => obj.TypeID == this.contactsAccountsID);
      if (isContactsAccountsSel)
        this.selectedAgent.Data.Type = isContactsAccountsSel.TypeName;
    }
    const request = {
      CollectorName: this.selectedAgent.Configuration.CollectorName,
      CollectorID: this.selectedAgent.CollectorID,
      TypeName: this.selectedAgent.Data.Type,
      TypeID: this.contactsAccountsID,
      ExcludeUserNames: this.selectedAgent.Configuration.ExcludeUserNames,
      ExcludeEmailAddresses: this.selectedAgent.Configuration.ExcludeEmailAddresses,
      DistinguishedName: this.selectedAgent.Configuration.DistinguishedName,
      PasswordPolicy: this.PasswordPolicy,
      Description: this.selectedAgent.Configuration.Description,
    };

    this.portalImportService.updatePortalRotateCollector(request, this.clientId)
      .subscribe(response => {
        if (response) {
          this.loader.hide();
          if (response.Status =='Success') {
            this.toastr.success(response.Message);
            this.getPortalRotate();
            this.portalRortateAgentsEditModal.hide();
          }
          else {
            this.toastr.error(response.Message);
          }
        }
      });
  }

  async updatePortalRotateAgent365() {
    try {
      this.loader.show();
      if (this.selectedAgent.Data.TypeID != this.contactsAccountsID) {
        var isContactsAccountsSel = this.contactsAccountsMain.find((obj) => obj.TypeID == this.contactsAccountsID);
        if (isContactsAccountsSel)
          this.selectedAgent.Data.Type = isContactsAccountsSel.TypeName;
      }
      const data = {
        Data: {
          AuthSettingID: this.selectedAgent.Data.AuthSettingID,
          TypeName: this.selectedAgent.Data.Type,
          TypeID: this.contactsAccountsID,
          PasswordPolicy: this.PasswordPolicy,
          AgentName: this.selectedAgent.Configuration.CollectorName,
          ExcludeEmailAddresses: this.selectedAgent.Configuration.ExcludeEmailAddresses
        }
      };

      const response = await this.portalImportService.savePortalRotateSetting(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
          this.getPortalRotate();
          this.portalRortateAgents365EditModal.hide();
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant("langErrorO365SavingAuthSetting"));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant("langErrorO365SavingAuthSetting"));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
}

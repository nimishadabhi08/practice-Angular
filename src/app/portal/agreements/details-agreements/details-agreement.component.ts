import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, NgZone} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AgreementsService } from './../agreements.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { Subscription, throwError } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { AddEditAgreementModal } from '../add-edit-agreement/add-edit-agreement.component';
import { KEYS } from '../../../services/keys';
import { AccessListModalComponent } from '../../../shared/access-list/access-list.component';
import { PWDAccessListModalComponent } from '../../../shared/pwd-access-list/pwd-access-list.component';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { finalize, concatMap } from 'rxjs/operators';
import { Title, DomSanitizer } from '@angular/platform-browser';
import { PortalDetailsBase } from '../../base-classes/portal-details-base';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { FileOpenSelectionComponent } from '../../../shared/file-open-selection/file-open-selection.component'
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { Tab } from '../../../shared/models/tab.model';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { parseBreadcrumbObjects } from '../../utils/base-details.utils';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { TranslateService } from '@ngx-translate/core';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';


declare let moment: any;

@Component({
  selector: 'details-agreement',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './details-agreement.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsAgreementModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'agreement-edit';
  @ViewChild('detailsAgreementModal') public detailsAgreementModal: ModalDirective;
  @ViewChild('addEditAgreementModal', { static: true }) addEditAgreementModal: AddEditAgreementModal;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @ViewChild('pwdAccessListModalComponent', { static: true }) pwdAccessListModalComponent: PWDAccessListModalComponent;
  @ViewChild('fileOpenSelection', { static: true }) fileOpenSelection: FileOpenSelectionComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;

  moment = moment;
  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;
  AggrementID = 0;
  ClientID: any = 0;
  interactions: any[] = [];
  logs: any;
  interactionCount: number = 0;
  public changeInfo: ChangeInfo;
  relationshipInfo: any[] = [];
  accountRelations: any[] = [];
  companyRelations: any[] = [];
  agreementRelations: any[] = [];
  configObjectRelations: any[] = [];
  contactRelation: any[] = [];
  facilityRelation: any[] = [];
  ipNetworkRelation: any[] = [];
  kbRelation: any[] = [];
  deviceRelation: any[] = [];
  documentRelation: any[] = [];
  siteRelation: any[] = [];
  cabinetRelation: any[] = [];
  agreement: any;
  readonly baseURL = this._config.config.rootURL;
  notes: any;
  showRevision: boolean = false;
  showRevisedText: boolean = false;
  revisedText: any;
  folderValue: any;
  showDiv: boolean = true;
  credentialValue: any;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  isError: boolean = false;
  errorMessage: string;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  select2Options: any = {
    theme: 'bootstrap',
    width: '100%',
    openOnEnter: true,
    // tslint:disable-next-line: no-shadowed-variable
    createSearchChoice: function (term, data) {
      if ($(data).filter(function () {
        return this.text.localeCompare(term) === 0;
      }).length === 0) {
        return { id: term, text: term };
      }
    },
  };
  relatedForms: any;
  objectKeys = Object.keys;
  activeFolderTab: string = 'list';
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string;
  noteDate: string;
  dateFormatForMoment: string;
  showFileRevisions: boolean = false;
  displayFileRevisions: boolean = false;
  FileRevisions = [];
  dateFormatForNg2Datetime: string;
  public o365Link: string;
  accessDeniedResponse: any = null;
  public templateTabs: Tab[];
  activeTabId: any;
  activeTabName: any;
  constructor(
    injector: Injector,
    private _config: AppConfig,
    private route: ActivatedRoute,
    private storageManager: LocalStoreManager,
    protected agreementsService: AgreementsService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    private loader: LoaderService,
    private translate: TranslateService,
    private ngZone: NgZone
  ) {
    super(injector);

    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.AggrementID = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getAgreement();
    });
  }

  select2Changed = (event) => { };


  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  ngOnInit(): void {
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'Agreement') {
      this.getAgreement();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  add() {
  }

  edit() {
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForNg2Datetime = response.DatePickerFormat.toLowerCase();
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(
      this.AggrementID, 'Agreement', this.ClientID).subscribe(response => {
        if (response) {
          this.interactionCount = response.InteractionsCount;
          this.interactions = response.Interactions;
          this.loader.hide();
          this.saveLoadedTab(tab.TabName);
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getLogs(tab: any) {
    this.loader.show();
    this.agreementsService.getLogs(this.AggrementID, this.ClientID).subscribe(response => {
      if (response) {
        this.logs = response;
        this.loader.hide();
        this.saveLoadedTab(tab.TabName);
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getChanges(tab: any) {
    this.loader.show();
    this.agreementsService.getChanges(this.AggrementID, this.ClientID).subscribe(response => {
      if (response) {
        this.changeInfo = response;
        this.loader.hide();
        this.saveLoadedTab(tab.TabName);
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.AggrementID, this.ClientID, 'Agreement').subscribe(response => {
      if (response) {
        this.relationshipInfo = response;
        if (this.relationshipInfo) {
          this.accountRelations = this.relationshipInfo.filter(x => x.ItemType == 'Account');
          this.companyRelations = this.relationshipInfo.filter(x => x.ItemType == 'Company');
          this.agreementRelations = this.relationshipInfo.filter(x => x.ItemType == 'Agreement');
          this.configObjectRelations = this.relationshipInfo.filter(x => x.ItemType == 'ConfigObject');
          this.contactRelation = this.relationshipInfo.filter(x => x.ItemType == 'Contact');
          this.facilityRelation = this.relationshipInfo.filter(x => x.ItemType == 'Facility');
          this.ipNetworkRelation = this.relationshipInfo.filter(x => x.ItemType == 'IPNetwork');
          this.kbRelation = this.relationshipInfo.filter(x => x.ItemType == 'KB');
          this.deviceRelation = this.relationshipInfo.filter(x => x.ItemType == 'Device');
          this.documentRelation = this.relationshipInfo.filter(x => x.ItemType == 'Document');
          this.siteRelation = this.relationshipInfo.filter(x => x.ItemType == 'Site');
          this.cabinetRelation = this.relationshipInfo.filter(x => x.ItemType == 'Cabinet');
        }
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  async getAgreement(val?: boolean) {
    try {
      const agreementResponse = await this.agreementsService.getAgreement(this.AggrementID, this.ClientID, 'View').toPromise();
      this.handleAgreementResponse(agreementResponse, val);

      const dropdown = await this.getDropdown(this.ClientID, agreementResponse, this.AggrementID, null);
      this.options.push({
        ItemIcon: 'fa fa-print',
        ItemName: 'Print'
      });

      if (this.agreement && this.agreement.hasOwnProperty('InOut')) {
        if (this.agreement.InOut === null || this.agreement.InOut === undefined || this.agreement.InOut === true) {
          dropdown.Items.push({
            ItemName: this.translate.instant('langMarkOut'),
            ItemIcon: 'fa fa-toggle-off',
            ItemValue: OptionValues.MarkOut,
          });
        }
        else {
          dropdown.Items.push({
            ItemName: this.translate.instant('langMarkIn'),
            ItemIcon: 'fa fa-toggle-on',
            ItemValue: OptionValues.MarkIn,
          });
        }
      }

      this.handleDropdownResponse(dropdown);
      this.checkNoteBit();
      if (val)
        this.resetTabs();
    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingAgreementsError'));

      this.router.navigate(['app/dashboard']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.agreement && (this.agreement.notebit || this.agreement.NoteBit) &&  this.shouldDisplayNoteBitWarning('agreement', this.AggrementID)) {
      this.displayNoteBitWarning();
    }
  }

  handleCompanyResponse(response) {
    if (response.AccessError) {
      this.errorMessage = response.AccessError;
    } else {
      if (response.clientname) {
        localStorage.setItem('company', response.clientname);
        localStorage.setItem('clientId', this.ClientID.toString());
        this.refreshCompanyName.emit();
      }
    }
  }

  handleAgreementResponse(response: any, val?: boolean): void {
    if (response) {
      this.agreement = response;
      this.generateDocumentOpenLink(this.agreement);
      if (this.agreement.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
        this.accessDeniedResponse = response;
      } else if (this.agreement.Error) {
        this.isError = true;
        this.errorMessage = this.agreement.Error;
      } else {
        this.isError = false;
        this.agreement.Notes = this.agreement.Notes == 'null' ? '' : this.agreement.Notes;
        if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
          this.getCredentials();
        }
        if (response.ClientName) {
          //localStorage.setItem('company', response.ClientName);
          //localStorage.setItem('clientId', this.ClientID.toString());
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.ClientName);
          this.refreshCompanyName.emit();
        }

        if (this.agreement.FilesRevisionCount > 0 && !this.agreement.FileDeleted)
          this.showFileRevisions = true;
        else
          this.showFileRevisions = false;

        const generalTab = document.getElementById('tab-General-detail');
        const generalTabContent = document.getElementById('tab-General');
        if (generalTab && generalTabContent) {
          generalTab.className = 'nav-link active';
          generalTabContent.className = 'tab-pane show active';
        }

        if (this.agreement.Tabs) {
          this.agreement.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }
          });

          this.resetRelations();
          if (this.utilities.shouldDisplayRelationships(this.current_user) && this.agreement.Tabs.find(x => x.TabName === 'Relationships')) {
            this.getRelationShips({ TabName: 'Relationships' });
          }

          this.templateTabs = this.agreement.Tabs.filter(x => x.TabType === 'Templates');
          this.agreement.Tabs = this.agreement.Tabs.filter(x => x.TabType !== 'Templates');

          if (this.agreement.Changes) {
            this.agreement.Tabs.push({ Count: this.agreement.ChangeCount, TabName: "Changes", TabType: "Tab" })
          }

          this.isSheetTab = false;
          this.isDrawTab = false;

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();
          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.agreement.Tabs = this.agreement.Tabs.filter((tab) => tab.TabName != 'Changes');
        }
        this.sharedService.setTitle(response.HTMLTitle);
        this.helpers.handleInOutResponse(response);

        this.objectsToBreadcrumb = parseBreadcrumbObjects(response);

        this.CheckPasswordAccess(response, this.current_user);
      }
    }
  }

  resetRelations() {
    this.relationshipInfo = [];
    this.relationshipInfo = [];
    this.accountRelations = [];
    this.companyRelations = [];
    this.agreementRelations = [];
    this.configObjectRelations = [];
    this.contactRelation = [];
    this.facilityRelation = [];
    this.ipNetworkRelation = [];
    this.kbRelation = [];
    this.deviceRelation = [];
    this.documentRelation = [];
    this.siteRelation = [];
    this.cabinetRelation = [];
  }

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  getRevisions() {
    this.agreementsService.getRevisions(this.ClientID, this.AggrementID, 'note')
      .subscribe(response => {
        if (response) {
          this.notes = response;
          this.showRevision = true;
        }
      }, error => {
        console.log(error);
      });
  }

  getImgRevisions() {
    this.agreementsService.getRevisions(this.ClientID, this.AggrementID, 'image')
      .subscribe(response => {
        if (response) {
          this.FileRevisions = response;
          this.removeDateTime();
          this.showFileRevisions = false;
          this.displayFileRevisions = true;
        }
      }, error => {
        console.log(error);
      });
  }

  removeDateTime() {
    this.FileRevisions.filter(x => {
      let index = x.SubmitDate.indexOf('T');
      x.SubmitDate = x.SubmitDate.substr(0, index);
      index = x.SubmitTime.indexOf('T');
      x.SubmitTime = x.SubmitTime.substr(index + 1);
    });
  }

  onChange(val) {
    this.showRevisedText = true;
    this.revisedText = this.sanitizer.bypassSecurityTrustHtml(val);
  }

  getFolders(tab: any) {
    this.folderValue = null;
    this.loader.show();
    this.agreementsService.getFolders(
      this.AggrementID, this.ClientID).subscribe(response => {
        response.Folders = response.Folders.filter(x => !x.Deleted);
        this.folderValue = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  expandSingle(i) {
    const folder = document.getElementById(`name_${i}`);
    folder.style.display = folder.style.display == 'block' ? 'none' : 'block';
  }

  expandAll() {
    this.showDiv = !this.showDiv;
  }

  getCredentials(tab?: any) {
    this.loader.show();
    this.sharedService.getCredentials(
      this.AggrementID, 'Agreement', this.ClientID).subscribe(response => {
        this.credentialValue = response;
        if (this.credentialValue['LocalCredentials'].length > 10) {
          this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
            return [item.Type];
          });
        }
        if (tab)
           this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  templateTab(tab) {
    this.activeTabId = tab.TabID;
    this.activeTabName = tab.TabName;
  }

  editModal(template) {
    const record = {
      AgreementID: this.AggrementID,
      clientid: this.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditAgreementModal.show(record);
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('agreement', this.AggrementID, this.agreement.Notes);
    this.isConfirmation = true;
    this.confirmationMessage = this.agreement.Notes;
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.agreement.notename;
    this.showUpOnceADay = "Agreement Popup is displayed once per day";
    this.noteDate = this.agreement.notedate;
  }

  deleteAgreement(agreement) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + agreement.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Agreement';
    this.confirmationId = agreement.AgreementID;
    this.confirmationType = 'Agreement';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Agreement': this.confirmDeleteAgreement(val);
        break;
      case 'RestoreAgreement': this.restoreFile(val);
        break;
      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteAgreement(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.AggrementID, this.ClientID, 'Agreement').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langAgreementDeleteSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langAgreementDeleteSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langDeleteAgreementsError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langDeleteAgreementsError'));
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

  downloadFile(agreement) {
    let url = `/portal3/ajax-updates/?rID=DownloadLicense`;
    if (agreement.AgreementID) {
      url += `&AgreementID=${agreement.AgreementID}`;
    }
    if (agreement.ClientID) {
      url += `&ClientID=${agreement.ClientID}`;
    }
    window.open(url, '_blank');
  }

  agreementAccessList(agreement) {
    const obj = {
      type: 'Agreement',
      itemID: agreement.AgreementID,
      clientID: agreement.ClientID
    };
    this.accessListModalComponent.show(obj);
  }

  accessList(agreement, option) {
    switch (option.option) {
      case 'Agreement Access':
        this.agreementAccessList(agreement);
        return;
      case 'PWD Access':
        this.pwdAccessList(agreement);
        return;
      case 'Turn Subscription on!':
        this.switchSubscription(agreement, option);
        return;
      case 'Turn Subscription off!':
        this.switchSubscription(agreement, option);
        return;
      case 'Password Changes':
        this.pwdChangeList();
        return;
      case 'Print':
        if (this.credentialValue || this.objectIncludeCredentials(agreement)) {
          this.displayPasswordsUnmasked.show();
        } else {
          this.printPDF();
        }

        return;
    }

    if (option.itemValue === OptionValues.MarkIn || option.itemValue === OptionValues.MarkOut) {
      this.toggleInOut({
        inOut: this.agreement.InOut === null || this.agreement.InOut === undefined || this.agreement.InOut === true ? false : true,
        id: this.agreement.AgreementID,
        clientID: this.agreement.ClientID,
      });
    }
  }

  public async printPDF(shouldGetPasswords?) {
    this.loader.show();
    this.displayPasswordsUnmasked.close();

    this.agreementsService.printPdf([{ AgreementID: this.agreement.AgreementID, ClientID: this.ClientID }], shouldGetPasswords).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj))
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, error => {
      this.toastr.error(this.translate.instant('langPrintingAgreementError'));
      this.loader.hide();
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, object.AgreementID, status, object.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.agreementsService.getDropdownOptions(this.ClientID, this.AggrementID);
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileChangingSubscription'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  pwdAccessList(agreement) {
    const obj = {
      type: 'Agreement',
      itemID: agreement.AgreementID,
      clientID: agreement.ClientID
    };
    this.pwdAccessListModalComponent.show(obj);
  }

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('Agreement', this.agreement.AgreementID, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.relatedForms = response;
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
      }, error => {
        this.loader.hide();
      });
  }

  getContact(contactID) {
    if (contactID) {
      this.router.navigate([`/app/contacts/${this.ClientID}/${contactID}`]);
    }
  }

  setFolderTab(tab: 'list' | 'gallery') {
    this.activeFolderTab = tab;
  }

  fetchFolderGallery(folder) {
    if (!folder.gallery) {
      this.loader.show();
      this.sharedService.getFolderGallery(folder.ItemID, this.ClientID, folder.ItemType, folder.FolderID).subscribe(res => {
        if (res.files) {
          folder.gallery = res.files;
          this.loader.hide();
        }
      });
    }
  }

  public navigateToO365Event(link: string) {
    this.loader.show();
    this.sharedService.getO365Link(link).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.Success === true && response.link) {
        window.open(response.link, '_blank');
      } else {
        if (response.hasOwnProperty("Message"))
          this.toastr.error(response.Message);
        else
          this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileOpeningO365'));
      throw error;
    });
  }

  goToForms(form) {
    return [`/app/forms/${this.ClientID}/${form.FormInstanceID}`];
  }

  openSelectionModal(item) {
    this.fileOpenSelection.show(item);
  }

  downloadRevisionFile(item) {
    const url = item.v3Href;
    window.open(url, '_self');
  }

  onTabClick(tab: any) {
    if (tab.TabName == 'Folders' && this.shouldLoadTab(tab.TabName))
      this.getFolders(tab);
    else if (tab.TabName == 'Credentials' && this.shouldLoadTab(tab.TabName))
      this.getCredentials(tab);
    else if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractions(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Logs' && this.shouldLoadTab(tab.TabName))
      this.getLogs(tab);
    else if (tab.TabName == 'Changes' && this.shouldLoadTab(tab.TabName))
      this.getChanges(tab);
    else if (tab.TabName == 'Map' && this.shouldLoadTab(tab.TabName)) { }
    //  this.getMap(tab);
    else if (tab.TabName == 'Forms' && this.shouldLoadTab(tab.TabName))
      this.getRelatedForms(tab);
    else if (tab.TabName == 'Sheets') {
      this.isSheetTab = true;
    }
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.detailedNotes.getDetailedNotes(this.AggrementID, this.ClientID, "Agreement");
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
  }

  showDiagram() {
    this.relationShipDiagram.show(this.AggrementID, "Agreement", this.agreement.Title);
  }


  confirmRestoreFile(file) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to restore ' + file.FileName + '?';
    this.confirmationMessageHeader = 'Restore Agreement';
    this.confirmationId = file;
    this.confirmationType = 'RestoreAgreement';
    this.confirmationWithoutCancel = false;
  }

  restoreFile(file) {
    this.sharedService.restoreFileRevision(
      file.RevisionID, this.AggrementID, 'Agreement', this.ClientID).subscribe(response => {
        if (response) {
          if (response.Status && response.Status == false) {
            this.toastr.error(response.Message);
          }
          else {
            this.agreement.FileName = file.FileName;
            this.FileRevisions = response;
            this.toastr.success(this.translate.instant('langFileRestoreSuccess'));
          }
        }
        this.closeConfirmation();
      }, error => {
        console.log('error: ', error);

      });
  }

  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.agreement.Notes = revision[0].RevisionText;
    }
    else
      this.showRevision = false;
  }
  /**
   * Toggles/marks the object as in or out.
   * 
   * @param val is the value to be sent to the endpoint.
   */
  toggleInOut(val: MarkInOutModel) {
    this.confirmStatusModal.show(val, 'Agreement');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.agreement.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.agreement.AlertActive = response.AlertActive;
    const option = this.agreement.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
    if (response.inOut === null || response.inOut === undefined || response.inOut === true) {
      option.ItemName = this.translate.instant('langMarkOut');
      option.ItemIcon = 'fa fa-toggle-off';
      option.ItemValue = OptionValues.MarkOut;
    }
    else {
      option.ItemName = this.translate.instant('langMarkIn');
      option.ItemIcon = 'fa fa-toggle-on';
      option.ItemValue = OptionValues.MarkIn;
    }
    this.handleDropdownResponse(this.agreement.ObjectOptions);
  }

  pwdChangeList() {
    const obj = {
      type: 'Agreement',
      itemID: this.AggrementID,
      clientID: this.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  toogleClickEvent(template) {
    this.editModal(template);
  }


  generateDocumentOpenLink(agreement) {
    let url = `/portal3/ajax-updates/?rID=DownloadLicense`;
    if (agreement.AgreementID) {
      url += `&AgreementID=${agreement.AgreementID}`;
    }
    if (agreement.ClientID) {
      url += `&ClientID=${agreement.ClientID}`;
    }
    this.documentOpenLink = url;
  }
}

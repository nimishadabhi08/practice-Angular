import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, NgZone } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DocumentService } from './../document.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Subscription, throwError } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { AddEditDocumentModal } from '../edit-document/add-edit-document.component';
import { KEYS } from '../../../services/keys';
import { AccessListModalComponent } from '../../../shared/access-list/access-list.component';
import { PWDAccessListModalComponent } from '../../../shared/pwd-access-list/pwd-access-list.component';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { Title, DomSanitizer } from '@angular/platform-browser';
import { PortalDetailsBase } from '../../base-classes/portal-details-base';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { finalize, concatMap } from 'rxjs/operators';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { ObjectType } from '../../../shared/models/enums/object-type.enum';
import { TranslateService } from '@ngx-translate/core';
import { FileOpenSelectionComponent } from '../../../shared/file-open-selection/file-open-selection.component'
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { parseBreadcrumbObjects } from '../../utils/base-details.utils';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { NoteRevisionsComponent } from '../../../shared/note-revisions/note-revisions.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';

declare let moment: any;

@Component({
  selector: 'details-document',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './details-document.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsDocumentModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'document-edit';
  @ViewChild('detailsDocumentModal') public detailsDocumentModal: ModalDirective;
  @ViewChild('addEditDocumentModal', { static: true }) public addEditDocumentModal: AddEditDocumentModal;
  @ViewChild('accessListModalComponent', { static: true }) accessListModalComponent: AccessListModalComponent;
  @ViewChild('pwdAccessListModalComponent', { static: true }) pwdAccessListModalComponent: PWDAccessListModalComponent;
  @ViewChild('fileOpenSelection', { static: true }) fileOpenSelection: FileOpenSelectionComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;
  /*@ViewChild('noteRevisions', { static: true }) public noteRevisionsModal: NoteRevisionsComponent;*/
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;


  moment = moment;
  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;

  interactions: any[] = [];
  docInfo: any;
  documentId = 0;
  ClientID: any = 0;
  interactionCount: number;
  logs: any;
  public changeInfo: ChangeInfo;
  relationshipInfo: any[] = [];
  accountRelations: any[] = [];
  companyRelations: any[] = [];
  isError: boolean = false;
  agreementRelations: any[] = [];
  configObjectRelations: any[] = [];
  contactRelation: any[] = [];
  facilityRelation: any[] = [];
  ipNetworkRelation: any[] = [];
  kbRelation: any[] = [];
  deviceRelation: any[] = [];
  document: any;
  templateTabs: any[] = [];
  documentRelation: any[] = [];
  siteRelation: any[] = [];
  cabinetRelation: any[] = [];
  folderValue: any;
  showDiv: boolean = true;
  private readonly baseURL = this._config.config.rootURL;
  credentialValue: any;
  templates: any[] = [];
  isTemplateTab: boolean = false;
  templateTabId: any;
  imageSrc: string = '';
  errorMessage: string = '';
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  showRevision: boolean = false;
  notes: any;
  revisedText: any;
  showRevisedText: boolean = false;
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
  o365Link: string;
  accessDeniedResponse: any = null;
  activeTabId: any;

  constructor(
    injector: Injector,
    private translate: TranslateService,
    private _config: AppConfig,
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected documentService: DocumentService,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    private ngZone: NgZone,
    private loader: LoaderService,
  ) {
    super(injector);

    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.documentId = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getDocument();
      this.imageSrc = '/api/portal4/updates/?rID=Image&DocumentID=' + this.documentId + '&ClientID=' + this.ClientID;
    });

  }

  ngOnInit(): void {
  }

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'Document') {
      this.getDocument();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  async getDocument(val?) {
    try {
      const documentResponse = await this.documentService.getDocument(this.documentId, this.ClientID, 'View').toPromise();
      this.handleDocumentResponse(documentResponse, val);
      this.interactionCount = 0;
      this.interactions = [];
      const dropdown = await this.getDropdown(this.ClientID, documentResponse, this.documentId, 'Document');

      if (this.document && this.document.hasOwnProperty('InOut')) {
        if (this.document.InOut === null || this.document.InOut === undefined || this.document.InOut === true) {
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
        this.toastr.error(this.translate.instant('langGettingDocumentError'));

      this.router.navigate(['app/documents']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.document) {
      if (this.document.notebit || this.document.NoteBit && this.shouldDisplayNoteBitWarning('document', this.documentId)) {
        this.displayNoteBitWarning();
      }
    }
  }


  handleDocumentResponse(response: any, val?: any): any {
    if (response) {
      if (response.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
        this.accessDeniedResponse = response;
      }
      else if (response.Error) {
        this.isError = true;
        this.errorMessage = response.Error;
      } else {
        this.document = response;
        this.generateDocumentOpenLink(this.document);
        this.isError = false;
        if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
          this.getCredentials();
        }
        localStorage.setItem('userID', this.document.UserID);

        this.changeDocTitle();
        this.document.Doc = (this.document.Doc == null || this.document.Doc == 'null') ? '' : this.document.Doc;

        if (this.document.FilesRevisionCount > 0 && !this.document.FileDeleted)
          this.showFileRevisions = true;
        else
          this.showFileRevisions = false;

        if (response.ClientName) {
          //localStorage.setItem('company', response.ClientName);
          //localStorage.setItem('clientId', this.ClientID.toString());
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.ClientName);
          this.refreshCompanyName.emit();
        }

        const generalTab = document.getElementById('tab-General-detail');
        const generalTabContent = document.getElementById('tab-General');
        if (generalTab && generalTabContent) {
          generalTab.className = 'nav-link active';
          generalTabContent.className = 'tab-pane show active';
        }

        if (this.document.Tabs) {
          this.document.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }
          });

          this.templateTabs = this.document.Tabs.filter(x => x.TabType === 'Templates');
          this.document.Tabs = this.document.Tabs.filter(x => x.TabType !== 'Templates');

          if (this.document.Changes) {
            this.document.Tabs.push({ Count: this.document.ChangeCount, TabName: "Changes", TabType: "Tab" })
          }

          this.isSheetTab = false;
          this.isDrawTab = false;

          this.resetRelations();
          if (this.utilities.shouldDisplayRelationships(this.current_user) && this.document.Tabs.find(x => x.TabName === 'Relationships')) {
            this.getRelationShips({ TabName: 'Relationships' });
          }

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();
          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.document.Tabs = this.document.Tabs.filter((tab) => tab.TabName != 'Changes');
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

  changeDocTitle() {
    const index = this.document.Title.indexOf('-');
    this.document.Title = this.document.Title.substr(0, index - 1);
  }

  close() {
    this.detailsDocumentModal.hide();
  }

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(
      this.documentId, 'Document', this.ClientID).subscribe(response => {
        if (response) {
          this.interactionCount = response.InteractionCount;
          this.interactions = response.Interactions;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  getLogs(tab: any) {
    this.loader.show();
    this.documentService.getLogs(this.documentId, this.ClientID).subscribe(response => {
      if (response) {
        this.logs = response;
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getChanges(tab: any) {
    this.loader.show();
    this.documentService.getChanges(this.documentId, this.ClientID).subscribe(response => {
      if (response) {
        this.changeInfo = response;
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.documentId, this.ClientID, 'Document').subscribe(response => {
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
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getFolders(tab: any) {
    this.folderValue = null;
    this.loader.show();
    this.sharedService.getFolders(
      this.documentId, this.ClientID, 'Document').subscribe(response => {
        if (response) {
          response.Folders = response.Folders.filter(x => !x.Deleted);
          this.folderValue = response;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  expandAll() {
    this.showDiv = !this.showDiv;
  }

  expandSingle(i) {
    const folder = document.getElementById(`name_${i}`);
    folder.style.display = folder.style.display == 'block' ? 'none' : 'block';
  }

  expandCreds(i) {
    const creds = document.getElementById(`creds_${i}`);
    creds.style.display = (creds.style.display == 'block' || creds.style.display == '') ? 'none' : 'block';
  }

  getCredentials(tab?: any) {
    this.loader.show();
    this.sharedService.getCredentials(
      this.documentId, 'Document', this.ClientID).subscribe(response => {
        if (response) {
          this.credentialValue = response;
          if (this.credentialValue['LocalCredentials'].length > 10) {
            this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
              return [item.Type];
            });
          }
          if (tab)
            this.saveLoadedTab(tab.TabName);
        }

        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  getRevisions() {
    this.documentService.getRevisions(this.ClientID, this.documentId, 'note')
      .subscribe(response => {
        if (response) {
          this.notes = response;
          this.showRevision = true;
          //this.noteRevisionsModal.show(this.notes, "Document", this.documentId, this.ClientID);
        }
      }, error => {
        console.log(error);
      });
  }

  getImgRevisions() {
    this.documentService.getRevisions(this.ClientID, this.documentId, 'image')
      .subscribe(response => {
        if (response) {
          this.FileRevisions = response;
          this.showFileRevisions = false;
          this.displayFileRevisions = true;
        }
      }, error => {
        console.log(error);
      });
  }

  onChange(val) {
    this.showRevisedText = true;
    this.revisedText = this.sanitizer.bypassSecurityTrustHtml(val);

    const successMessageList = document.querySelectorAll('.copySuccessMessage');
    successMessageList.forEach(i => {
      if (i && !i.classList.contains('d-none')) {
        i.classList.add('d-none');
      }
    });
  }

  copyTextToClipboard(event, htmlString: string) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = htmlString;

    const selBox = document.createElement('textarea');
    selBox.style.position = 'fixed';
    selBox.style.left = '0';
    selBox.style.top = '0';
    selBox.style.opacity = '0';
    selBox.value = wrapper.firstElementChild.innerHTML;
    document.body.appendChild(selBox);
    selBox.focus();
    selBox.select();
    document.execCommand('copy');
    document.body.removeChild(selBox);

    const clickedButton = event.target;
    const successMessage = clickedButton.nextElementSibling;
    successMessage.classList.remove('d-none');
  }

  getDropdownOptions() {
    this.sharedService.getDropdownOptions(
      this.ClientID, this.documentId, 'Document'
    ).subscribe(response => {
      this.options = [];
      if (response) {
        this.options.push({
          option: 'Delete',
          value: response.ObjectOptions.split('"Delete":')[1].split('",')[0].split('"')[1] ? response.ObjectOptions.split('"Delete":')[1].split('",')[0].split('"')[1] : 'false'
        });
        this.options.push({
          option: 'Edit',
          value: response.ObjectOptions.split('"Edit":')[1].split('",')[0].split('"')[1] ? response.ObjectOptions.split('"Edit":')[1].split('",')[0].split('"')[1] : 'false'
        });
        const optionLength = response.ObjectOptions.split('"ItemName":').length;
        for (let i = 1; i < optionLength; i++) {
          this.options.push({
            option: response.ObjectOptions.split('"ItemName":')[i].split('",')[0].split('"')[1] ? response.ObjectOptions.split('"ItemName":')[i].split('",')[0].split('"')[1] : '',
            value: 'true',
            icon: response.ObjectOptions.split('"ItemIcon":')[i].split('",')[0].split('"')[1] ? response.ObjectOptions.split('"ItemIcon":')[i].split('",')[0].split('"')[1] : ''
          });
        }
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  editModal(template) {
    const record = {
      DocumentID: this.documentId,
      clientid: this.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditDocumentModal.show(record);
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('document', this.documentId, this.document.Doc);
    this.isConfirmation = true;
    this.confirmationMessage = this.document['Doc'];
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.document.notename;
    this.showUpOnceADay = "Document Popup is displayed once per day";
    this.noteDate = this.document.notedate;
  }

  deleteDocument(document) {
    const current_user = JSON.parse(localStorage.getItem('current_user'));
    if (document.DocumentID == current_user['varRebrandSmallLogo'] || document.DocumentID == current_user['varRebrandFavLogo'] || document.DocumentID == current_user['Logo']) {
      this.toastr.error(this.translate.instant('langUnableToDeleteBrandingAndReporting'), null, { timeOut: 5000, positionClass: 'toast-top-left' });
      return
    }
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + document.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Document';
    this.confirmationId = document.DocumentID;
    this.confirmationType = 'Document';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Document': this.confirmDeleteDocument(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
      case 'RestoreDocument': this.restoreFile(val);
        break;
    }
  }

  confirmDeleteDocument(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.documentId, this.ClientID, 'Document').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langDocumentDeleteSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langDocumentDeleteSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langDocumentDeleteError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langDocumentDeleteError'));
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

  downloadFile(document) {
    let url = `/portal3/ajax-updates/?rID=DownloadDoc`;
    if (document.DocumentID) {
      url += `&DocumentID=${document.DocumentID}`;
    }
    if (document.ClientID) {
      url += `&ClientID=${document.ClientID}`;
    }
    window.open(url, '_blank');
  }

  documentAccessList(document) {
    const obj = {
      type: 'Document',
      itemID: document.DocumentID,
      clientID: document.ClientID
    };
    this.accessListModalComponent.show(obj);
  }

  accessList(document, option) {
    switch (option.option) {
      case 'Document Access':
        this.documentAccessList(document);
        return;
      case 'PWD Access':
        this.pwdAccessList(document);
        return;
      case 'Turn Subscription on!':
        this.switchSubscription(document, option);
        return;
      case 'Turn Subscription off!':
        this.switchSubscription(document, option);
        return;
      case 'Copy Document':
        this.copyObject(ObjectType.Document, document.DocumentID, this.ClientID);
        break;
      case 'Password Changes':
        this.pwdChangeList();
        return;
      case 'Print':
        if (this.credentialValue || this.objectIncludeCredentials(document)) {
          this.displayPasswordsUnmasked.show();
        } else {
          this.printPDF();
        }

        return;
    }

    if (option.itemValue === OptionValues.MarkIn || option.itemValue === OptionValues.MarkOut) {
      this.toggleInOut({
        inOut: this.document.InOut === null || this.document.InOut === undefined || this.document.InOut === true ? false : true,
        id: this.document.DocumentID,
        clientID: this.document.ClientID,
      });
    }
  }

  public async printPDF(event?) {
    this.loader.show();
    this.displayPasswordsUnmasked.close();

    this.documentService.printPdf([{ DocumentID: this.documentId, ClientID: this.ClientID }], event).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj))
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, error => {
      this.toastr.error(this.translate.instant('langPrintingDocumentError'));
      this.loader.hide();
      throw error;
    });
  }

  private copyObject(objectType: ObjectType, objectId: number, clientId: number) {
    this.sharedService.copyObject(objectType, objectId, clientId).subscribe(response => {
      if (response.Success === false) this.toastr.error(response.Message);
      if (response.Success === true) {
        this.toastr.success(response.Message);
        this.router.navigate([`app/documents/${this.ClientID}/${response.DocumentID}`]);
      }
    }, error => {
      this.toastr.error(this.translate.instant('langCopyingObjectError'));
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, object.DocumentID, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.documentId, 'Document');
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileChangingSubscription'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  pwdAccessList(document) {
    const obj = {
      type: 'Document',
      itemID: document.DocumentID,
      clientID: document.ClientID
    };
    this.pwdAccessListModalComponent.show(obj);
  }

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('Document', this.document.DocumentID, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.relatedForms = response;
          this.saveLoadedTab(tab.TabName);
        }
        this.loader.hide();
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  print(document) {
    const url = `
      ${this._config.config.rootURL}
      /portal3/ajax-print/?rID=Document&DocumentID=${document.DocumentID}&Method=View&ClientID=${this.ClientID}
    `;

    window.open(url, '_blank');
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

  copyToClipboard(value: string) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langLinkCopied'));
    else
      this.toastr.error(this.translate.instant('langLinkCopiedError'));
  }

  navigateToUrl(value) {
    let httpType = 'http';
    // 
    if (this.current_user && this.current_user.BrandingHostName
      && window.location.toString().includes(this.current_user.BrandingHostName)) {
      httpType = 'https';
    }

    const url = `${httpType}://${value.split('//')[1]}`;

    window.open(url, '_blank');
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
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
    window.open(url, '_blank');
  }

  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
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
    else if (tab.TabName == 'Forms' && this.shouldLoadTab(tab.TabName))
      this.getRelatedForms(tab);
    else if (tab.TabName == 'Sheets') {
      this.isSheetTab = true;
    }
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.detailedNotes.getDetailedNotes(this.documentId, this.ClientID, "Document");
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
  }
  showDiagram() {
    this.relationShipDiagram.show(this.documentId, "Document", this.document.Title);
  }

  /**
   * Toggles/marks the object as in or out.
   * 
   * @param val is the value to be sent to the endpoint.
   */
  toggleInOut(val: MarkInOutModel) {
    this.confirmStatusModal.show(val, 'Document');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.document.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.document.AlertActive = response.AlertActive;
    const option = this.document.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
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
    this.handleDropdownResponse(this.document.ObjectOptions);
  }

  /** Reloads an image.
   * 
   * @param imageId is the image id to reload
   */
  reloadImage(imageId) {
    const img = document.getElementById(imageId) as HTMLImageElement;
    if (img && img.src && img.src.length > 0) {
      const path = img.src;
      let imageObject: any = document.getElementById(imageId);
      imageObject.src = path + `&timestamp=${(new Date()).getTime()}`;
    }
  }

  confirmRestoreFile(file) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to restore ' + file.FileName + '?';
    this.confirmationMessageHeader = 'Restore Document';
    this.confirmationId = file;
    this.confirmationType = 'RestoreDocument';
    this.confirmationWithoutCancel = false;
  }

  restoreFile(file) {

    this.sharedService.restoreFileRevision(
      file.RevisionID, this.documentId, 'Document', this.ClientID).subscribe(response => {
        if (response) {
          if (response.Status && response.Status == false) {
            this.toastr.error(response.Message);

          }
          else {
            this.document.FileName = file.FileName;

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
        this.document.Doc = revision[0].RevisionText;
    }
    else
      this.showRevision = false;
  }


  pwdChangeList() {
    const obj = {
      type: 'Document',
      itemID: this.documentId,
      clientID: this.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  toogleClickEvent(template) {
    this.editModal(template);
  }

  generateDocumentOpenLink(document) {
    let url = `/portal3/ajax-updates/?rID=DownloadDoc`;
    if (document.DocumentID) {
      url += `&DocumentID=${document.DocumentID}`;
    }
    if (document.ClientID) {
      url += `&ClientID=${document.ClientID}`;
    }
    this.documentOpenLink = url;
  }

}

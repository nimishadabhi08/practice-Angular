import {
  Component,
  HostBinding,
  OnInit,
  ViewChild,
  ViewEncapsulation,
  NgZone,
  Output,
  EventEmitter,
  OnDestroy,
  Injector,
  AfterViewChecked
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsService } from '../forms.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { MapsAPILoader, GoogleMapsAPIWrapper } from '@agm/core';
import { AgmMap } from '@agm/core';
import { AppConfig } from '../../../app.config';
import { AddEditFormModal } from '../add-edit-form-instance/add-edit-forms.component';
import { KEYS } from '../../../services/keys';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { finalize, concatMap } from 'rxjs/operators';
import { Title } from '@angular/platform-browser';
import { PortalDetailsBase } from '../../base-classes/portal-details-base';
import { DateFormatService } from '../../../services/date-format.service';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { Subscription, throwError } from 'rxjs';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { Helpers } from '../../../core/helpers/customHelpers';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { TranslateService } from '@ngx-translate/core';

declare const google: any;
declare let moment: any;

@Component({
  selector: 'details-form',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './details-form.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsFormModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'form-edit';
  @ViewChild('detailsAccountModal') public detailsAccountModal: ModalDirective;
  @ViewChild('addEditFormModal', { static: true }) addEditFormModal: AddEditFormModal;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;

  moment = moment;
  showDiv: boolean = true;
  public agmMap: AgmMap;
  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;
  loginPopUp: boolean = false;
  showUsername: boolean = false;
  showPassword: boolean = false;
  templateTabs: any;
  templateFields: any;
  formsValue: any;
  Fields: any[] = [];
  referenceIds: any[] = [];

  select2Options: any = {
    theme: 'bootstrap',
    width: '100%',
    // matcher: true,
    // allowClear: true,
    // multiple: true,
    // closeOnSelect: false,
    openOnEnter: true,
    createSearchChoice: function (term, data) {
      if ($(data).filter(function () {
        return this.text.localeCompare(term) === 0;
      }).length === 0) {
        return { id: term, text: term };
      }
    },
    // data: [{ id: 0, text: 'story' }, { id: 1, text: 'bug' }, { id: 2, text: 'task' }]
  };
  FormID = 0;
  ClientID = 0;
  forms: any;
  folderValue: any;
  credentialValue: any;
  interactions: any[] = [];
  logs: any;
  public changeInfo: ChangeInfo;
  locations: any[] = [];
  lat: number;
  lng: number;
  info: string = ' ';

  zoom: number = 16;
  protected map: any;
  geocoder: any;
  fitbound: boolean = true;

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
  PasswordSpelling: any;
  UserSpelling: any;
  spellUserName: boolean = false;
  spellUserPassword: boolean = false;
  notes: any;
  showRevision: boolean = false;
  revisedText: any;
  showRevisedText: boolean = false;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  readonly baseURL = this._config.config.rootURL;
  options: any[] = [];
  isError: boolean = false;
  errorMessage: string;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string;
  noteDate: string;
  dateFormatForMoment: string;

  isDisplayFormSection: boolean = false;
  accessDeniedResponse: any = null;
  activeFolderTab: string = "list";
  ID: string = '';
  isDelete: boolean = false;
  constructor(
    injector: Injector,
    private _config: AppConfig,
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected formsService: FormsService,
    public mapsApiLoader: MapsAPILoader,
    private zone: NgZone,
    private wrapper: GoogleMapsAPIWrapper,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    super(injector);

    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.FormID = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] && params['id'] != 0 ? params['id'] : '';
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getForm();
    });


    this.forms = {
      Name: '',
      ClientID: 0,
      ExpireDate: undefined,
      Description: '',
      Representative: '',
      WebSite: '',
      TechTel: '',
      SalesTel: '',
      Fax: 0,
    };

  }

  ngOnInit(): void {
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')
    if (init && init == 'Form Instance') {
      this.getForm();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
  }

  async getForm(val?) {

    try {

      this.isDisplayFormSection = false;
      const formResponse = await this.formsService.getForms(this.FormID, this.ClientID, 'View').toPromise();
      this.handleFormResponse(formResponse, val);
      this.ID = formResponse.FormID;
      if (!formResponse.Error) {
        const dropdown = await this.getDropdown(this.ClientID, formResponse, this.FormID, 'Form');
        dropdown.Items = [];
        dropdown.Items.push({
          ItemIcon: 'fa fa-print',
          ItemName: 'Print'
        });

        this.handleDropdownResponse(dropdown);
        this.checkNoteBit();
        if (val)
          this.resetTabs();
      }

    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingDocError'));

      this.router.navigate(['app/forms']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.formsValue && (this.formsValue.NoteBit || this.formsValue.noteBit) && this.shouldDisplayNoteBitWarning('formsValue', this.FormID)) {
      this.displayNoteBitWarning();
    }
  }


  handleFormResponse(response: any, val?: any): any {
    if (response) {
      if (response.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
        this.accessDeniedResponse = response;
      }
      else if (response.Error) {
        this.isError = true;
        this.errorMessage = response.Error;
      }
      else {
        this.isError = false;
        this.forms = response;
        this.changeFormTitle();

        this.formsValue = response;

        if (response.clientname) {
          //localStorage.setItem('company', response.ClientName);
          //localStorage.setItem('clientId', this.ClientID.toString());
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.clientname);
          this.refreshCompanyName.emit();
        }

        if (this.forms.notes) {
          this.forms.notes = this.forms.notes.replace("null", "");
        }

        const generalTab = document.getElementById('tab-General-detail');
        const generalTabContent = document.getElementById('tab-General');
        if (generalTab && generalTabContent) {
          generalTab.className = 'nav-link active';
          generalTabContent.className = 'tab-pane show active';
        }

        if (this.forms.Tabs) {
          this.forms.Tabs = this.forms.Tabs.filter(x => x.TabName != 'Logs');
          this.forms.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }

            if (x.TabName == 'Form') {
              this.templateTab(x.TabID);
              this.isDisplayFormSection = true;
            }
          });

          this.resetRelations();
          if (this.utilities.shouldDisplayRelationships(this.current_user) && this.forms.Tabs.find(x => x.TabName === 'Relationships')) {
            this.getRelationShips({ TabName: 'Relationships' });
          }

          if (this.forms.Changes) {
            this.forms.Tabs.push({ Count: this.forms.ChangeCount,TabName: "Changes", TabType: "Tab" })
          }

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();
          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.forms.Tabs = this.forms.Tabs.filter((tab) => tab.TabName != 'Changes');

        }
        this.sharedService.setTitle(response.HTMLTitle);
        // this.templateTabs = this.forms.Tabs.filter(x => x.TabType == "Templates");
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

  changeFormTitle() {
    const index = this.forms.Title.indexOf('-');
    this.forms.Title = this.forms.Title.substr(0, index - 1);
  }

  templateTab(tabId) {
    if (tabId == 0)
      tabId = -1;
    const newResponse = [];
    this.loader.show();
    this.templates = [];
    Helpers.handleTemplateData(this.FormID);
    localStorage.removeItem('isError');

    this.forms.Form.map(x => {
      x.Fields.map(y => {
        if (y.FieldType == 'date') {
          if (y.FieldValue) {
            y.FieldValue = new Date(y.FieldValue);
          }
        }
        if (y.FieldType == 'object') {
          if (!y.FieldValue) {
            y.FieldValue = [];
          }
        }
        if (y.FieldType == 'password') {
          if (!y.FieldValue) {
            y.FieldValue = { Password: '' };
          }
        }
      });
    });

    const templatesData = localStorage.getItem('templateData') != '' ? JSON.parse(localStorage.getItem('templateData')) : undefined;
    if (templatesData) {
      // if (templatesData.filter(x => x.templateId == tabId).length > 0)
      //   response[0].Fields = templatesData.filter(x => x.templateId == tabId)[0].fields;
      this.templates = this.forms.Form;
    } else
      this.templates = this.forms.Form;
    this.isTemplateTab = true;
    this.templateTabId = tabId;
    this.forms.Form.map((x) => {
      if (newResponse.filter(z => z.SectionID == x.SectionID).length) {
        const section = newResponse.filter(z => z.SectionID == x.SectionID)[0];
        section.Fields = section.Fields.concat(x.Fields);
      } else {
        newResponse.push(x);
      }
    });

    this.loader.hide();
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.FormID, this.ClientID, 'FormInstance').subscribe(response => {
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
    this.sharedService.getFolders(this.FormID, this.ClientID, 'FormInstance').subscribe(response => {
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

  getInteractions(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.FormID, 'FormInstance', this.ClientID).subscribe(response => {
      if (response) {
        this.interactions = response.Interactions;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });

  }

  getChanges(tab: any) {
    this.loader.show();
    this.sharedService.getChanges(this.FormID, this.ClientID, 'FormInstance').subscribe(response => {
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

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('formsValue', this.FormID, this.forms.notes);
    this.isConfirmation = true;
    this.confirmationMessage = this.forms.notes;
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.forms.notename;
    this.showUpOnceADay = "Form Popup is displayed once per day";
    this.noteDate = this.forms.notedate;
  }

  deleteForm(form) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + form.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Form';
    this.confirmationId = form.FormInstanceID;
    this.confirmationType = 'FormInstance';
    this.confirmationWithoutCancel = false;
    this.isDelete = true;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'FormInstance': this.confirmDeleteForm(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteForm(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.FormID, this.ClientID, 'FormInstance').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langFormDeletedSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langFormDeletedSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langFormDeletingError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langFormDeletingError'));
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

  editModal(template) {
   
    const obj = {
      formID: this.FormID,
      clientID: this.ClientID,
      page: 'detail',
      template: template,
      ID:this.ID
    };
    this.addEditFormModal.show(obj);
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

  public accessList(object, option) {
    switch (option.option) {
      case 'Turn Subscription on!':
        this.switchSubscription(object, option);
        break;
      case 'Turn Subscription off!':
        this.switchSubscription(object, option);
        break;
      case 'Print':
        if (this.objectIncludeCredentials(object)) {
          this.displayPasswordsUnmasked.show();
        }
        else {
          this.printPDF();
        }
        break;
    }
  }

  async printPDF() {
    this.displayPasswordsUnmasked.close();
    this.loader.show();

    this.formsService.printPdf([{ FormID: this.FormID, ClientID: this.ClientID }]).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj)),
    ).subscribe(res => {
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langPrintingFormError'));
      this.loader.hide();
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, object.FormID, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.FormID, 'Form');
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileChangingSubscription'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }


  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    if (tab.TabName == 'Folders' && this.shouldLoadTab(tab.TabName))
      this.getFolders(tab);
    else if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractions(tab);
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Changes' && this.shouldLoadTab(tab.TabName))
      this.getChanges(tab);
    else if (tab.TabName == 'Sheets') {
      this.isSheetTab = true;
    }
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Detailed Notes' && this.shouldLoadTab(tab.TabName)) {
      this.detailedNotes.getDetailedNotes(this.FormID, this.ClientID, "Form");
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
  }

  showDiagram() {
    this.relationShipDiagram.show(this.FormID, "FormInstance", this.forms.Title);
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

  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.forms.notes = revision[0].RevisionText;
    }
    else
      this.showRevision = false;
  }


  transformTimeDiff(minutes: number): string {
    if (isNaN(minutes) || minutes < 0) {
      return;
    }

    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    const remainingMinutes = Math.floor(minutes % 60);

    const result = [];
    if (days > 0) {
      result.push(`${days} day${days > 1 ? 's' : ''}`);
    }
    if (hours > 0) {
      result.push(`${hours} hour${hours > 1 ? 's' : ''}`);
    }
    if (remainingMinutes > 0) {
      result.push(`${remainingMinutes} minute${remainingMinutes > 1 ? 's' : ''}`);
    }

    return result.join(' ');
  }
  
}

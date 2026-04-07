import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, NgZone } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { KbListService } from './../kbList.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from './../../../forms/elements/elements.data';
import { Subscription, throwError } from 'rxjs';
import { KEYS } from '../../../services/keys';
import { AddEditKbListModal } from '../add-edit-kbList/add-edit-kbList.component';
import { AppConfig } from '../../../app.config';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { finalize, concatMap } from 'rxjs/operators';
import { Title, DomSanitizer } from '@angular/platform-browser';
import { PortalDetailsBase } from '../../base-classes/portal-details-base';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DateFormatService } from '../../../services/date-format.service';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { ObjectType } from '../../../shared/models/enums/object-type.enum';
import { FileOpenSelectionComponent } from '../../../shared/file-open-selection/file-open-selection.component'
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { ImageFullscreenViewerService } from '../../../components/image-fullscreen-viewer/image-fullscreen-viewer.service';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { ConfirmStatusComponent } from '../../../shared/confim-status/confim-status.component';
import { TranslateService } from '@ngx-translate/core';
import { OptionValues } from '../../../shared/models/enums/option-values.enum';
import { MarkInOutModel } from '../../../shared/models/mark-in-out.model';
import { DetailedNotesComponent } from '../../../shared/detailed-notes/detailed-notes.component';
import { PWDChangeListModalComponent } from '../../../shared/pwd-change-list/pwd-change-list.component';

declare let moment: any;

@Component({
  selector: 'details-kbList',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './details-kbList.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsKbListModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'details-edit';
  @ViewChild('detailsKbListModal') public detailsKbListModal: ModalDirective;
  @ViewChild('addEditKbListModal', { static: true }) addEditKbListModal: AddEditKbListModal;
  @ViewChild('fileOpenSelection', { static: true }) fileOpenSelection: FileOpenSelectionComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild('confirmStatusModal', { static: true }) confirmStatusModal: ConfirmStatusComponent;
  @ViewChild('detailedNotes') detailedNotes: DetailedNotesComponent;
  @ViewChild('pwdChangeListModalComponent', { static: true }) pwdChangeListModalComponent: PWDChangeListModalComponent;

  moment = moment;
  private paramsSub: Subscription;
  logs: any;
  errorMessage: string;
  category: any;
  popUp: number;
  loading: boolean = false;
  kbId = 0;
  ClientID = 0;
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

  select2Options: any = {
    theme: 'bootstrap',
    width: '100%',
    // matcher: true,
    // allowClear: true,
    // multiple: true,
    // closeOnSelect: false,
    openOnEnter: true,
    // tslint:disable-next-line: no-shadowed-variable
    createSearchChoice: function (term, data) {
      if ($(data).filter(function () {
        return this.text.localeCompare(term) === 0;
      }).length === 0) {
        return { id: term, text: term };
      }
    },
    // data: [{ id: 0, text: 'story' }, { id: 1, text: 'bug' }, { id: 2, text: 'task' }]
  };
  isError: boolean = false;
  kb: any;
  kbValue: any;
  templateTabs: any;
  templates: any[] = [];
  isTemplateTab: boolean = false;
  templateTabId: number;
  folderValue: any;
  showDiv: boolean = true;
  interactions: any[] = [];
  credentialValue: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  showRevision: boolean = false;
  notes: any;
  revisedText: any;
  showRevisedText: boolean = false;
  private readonly baseURL = this._config.config.rootURL;
  isHttp: boolean = false;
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
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected kblistService: KbListService,
    private _config: AppConfig,
    public utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private helpers: Helpers,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    sharedService: SharedService,
    toastr: ToastrService,
    private ngZone: NgZone,
    private imageFullScreen: ImageFullscreenViewerService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {

    super(injector);

    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.kbId = params['editId'] ? params['editId'] : 0;
      if (params['classId']) {
        this.ClientID = params['classId'] && params['classId'] != 0 ? params['classId'] : '0';
      } else {
        this.ClientID = params['id'] && params['id'] != 0 ? params['id'] : '0';
      }
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getKb();
    });
  }

  ngOnInit(): void { }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'KB') {
      this.getKb();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  select2Changed = (event) => { };

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  editModal(template) {
    const record = {
      kbID: this.kb.KBID,
      clientID: this.kb.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditKbListModal.show(record);
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('kb', this.kbId, this.kb.KB);
    this.isConfirmation = true;
    this.confirmationMessage = this.kb['KB'];
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.kb.notename;
    this.showUpOnceADay = "Kb Popup is displayed once per day";
    this.noteDate = this.kb.notedate;
  }

  deleteKB(kb) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + kb.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete KB';
    this.confirmationId = kb.KBID;
    this.confirmationType = 'KB';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'KB': this.confirmDeleteKB(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteKB(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.kbId, this.ClientID, 'KB').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langKbsDeletedSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langKbsDeletedSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langDeleteKbsError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error: ', error);
        this.toastr.error(this.translate.instant('langDeleteKbsError'));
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

  async getKb(val?) {
    try {
      const kbResponse = await this.kblistService.getKb(this.kbId, this.ClientID, 'View').toPromise();
      this.handleKbResponse(kbResponse, val);

      const dropdown = await this.getDropdown(this.ClientID, kbResponse, this.kbId, 'KB');

      if (this.kb && this.kb.hasOwnProperty('InOut')) {
        if (this.kb.InOut === null || this.kb.InOut === undefined || this.kb.InOut === true) {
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
        this.toastr.error(this.translate.instant('langGettingKbsError'));

      this.router.navigate(['app/kbs']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.kb && (this.kb.NoteBit || this.kb.noteBit) && this.shouldDisplayNoteBitWarning('kb', this.kbId)) {
      this.displayNoteBitWarning();
    }
  }


  handleKbResponse(response: any, val?: any): any {
    if (response) {
      if (response.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
        this.accessDeniedResponse = response;
      }
      else if (response.Error) {
        this.errorMessage = response.Error;
        this.isError = true;
      } else {
        this.isError = false;
        this.kb = response;
        this.generateDocumentOpenLink(this.kb);
        if (this.current_user && this.current_user.DisplayAdditionalCredentialsInGeneralTab == true) {
          this.getCredentials();
        }
        if (response.ClientName) {
          //localStorage.setItem('company', response.ClientName);
          //localStorage.setItem('clientId', this.ClientID.toString());
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.ClientName);
          this.refreshCompanyName.emit();
        }

        if (this.kb.FilesRevisionCount > 0 && !this.kb.FileDeleted)
          this.showFileRevisions = true;
        else
          this.showFileRevisions = false;
        this.kbValue = response;
        const re = new RegExp('^(http|https)://', 'i');
        this.kb.Link = this.kb.Link == 'null' || this.kb.Link == null ? '' : this.kb.Link;
        if (this.kb.Link) {
          const str = this.kb.Link;
          this.isHttp = re.test(str);
        }

        this.kb.Link2 = this.kb.Link ? this.isHttp ? this.kb.Link : `//${this.kb.Link}` : '';
        this.kb.KB = (this.kb.KB == null || this.kb.KB == 'null') ? "" : this.kb.KB

        const generalTab = document.getElementById('tab-General-detail');
        const generalTabContent = document.getElementById('tab-General');
        if (generalTab && generalTabContent) {
          generalTab.className = 'nav-link active';
          generalTabContent.className = 'tab-pane show active';
        }

        if (this.kb.Tabs) {
          this.kb.Tabs.filter(x => {
            if (document.getElementById('tab-' + x.TabName)) {
              document.getElementById('tab-' + x.TabName).className = 'tab-pane';
            }
          });

          if (!val) {
            const index = this.kb.Tabs.findIndex(x => x.TabName == 'General')
            if (index == -1) {
              if (document.getElementById('tab-General-detail')) {
                document.getElementById('tab-General-detail').className = 'nav-link active';
              }
              if (document.getElementById('tab-General')) {
                document.getElementById('tab-General').className = 'tab-pane show active';
              }
            }
          }

          this.templateTabs = this.kb.Tabs.filter(x => x.TabType === 'Templates');
          this.kb.Tabs = this.kb.Tabs.filter(x => x.TabType !== 'Templates');

          if (this.kb.Changes) {
            this.kb.Tabs.push({ Count: this.kb.ChangeCount, TabName: "Changes", TabType: "Tab" })
          }

          this.isSheetTab = false;
          this.isDrawTab = false;

          this.resetRelations();
          if (this.utilities.shouldDisplayRelationships(this.current_user) && this.kb.Tabs.find(x => x.TabName === 'Relationships')) {
            this.getRelationShips({ TabName: 'Relationships' });
          }

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();
          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.kb.Tabs = this.kb.Tabs.filter((tab) => tab.TabName != 'Changes');
        }
        this.sharedService.setTitle(response.HTMLTitle);
        this.helpers.handleInOutResponse(response);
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
  }

  getRevisions() {
    this.kblistService.getRevisions(this.ClientID, this.kbId, 'note')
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
    this.kblistService.getRevisions(this.ClientID, this.kbId, 'image')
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
  }

  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.kbId, this.ClientID, 'KB').subscribe(response => {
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
    this.sharedService.getFolders(this.kbId, this.ClientID, 'KB').subscribe(response => {
      if (response) {
        response.Folders = response.Folders.filter(x => !x.Deleted)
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
    this.sharedService.getInteractions(this.kbId, 'KB', this.ClientID).subscribe(response => {
      if (response) {
        this.interactions = response.Interactions;
        this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getCredentials(tab?: any) {
    this.loader.show();
    this.sharedService.getCredentials(this.kbId, 'kb', this.ClientID).subscribe(response => {
      if (response) {
        this.credentialValue = response;
        if (this.credentialValue['LocalCredentials'].length > 10) {
          this.credentialValue.grouped = this.utilities.groupBy(this.credentialValue['LocalCredentials'], function (item) {
            return [item.Type];
          });
        }
        if(tab)
          this.saveLoadedTab(tab.TabName);
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  checkHaveIBeenPawned(credentials) {
    this.sharedService.getUsername(credentials.credentialID, credentials.credentialType, this.ClientID)
      .subscribe(response => {
        // tslint:disable-next-line: no-shadowed-variable
        this.sharedService.getPassword(credentials.credentialID, credentials.credentialType, this.ClientID).subscribe(response => {
          // tslint:disable-next-line: no-shadowed-variable
          this.kblistService.checkHaveIBeenPawned(response.PasswordEncrypted).subscribe(response => {
            this.loader.hide();
          }, error => {
            if (error.error) {
              if (error.error.text) {
                const password = error.error.text;
                // tslint:disable-next-line: no-shadowed-variable
                this.kblistService.pawnedPassword(password.substring(0, 5)).subscribe(response => {
                  this.loader.hide();
                  // tslint:disable-next-line: no-shadowed-variable
                }, error => {
                  if (error.error) {
                    if (error.error.text) {
                      const pwndList = error.error.text.split('\n');
                      const pwndLen = pwndList.length;
                      let pwnfPwd = '';
                      let pwnd = false;
                      for (let idx = 0; idx < pwndLen; idx++) {
                        pwnfPwd = password.substr(0, 5) + pwndList[idx].split(':')[0];
                        if (pwnfPwd.toLowerCase() == password) {
                          pwnd = true;
                          break;
                        }
                      }
                      if (pwnd) {
                        this.toastr.error(this.translate.instant('langChooseDifferentPassword'));
                      } else {
                        this.toastr.success(this.translate.instant('langPasswordNotCompromised'));
                      }
                    }
                  }
                  this.loader.hide();
                });
              }
            }
          });
        }, error => {
          console.log('error', error);
          this.loader.hide();
        });
      }, error => {
        console.log('error', error);
        this.loader.hide();
      });
  }

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  getLogs(tab: any) {
    this.loader.show();
    this.kblistService.getLogs(this.kbId, this.ClientID).subscribe(response => {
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
    this.sharedService.getChanges(this.kbId, this.ClientID, 'KB').subscribe(response => {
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

  downloadFile(kb) {
    let url = `/portal3/ajax-updates/?rID=DownloadKB`;
    if (kb.KBID) {
      url += `&KBID=${kb.KBID}`;
    }
    if (kb.ClientID) {
      url += `&ClientID=${kb.ClientID}`;
    }
    window.open(url, '_blank');
  }

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('KB', this.kb.KBID, this.ClientID)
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

  print(kb) {
    const url = `
      ${this._config.config.rootURL}/portal3/ajax-print/?rID=KB&KBID=${kb.KBID}&Method=View&ClientID=${kb.ClientID ? kb.ClientID : ''}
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
      this.toastr.success(this.translate.instant('langLinkedCopied'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileLinkCopied'));
  }

  copyLink(value: string) {
    //let httpType = 'https';

    //if (this.current_user && this.current_user.BrandingHostName
    //  && window.location.toString().includes(this.current_user.BrandingHostName)) {
    //  httpType = 'https';
    //}
    //else {
    //  httpType = 'http';
    //}

    //const url = `${httpType}://${value.split('//')[1]}`;

    if (this.utilities.copyToClipboard(value)) {
      this.toastr.success(this.translate.instant('langLinkCopied'));
    }
    else {
      this.toastr.error(this.translate.instant('langLinkCopiedError'));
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

  public accessList(object, option) {
    switch (option.option) {
      case 'Turn Subscription on!':
        this.switchSubscription(object, option);
        return;
      case 'Turn Subscription off!':
        this.switchSubscription(object, option);
        return;
      case 'Copy KB':
        this.copyObject(ObjectType.KB, object.KBID, this.ClientID);
        return;
      case 'Password Changes':
        this.pwdChangeList();
        return;
      case 'Print':
        if (this.credentialValue || this.objectIncludeCredentials(object)) {
          this.displayPasswordsUnmasked.show();
        } else {
          this.printPDF();
        }
        return;
    }

    if (option.itemValue === OptionValues.MarkIn || option.itemValue === OptionValues.MarkOut) {
      this.toggleInOut({
        inOut: this.kb.InOut === null || this.kb.InOut === undefined || this.kb.InOut === true ? false : true,
        id: this.kb.KBID,
        clientID: this.kb.ClientID,
      });
    }
  }

  public async printPDF(event?) {
    this.loader.show();
    this.displayPasswordsUnmasked.close();

    this.kblistService.printPdf([{ KbID: this.kbId, ClientID: this.ClientID }], event).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj)),
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, error => {
      this.toastr.error(this.translate.instant('langPrintingKBSError'));
      this.loader.hide();
      throw error;
    });
  }

  private copyObject(objectType: ObjectType, objectId: number, clientId: number) {
    this.sharedService.copyObject(objectType, objectId, clientId).subscribe(response => {
      if (response.Success === false) this.toastr.error(response.Message);
      if (response.Success === true) {
        this.toastr.success(response.Message);
        this.router.navigate([`app/kbs/${this.ClientID}/${response.KBID}`]);
      }
    }, error => {
      this.toastr.error(this.translate.instant('langCopyingObjectError'));
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, object.KBID, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.kbId, 'KB');
        } else {
          this.toastr.error(this.translate.instant('langErrorWhileChangingSubscription'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  copyToClipboardForClick(event) {
    this.utilities.checkIfNothingSelectedElseCopyToClipboard(event);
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
    if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName))
      this.getRelationShips(tab);
    else if (tab.TabName == 'Folders' && this.shouldLoadTab(tab.TabName))
      this.getFolders(tab);
    else if (tab.TabName == 'Credentials' && this.shouldLoadTab(tab.TabName))
      this.getCredentials(tab);
    else if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName))
      this.getInteractions(tab);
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
      this.detailedNotes.getDetailedNotes(this.kbId, this.ClientID, "KB");
    }
    else if (tab.TabName == 'Template Relationships') {
      this.isTemplateRelationshipTab = true;
    }
  }
  showDiagram() {
    this.relationShipDiagram.show(this.kbId, "KB", this.kb.Title);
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

  /**
   * Toggles/marks the object as in or out.
   * 
   * @param val is the value to be sent to the endpoint.
   */
  toggleInOut(val: MarkInOutModel) {
    this.confirmStatusModal.show(val, 'KB');
  }

  /**
   * Updates the status of this item in/out property.
   * 
   * @param response is the response coming from the modal.
   */
  updateStatus(response: MarkInOutModel) {
    this.kb.InOut = response.inOut;
    this.helpers.handleInOutResponse(response);
    this.kb.AlertActive = response.AlertActive;
    const option = this.kb.ObjectOptions.Items.find(o => o.ItemValue === OptionValues.MarkIn || o.ItemValue === OptionValues.MarkOut);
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
    this.handleDropdownResponse(this.kb.ObjectOptions);
  }

  restoreFile(file) {
    this.sharedService.restoreFileRevision(
      file.RevisionID, this.kbId, 'KB', this.ClientID).subscribe(response => {
        if (response) {
          if (response.Status && response.Status == false) {
            this.toastr.error(response.Message);
          }
          else {
            this.kb.FileName = file.FileName;
            this.FileRevisions = response;
            this.toastr.success(this.translate.instant('langFileRestoreSuccess'));
          }
        }
      }, error => {
        console.log('error: ', error);

      });
  }

  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.kb.KB = revision[0].RevisionText;
    }
    else
      this.showRevision = false;
  }

  pwdChangeList() {
    const obj = {
      type: 'KB',
      itemID: this.kbId,
      clientID: this.ClientID
    };
    this.pwdChangeListModalComponent.show(obj);
  }

  toogleClickEvent(template) {
    this.editModal(template);
  }

  generateDocumentOpenLink(kb) {
    let url = `/portal3/ajax-updates/?rID=DownloadKB`;
    if (kb.KBID) {
      url += `&KBID=${kb.KBID}`;
    }
    if (kb.ClientID) {
      url += `&ClientID=${kb.ClientID}`;
    }
    this.documentOpenLink = url;
  }

}

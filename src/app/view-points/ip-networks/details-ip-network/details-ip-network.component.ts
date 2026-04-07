import { Component, HostBinding, OnInit, ViewChild, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, NgZone } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from '../../../forms/elements/elements.data';
import { Subscription, throwError } from 'rxjs';
import { IpNetworksService } from '../ip-networks.service';
import { KEYS } from '../../../services/keys';
import { AppConfig } from '../../../app.config';
import { AddEditIpNetworkModal } from '../edit-ip-netwrok/add-edit-ip-network.template';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { Utilities } from '../../../services/utilities';
import { concatMap, finalize, takeUntil } from 'rxjs/operators';
import { Title, DomSanitizer } from '@angular/platform-browser';
import { PortalDetailsBase } from './../../../portal/base-classes/portal-details-base';
import { DateFormatService } from '../../../services/date-format.service';
import { SwitchSubscription } from '../../../shared/models/switch-subscription.model';
import { PrinterComponent } from '../../../feature-modules/printer/printer/printer.component';
import { ChangeInfo } from '../../../shared/models/change-info.model';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { SharedService } from '../../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { Column } from '../../../shared/sorting-table/column.model';
import { LoaderService } from '../../../components/loader/loader.service';
import { DisplayPasswordsUnmaskedComponent } from '../../../shared/display-passwords-unmasked/display-passwords-unmasked.component';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';

declare let moment: any;
declare let jQuery: any;

@Component({
  selector: 'details-ip-network',
  styleUrls: ['../../../portal/portal.style.scss'],
  templateUrl: './details-ip-network.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsIpNetworkModal extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'account-edit';
  @ViewChild('detailsCabinetModal') public detailsCabinetModal: ModalDirective;
  @ViewChild('addEditIpModal', { static: true }) addEditIpModal: AddEditIpNetworkModal;
  @ViewChild(PrinterComponent, { static: true }) printer: PrinterComponent;
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;
  @ViewChild(DisplayPasswordsUnmaskedComponent, { static: true }) displayPasswordsUnmasked: DisplayPasswordsUnmaskedComponent;

  tableColumns: Array<Column> = [
    { field: 'DeviceTypeID', header: 'Type', selected: true, langKey: "langType", sortable: true },
    { field: 'hostname', header: 'Host name', selected: true, langKey: "langHostName", sortable: true },
    { field: 'location', header: 'Location', selected: true, langKey: "langLocation", sortable: true },
    { field: 'IPHref', header: 'IP', selected: true, langKey: "langIP", sortable: true },
    { field: 'Description', header: 'Description', selected: true, langKey: "langDescription", sortable: true },
    { field: 'Make', header: 'Make', selected: true, langKey: "langMake", sortable: true },
    { field: 'Model', header: 'Model', selected: true, langKey: "langModel", sortable: true },
  ];
  moment = moment;
  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;
  loginPopUp: boolean = false;
  cabinetId = 0;
  ClientID: any = 0;
  interactions: any[] = [];
  relationshipInfo: any[] = [];
  accountRelations: any[] = [];
  companyRelations: any[] = [];
  devicesValue: any[] = [];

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
  current_user: any;
  isError: boolean = false;
  errorMessage: string;
  network: any;
  networkValue: any;
  options: any[] = [];
  templateTabs: any;
  showRevision: boolean = false;
  notes: any;
  revisedText: any;
  showRevisedText: boolean = false;
  public changeInfo: ChangeInfo;
  folderValue: any;
  showDiv: boolean = true;
  private readonly baseURL = this._config.config.rootURL;
  templates: any[] = [];
  templateTabId: number;
  isTemplateTab: boolean = false;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  confirmationWithoutCancel: boolean;
  confirmationMessageIsHTML: boolean;
  noteCreator: string;
  showUpOnceADay: string
  noteDate: string;
  dateFormatForMoment: string;

  showDevicesList: boolean = false;
  relatedForms: any;
  objectKeys = Object.keys;
  accessDeniedResponse: any = null;
  activeTabId: any;
  logs: any;

  constructor(
    injector: Injector,
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected ipNetworksService: IpNetworksService,
    private _config: AppConfig,
    protected utilities: Utilities,
    private currentCompanyService: CurrentCompanyService,
    private titleService: Title,
    private _dateFormatService: DateFormatService,
    private sanitizer: DomSanitizer,
    sharedService: SharedService,
    toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService,
    private ngZone: NgZone
  ) {
    super(injector);

    this.paramsSub = route.params.subscribe(params => {
      this.resetTabs();
      this.cabinetId = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      // if (clientId) {
      //   this.ClientID = +clientId;
      // }
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getNetwork();
    });

    this.customSortIP()
  }


  customSortIP() {
    // jQuery.extend(jQuery.fn.dataTableExt.oSort, {
    //   "ip-address-pre": function (a) {

    //     var i, item;
    //     var m, n, t;
    //     var x, xa;

    //     if (!a) {
    //       return 0
    //     }

    //     a = a.replace(/<[\s\S]*?>/g, "");

    //     //IPv4:Port
    //     t = a.split(":");
    //     if (t.length == 2) {
    //       m = t[0].split(".");
    //     }
    //     else {
    //       m = a.split(".");
    //     }
    //     n = a.split(":");
    //     x = "";
    //     xa = "";

    //     if (m.length == 4) {
    //       //// IPV4
    //       //for (i = 0; i < m.length; i++) {
    //       //  item = m[i];

    //       //  if (item.length == 1) {
    //       //    x += "00" + item;
    //       //  }
    //       //  else if (item.length == 2) {
    //       //    x += "0" + item;
    //       //  }
    //       //  else {
    //       //    x += item;
    //       //  }
    //       //}

    //       var ip1 = a.split('.');

    //       x = parseInt(ip1[0], 10) * 256 * 256 * 256 +
    //         parseInt(ip1[1], 10) * 256 * 256 + parseInt(ip1[2], 10) * 256 +
    //         parseInt(ip1[3], 10);
    //     }
    //     else if (n.length > 0) {
    //       // IPV6
    //       var count = 0;
    //       for (i = 0; i < n.length; i++) {
    //         item = n[i];

    //         if (i > 0) {
    //           xa += ":";
    //         }

    //         if (item.length === 0) {
    //           count += 0;
    //         }
    //         else if (item.length == 1) {
    //           xa += "000" + item;
    //           count += 4;
    //         }
    //         else if (item.length == 2) {
    //           xa += "00" + item;
    //           count += 4;
    //         }
    //         else if (item.length == 3) {
    //           xa += "0" + item;
    //           count += 4;
    //         }
    //         else {
    //           xa += item;
    //           count += 4;
    //         }
    //       }

    //       // Padding the ::
    //       n = xa.split(":");
    //       var paddDone = 0;

    //       for (i = 0; i < n.length; i++) {
    //         item = n[i];

    //         if (item.length === 0 && paddDone === 0) {
    //           for (var padding = 0; padding < (32 - count); padding++) {
    //             x += "0";
    //             paddDone = 1;
    //           }
    //         }
    //         else {
    //           x += item;
    //         }
    //       }
    //     }

    //     return x;
    //   },

    //   "ip-address-asc": function (a, b) {
    //     console.log(a);
    //     return ((a < b) ? -1 : ((a > b) ? 1 : 0));
    //   },

    //   "ip-address-desc": function (a, b) {
    //     console.log(a);
    //     return ((a < b) ? 1 : ((a > b) ? -1 : 0));
    //   }
    // });
  }

  private displayNoteBitWarning(): void {
    this.setNoteBitLocalStorage('networkValue', this.cabinetId, this.network.Notes);
    this.isConfirmation = true;
    this.confirmationMessage = this.networkValue.Notes;
    this.confirmationMessageHeader = 'Note';
    this.confirmationType = 'Note';
    this.confirmationWithoutCancel = true;
    this.confirmationMessageIsHTML = true;
    this.noteCreator = this.networkValue.notename;
    this.showUpOnceADay = "IP-Network Popup is displayed once per day";
    this.noteDate = this.networkValue.notedate;
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  deleteNetwork(network) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete ' + network.HTMLTitle + '?';
    this.confirmationMessageHeader = 'Delete Ip';
    this.confirmationId = network.SubnetID;
    this.confirmationType = 'Network';
    this.confirmationWithoutCancel = false;
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Network': this.confirmDeleteSite(val);
        break;

      case 'Note': this.closeConfirmation();
        break;
    }
  }

  confirmDeleteSite(val: number) {
    if (val) {
      this.sharedService.deleteObject(this.network.SubnetID, this.ClientID, 'IPNetwork').subscribe(response => {
        if (response) {
          if (response.Status == 'Success') {
            this.toastr.success(this.translate.instant('langIPDeleteSuccess'));
            this.isError = true;
            this.errorMessage = this.translate.instant('langIPDeleteSuccess');
          } else {
            if (response.Error) {
              this.toastr.error(response.Error,
                '', {
                enableHtml: true,
                timeOut: 5000,
              });
            }
            else
              this.toastr.error(this.translate.instant('langIPDeleteError'));
          }
          this.closeConfirmation();
        }
      }, error => {
        console.log('Error:', error);
        this.toastr.error(this.translate.instant('langIPDeleteError'));
        this.closeConfirmation();
      });
    } else {
      this.closeConfirmation();
    }
  }

  editModal(template) {
    const record = {
      subnetID: this.network.SubnetID,
      clientID: this.network.ClientID,
      page: 'detail',
      template: template
    };
    this.addEditIpModal.show(record);
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  async getNetwork(val?) {
    try {
      const networkResponse = await this.ipNetworksService.getIpnetwork(this.cabinetId, this.ClientID, 'View').toPromise();
      this.handleNetworkResponse(networkResponse, val);

      const dropdown = await this.getDropdown(this.ClientID, networkResponse, this.cabinetId, 'IPNetworks');
      dropdown.Items.push({
        ItemIcon: 'fa fa-print',
        ItemName: 'Print'
      });
      this.handleDropdownResponse(dropdown);

      this.checkNoteBit();

      if (val)
        this.resetTabs();

    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingIPNetworkError'));

      this.router.navigate(['app/ipnetworks']);
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private checkNoteBit(): void {
    if (this.networkValue && (this.networkValue.NoteBit || this.networkValue.noteBit) &&  this.shouldDisplayNoteBitWarning('networkValue', this.cabinetId)) {
      this.displayNoteBitWarning();
    }
  }

  handleNetworkResponse(response: any, val?: any): any {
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

        this.network = response;

        this.isError = false;
        const networkKeys = Object.keys(this.network);
        for (const key of networkKeys) {
          if (this.network[key] === null || this.network[key] == 'null') {
            this.network[key] = '';
          }
        }

        this.networkValue = response;

        if (response.ClientName) {
          //localStorage.setItem('company', response.ClientName);
          //localStorage.setItem('clientId', this.ClientID.toString());
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.ClientName);
          this.refreshCompanyName.emit();
        }



        this.networkValue.Notes = (this.networkValue.Notes == null || this.networkValue.Notes == "null") ? "" : this.networkValue.Notes;

        if (this.network.Tabs) {

          const generalTab = document.getElementById('tab-General-detail');
          const generalTabContent = document.getElementById('tab-General');
          if (generalTab && generalTabContent) {
            generalTab.className = 'nav-link active';
            generalTabContent.className = 'tab-pane show active';
          }

          this.network.Tabs.filter(x => {

            if (x.TabName != 'Devices') {
              if (document.getElementById('tab-' + x.TabName)) {
                document.getElementById('tab-' + x.TabName).className = 'tab-pane';
              }
            }

            //if (x.TabName == "Devices") {
            //  this.getDevices();
            //}
          });

          this.getDevices();

          this.templateTabs = this.network.Tabs.filter(x => x.TabType === 'Templates');
          this.network.Tabs = this.network.Tabs.filter(x => x.TabType !== 'Templates');

          if (this.network.Changes) {
            this.network.Tabs.push({ Count: this.network.ChangeCount,  TabName: "Changes", TabType: "Tab" })
          }

          this.isSheetTab = false;
          this.isDrawTab = false;

          this.resetRelations();
          if (this.utilities.shouldDisplayRelationships(this.current_user) && this.network.Tabs.find(x => x.TabName === 'Relationships')) {
            this.getRelationShips({ TabName: 'Relationships' });
          }

          const hideChangesFromCompanyUsers = this.sharedService.hideChangesFromCompanyUsers();

          if (this.current_user.AccessLevel == 0 && hideChangesFromCompanyUsers)
            this.network.Tabs = this.network.Tabs.filter((tab) => tab.TabName != 'Changes');
        }

        this.sharedService.setTitle(response.HTMLTitle);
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

  getRelatedForms(tab: any) {
    this.loader.show();
    this.sharedService.getRelatedForms('IPNetwork', this.cabinetId, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.relatedForms = response;
          this.saveLoadedTab(tab.TabName);
          this.loader.hide();
        }
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  gotoDevices(deviceTypeID, deviceID?, device?) {
    if (deviceID)
      return [`/app/devices/${device.ClientID}/${deviceID}`];
    else
      return [`/app/devices/${deviceTypeID}`];
  }

  goTo(type, id) {
    return [`/app/${type}/${this.ClientID}/${id}`];
  }

  getRevisions() {
    this.loader.show();
    this.ipNetworksService.getRevisions(this.ClientID, this.cabinetId)
      .subscribe(response => {
        if (response) {
          this.notes = response;
          this.showRevision = true;
        }
        this.loader.hide();
      }, error => {
        console.log(error);
        this.loader.hide();
      });
  }

  onChange(val) {
    this.showRevisedText = true;
    this.revisedText = this.sanitizer.bypassSecurityTrustHtml(val);
  }

  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }

  ngOnInit(): void {
    this.sharedService.getIpnetworkList(0, this.ClientID, '&BreadCrumb=1').subscribe(response => {
      if (response && response.dataGrid) {
        this.objectsToBreadcrumb = response.dataGrid.map(o => ({
          label: `${o.itemType} - ${o.item}`,
          value: o.itemID.toString(),
        }));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingBreadcrumbError'));
      throw error;
    });
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'IP Network') {
      this.getNetwork();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  getInteractionsForCabinet(tab: any) {
    this.loader.show();
    this.sharedService.getInteractions(this.cabinetId, 'Ipnetwork', this.ClientID).subscribe(response => {
      if (response) {
        this.interactions = response.Interactions;
      }
      this.saveLoadedTab(tab.TabName);
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getRelationShips(tab: any) {
    this.loader.show();
    this.sharedService.getRelationShips(this.cabinetId, this.ClientID, 'Ipnetwork').subscribe(response => {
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

          this.saveLoadedTab(tab.TabName);
        }
      }
      this.loader.hide();
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getChanges(tab: any) {
    this.loader.show();
    this.sharedService.getChanges(this.cabinetId, this.ClientID, 'IPNetwork').subscribe(response => {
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

  templateTab(tabId) {
    this.activeTabId = tabId;
  }

  getDevices() {
    this.ipNetworksService.getDevices(this.cabinetId, this.ClientID)
      .subscribe(response => {
        if (response) {
          this.devicesValue = response;

          this.devicesValue.map((col) => {
            col.IPIcon = "";
            //col.PreferredAccessURL = col.URL;
            Helpers.getPreferredAccessNew(this.baseURL, col);
          });

          this.showDevicesList = true;
        }
      }, error => {
        console.log('error: ', error);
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

  public async printPDF() {
    this.displayPasswordsUnmasked.close();
    this.loader.show();

    this.ipNetworksService.printPdf([{ SubnetID: this.network.SubnetID, ClientID: this.ClientID }]).pipe(
      concatMap((proj: any[]) => this.printer.printMultiplePDF(proj)),
      finalize(() => {
        this.loader.hide();
      })
    ).subscribe(res => {
      this.ngZone.run(() => {
        this.loader.hide();
      });
    }, error => {
      this.toastr.error(this.translate.instant('langPrintingIPNetworkError'));
      throw error;
    });
  }

  private switchSubscription(object, option) {
    const status = option.option === 'Turn Subscription on!' ? 1 : 0;
    this.sharedService.switchSubscription(object.ItemType, this.cabinetId, status, this.ClientID).pipe(
      concatMap((r: SwitchSubscription) => {
        if (r.Message) {
          this.toastr.success(r.Message);
          return this.sharedService.getDropdownOptions(this.ClientID, this.cabinetId, 'IPNetwork');
        } else {
          this.toastr.error(this.translate.instant('langChangingSubscriptionError'));
          return throwError(r);
        }
      })
    ).subscribe(response => {
      this.handleDropdownResponse(response);
    });
  }

  checkLink(device, val?) {
    if (device.IPLink || device.IPHref) {
      if (val) {
        if (device.IPLink.match("^RDP")) {
          return true
        }
      } else {
        if (device.IPLink.match("^https") || device.IPLink.match("^http") || device.IPLink.match("^telnet")) {
          return true
        }
      }
    }

    return false;
  }

  copyToClipboard(event: MouseEvent) {
    this.utilities.checkIfNothingSelectedElseCopyToClipboard(event);
  }

  goToForms(form) {
    return [`/app/forms/${this.ClientID}/${form.FormInstanceID}`];
  }

  /**
   * Callback when tab has been clicked. Checks if tab data should be loaded.
   * 
   * @param tab is the tab objects
   */
  onTabClick(tab: any) {
    if (tab.TabName == 'Interaction' && this.shouldLoadTab(tab.TabName)) {
      this.getInteractionsForCabinet(tab);
    }
    else if (tab.TabName == 'Relationships' && this.shouldLoadTab(tab.TabName)) {
      this.getRelationShips(tab);
    }
    else if (tab.TabName == 'Changes' && this.shouldLoadTab(tab.TabName)) {
      this.getChanges(tab);
    }
    else if (tab.TabName == 'Forms' && this.shouldLoadTab(tab.TabName)) {
      this.getRelatedForms(tab);
    }
    else if (tab.TabName === 'Sheets' && this.shouldLoadTab(tab.TabName)) {
      this.isSheetTab = true;
    }
    else if (tab.TabName == 'Drawings') {
      this.isDrawTab = true;
    }
    else if (tab.TabName == 'Logs' && this.shouldLoadTab(tab.TabName))
      this.getLogs(tab);
  }

  getIP(ip) {
    if (ip)
      return ip.replace(/\./g, '');
    else
      return ip;
  }

  showDiagram() {
    this.relationShipDiagram.show(this.network.SubnetID, "IPNetwork", this.network.Title);
  }
  /**
   * Table related functions
   */

  // visibility(field: string): boolean {
  //   const hasfield = this.selectedColumns.filter(
  //     col => col.field === field);
  //   if (hasfield.length > 0) {
  //     return true;
  //   }
  //   return false;

  // }

  refreshRestoredNote(revisedNoteID) {
    if (revisedNoteID != "") {
      var revision = this.notes.NotesRevisions.filter(_revision => _revision.RevisionValue == revisedNoteID);
      if (revision.length > 0)
        this.networkValue.Notes = revision[0].RevisionText;
    }
    else
      this.showRevision = false;
  }

  sanitizeUrl(url: string) {
    return this.sanitizer.bypassSecurityTrustUrl(url);
  }

  toogleClickEvent(template) {
    this.editModal(template);
  }

  getLogs(tab: any) {
    this.loader.show();
    this.ipNetworksService.getLogs(this.cabinetId, this.ClientID).subscribe(response => {
      if (response) {
        this.logs = response;
        this.saveLoadedTab(tab.TabName);
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

}

import { Component, OnInit, Input, Output, EventEmitter, AfterViewChecked, HostListener } from '@angular/core';
import { LayoutService } from './../../../../layout/layout.service';
import { AppConfig } from '../../../../app.config';
import { Router } from '@angular/router';
import { ImportType } from '../../models/import-type';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { GlobalConstants } from '../../../../core/helpers/global-constants';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { KEYS } from '../../../../services/keys';

@Component({
  selector: 'app-select-import-action',
  templateUrl: './select-import-action.component.html',
  styleUrls: ['./select-import-action.component.scss']
})
export class SelectImportActionComponent implements OnInit, AfterViewChecked {
  @HostListener('window:scroll')
  @Input() menupopupFilterEl;

  @Input() objects;

  @Output() startImport = new EventEmitter();

  @Input() filteredAccountList;

  @Input() step = 0;

  @Output() close = new EventEmitter();

  @Output() objectClick = new EventEmitter();

  showObjectLists: boolean = false;

  showDetails: boolean = false;

  importTypes$ = this.layoutService.importTypes$;

  objectForm: ImportType;

  objectForm2: ImportType;

  objectForm3: ImportType;

  objectId: any;

  config: any;

  private baseURL = '';

  isSidebarLarge: boolean = false;

  canShowADCredentials: boolean = false;

  constructor(
    private _config: AppConfig,
    private router: Router,
    private _modalRef: BsModalRef,
    private _storageManager: LocalStoreManager,
    private layoutService: LayoutService,
  ) {
    this.config = _config.getConfig();
    this.baseURL = this.config.rootURL;
  }

  ngOnInit() {
  }

  ngAfterViewChecked() {
    this.isSidebarLarge = document.querySelector('.sidebar-lg') ? true : false
  }

  forms(object: ImportType, i) {
    this.objectId = i;
    this.objectForm = object[0];

    var currentUser = this._storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (object[0].Type == "Credentials") {
      this.canShowADCredentials = true;
      this.objectForm2 = JSON.parse(JSON.stringify(this.objectForm));
      this.objectForm2.Type = "ADCredentials";
      this.objectForm2.Title = "AD Creds";
      this.objectForm3 = JSON.parse(JSON.stringify(this.objectForm));
      this.objectForm3.Type = "PortalRotate";
      this.objectForm3.Title = "Portal Rotate";
    }
    else
      this.objectForm2 = null;

    this.showDetails = true;
    this.objectClick.emit();
  }

  getPluralType(objectType) {
    switch (objectType) {
      case 'Account':
        return 'Accounts';

      case 'Agreement':
        return 'Agreements';

      case 'Configuration':
        return 'Configurations';

      case 'Contact':
        return 'Contacts';

      case 'Company':
      case 'Client':
        return 'Companies';

      case 'Device':
        return 'Devices';

      case 'Document':
        return 'Documents';

      case 'Facility':
        return 'Facilities';

      case 'IP Network':
        return 'IP Networks';

      case 'KB':
        return 'KBs';

      case 'Site':
        return 'Sites';

      default:
        return objectType;
    }
  }

  cellClick(record) {
    localStorage.setItem('objectId', record.ObjectID);
    switch (record.ObjectType) {
      case 'Account':
        localStorage.setItem('init', 'Account');
        this.close.emit();
        this.router.navigate(['/app/add-account']);
        break;
      case 'Agreement':
        localStorage.setItem('init', 'Agreement');
        this.close.emit();
        this.router.navigate(['/app/add-agreement']);
        break;
      case 'Configuration':
        localStorage.setItem('init', 'Configuration');
        this.close.emit();
        this.router.navigate(['/app/add-configuration']);
        break;
      case 'Cabinets':
      case 'Cabinet':
        localStorage.setItem('init', 'Cabinets');
        this.close.emit();
        this.router.navigate(['/app/add-cabinets']);
        break;
      case 'Contact':
        localStorage.setItem('init', 'Contact');
        this.close.emit();
        this.router.navigate(['/app/add-contact']);
        break;
      case 'Company':
      case 'Client':
        localStorage.setItem('init', 'Company');
        this.close.emit();
        this.router.navigate(['/app/add-company']);
        break;
      case 'Device':
        localStorage.setItem('init', 'Device');
        this.close.emit();
        this.router.navigate(['/app/add-device']);
        break;
      case 'Document':
        localStorage.setItem('init', 'Document');
        this.close.emit();
        this.router.navigate(['/app/add-document']);
        break;
      case 'Facility':
        localStorage.setItem('init', 'Facility');
        this.close.emit();
        this.router.navigate(['/app/add-facility']);
        break;
      case 'Form Instance':
        localStorage.setItem('init', 'Form Instance');
        this.close.emit();
        this.router.navigate(['/app/add-form']);
        break;
      case 'IP Network':
        localStorage.setItem('init', 'IP Network');
        this.close.emit();
        this.router.navigate(['/app/add-ip-network']);
        break;
      case 'KB':
        localStorage.setItem('init', 'KB');
        this.close.emit();
        this.router.navigate(['/app/add-kb']);
        break;
      case 'Site':
        localStorage.setItem('init', 'Site');
        this.close.emit();
        this.router.navigate(['/app/add-site']);
        break;
    }

    this.showDetails = false;
    this.menupopupFilterEl.nativeElement.value = '';
    this.config.filtering.filterString = '';
  }

  addForms(object) {
    switch (object.Type) {
      case 'Account':
        this.router.navigate(['/app/add-account']);
        break;
      case 'Agreement':
        this.router.navigate(['/app/add-agreement']);
        break;
      case 'Configuration':
        this.router.navigate(['/app/add-configuration']);
        break;
      case 'Cabinets':
      case 'Cabinet':
        this.router.navigate(['/app/add-cabinets']);
        break;
      case 'Contact':
        this.router.navigate(['/app/add-contact']);
        break;
      case 'Company':
      case 'Client':
        this.router.navigate(['/app/add-company']);
        break;
      case 'Device':
        this.router.navigate(['/app/add-device']);
        break;
      case 'Document':
        this.router.navigate(['/app/add-document']);
        break;
      case 'Facility':
        this.router.navigate(['/app/add-facility']);
        break;
      case 'Form Instance':
        this.router.navigate(['/app/add-form']);
        break;
      case 'IP Network':
        this.router.navigate(['/app/add-ip-network']);
        break;
      case 'KB':
        this.router.navigate(['/app/add-kb']);
        break;
      case 'Site':
        this.router.navigate(['/app/add-site']);
        break;
    }
    this.closeModal();
    this.showDetails = false;
  }

  closeModal() {
    this._modalRef.hide();
  }

  importForms(object) {
    const clientId = GlobalConstants.clientId || '';
    switch (object.Type) {
      case 'Account':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Accounts&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Agreement':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Agreements&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Configuration':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-ConfigObjects&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Cabinets':
      case 'Cabinet':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Cabinets&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Contact':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Contacts&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Company':
      case 'Client':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Contacts&C=1&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Device':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Devices&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Document':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Documents&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Facility':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Facilities&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Form Instance':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Forms&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'IP Network':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-IPNetworks&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'KB':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-KBs&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
      case 'Site':
        window.open(this.baseURL + `/portal3/#ajax-import/?rID=Import-Sites&ClientID=${clientId}&RDM=379123`, '_blank');
        break;
    }
    this.closeModal();
    this.showDetails = false;
  }

}

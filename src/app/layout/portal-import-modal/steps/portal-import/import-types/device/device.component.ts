import { Component, OnInit, Injector, ViewChild } from '@angular/core';
import { ImportBase } from './../../../../classes/import-base';
import { ImportRequest } from './../../../../../portal-import-modal/models/requests/import-request';
import { CompanyItem } from './../../../../../../feature-modules/time-tracker/models/company-item';
import { SelectListItem } from './../../../../../../feature-modules/time-tracker/models/select-list-item';
import { ImportKey } from './../../../../models/import-key';
import { AddCollectorParams } from './../../../../services/portal-import.service';
import { KeyValue } from '@angular/common';
import { CurrentCompanyService } from '../../../../../../services/current-company.service';
import { takeUntil } from 'rxjs/internal/operators/takeUntil';
import { GlobalConstants } from '../../../../../../core/helpers/global-constants';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';

@Component({
  selector: 'app-device',
  templateUrl: './device.component.html',
  styleUrls: ['./device.component.scss']
})
export class DeviceComponent extends ImportBase implements OnInit {
  @ViewChild('Version3Modal', { static: true }) public Version3Modal: ModalDirective;
  NumberSnmpPortError: boolean = false;
  NumberTimeoutError: boolean = false;
  isView: boolean = false;
  public columns = {
    'company': { title: 'Company', width: '150px' },
    'site': { title: 'Site', width: '150px' },
    'location': { title: 'Location', width: '150px' },
    'devicetype': { title: 'Device Type', width: '180px' },
    'hostname': { title: 'Hostname', width: '150px' },
    'optionalFriendlyName': { title: 'Optional Friendly Name', width: '150px' },
    'AssignedContact': { title: 'Assigned Contact', width: '150px' },
    'description': { title: 'Description', width: '150px' },
    'domain': { title: 'Domain', width: '150px' },
    'make-model': { title: 'Make Model', width: '150px' },
    'manufacturer': { title: 'Manufacturer', width: '150px' },
    'serial': { title: 'Serial', width: '150px' },
    'tag': { title: 'Tag', width: '150px' },
    'IPs': { title: 'IPs', width: '150px' },
    'MACs': { title: 'MACs', width: '180px' },
    'AdapterDescriptions': { title: 'Adapter Descriptions', width: '150px' },
    'AdapterDrivers': { title: 'Adapter Drivers', width: '150px' },
    'Gateway': { title: 'Gateway', width: '150px' },
    'Memory': { title: 'Memory', width: '150px' },
    'Processors': { title: 'Processors', width: '150px' },
    'Number Of Processors': { title: 'Number Of Processors', width: '150px' },
    'OS': { title: 'OS', width: '150px' },
    'Service Pack': { title: 'Service Pack', width: '150px' },
    'PurchaseDate': { title: 'Purchase Date', width: '150px' },
    'WarrantyExpires': { title: 'Warranty Expires', width: '150px' },
    'installdate': { title: 'Install Date', width: '150px' },
    'Username': { title: 'Username', width: '150px' },
    'Password': { title: 'Password', width: '150px' },
  };

  public company: SelectListItem<CompanyItem>;

  public agentName: string;

  public asLowerCase: boolean;

  public offline: boolean;
  
  public asPowerShell: boolean;

  public limitedInfo: boolean;

  public quite: boolean;

  public sites: SelectListItem<{ SiteID: number; Name: string; }>[] = [];

  public devices: SelectListItem<{ DeviceType: string; DeviceTypeID: number; }>[] = [];
  public version: SelectListItem<any>[] = [{ id: '', text: 'Select SNMP Credentials' }, { id: 'Version 1', text: 'Version 1' }, { id: 'Version 2', text: 'Version 2' }, { id: 'Version 3', text: 'Version 3' }];
  public authProtocolList: SelectListItem<any>[] = [{ id: 'sha', text: 'sha' }, { id: 'md5', text: 'md5' }];
  public privacyProtocolList: SelectListItem<any>[] = [{ id: 'cfb128-aes', text: 'cfb128-aes' }, { id: 'cbc-3des-ede', text: 'cbc-3des-ede' }];

  public selectedSiteID;

  public selectedDeviceID;

  public blockActions: boolean;

  public importKeysList: ImportKey[] = [];

  public snmpPort: string;

  public snmpProtocol: string;

  public snmpTimeout: string;

  public snmpStart: string;
  
  public snmpEnd: string;
  
  public snmpCommunity: string;

  public snmpCredentials: string;

  public userName: string;
  public authProtocol: string;
  public authPassPhrase: string;
  public privacyProtocol: string;
  public privacyPassPhrase: string;
  public snmpCredentialVersions: string = '';
  public RefreshAD: boolean;
 
  get LCase(): string {
    return this.asLowerCase ? '1' : '0';
  }

  get strAsPowerShell(): string {
    return this.asPowerShell ? '1' : '0';
  }

  get strlimitedInfo(): string {
    return this.limitedInfo ? '1' : '0';
  }

  get Quite(): string {
    return this.quite ? '0' : '1';
  }

  get validAgenDownload(): boolean {
    return this.selectedSiteID && !this.blockActions && !!this.company && !!this.agentName;
  }

  get validNetworkAgentDownload(): boolean {
    return this.selectedSiteID && !this.blockActions && !!this.company && !!this.agentName && !!this.snmpStart && !!this.snmpEnd ;
  }

  constructor(
    _injector: Injector, 
    private _currentCompanyService: CurrentCompanyService,
    private toastr: ToastrService,
    private translate: TranslateService,
  ) {
    super(_injector);
  }

  ngOnInit() {
    this.importRequest = new ImportRequest('Devices', null,true);
    this.importLogRequest = new ImportRequest('Device', null,true);
    this.loadInfo();
    this.fileUploadKey = 'Device';
    this.getDevices();
    this.importKeys();
    this.getCurrentCompany();
    this.authProtocol = 'sha';
    this.privacyProtocol = 'cfb128-aes';
  }

  private getCurrentCompany() {
    const clientId = GlobalConstants.clientId;
    if (clientId) {
      this._currentCompanyService.getCurrentCompany().pipe(
        takeUntil(this._ngUnsubscribe)
      ).subscribe(company => {
        if (company) {
          this.company = {
            id: company.clientId,
            origin: {
              caption: '',
              clientId: company.clientId,
              clientName: company.companyName,
              description: '',
              icon: 'fa fa-company',
              id: company.clientId,
              itemType: 'Company',
              name: company.companyName,
              url: 'app/companies'
            },
            text: company.companyName
          };
  
          this.getSites(company.clientId);          
        }
      });
    }
  }

  public downloadKey() {
    const request: AddCollectorParams = {
      KeyName: this.agentName
    };

    this.blockActions = true;
    this.portalImportService.addDeviceCollector(request, this.agentName, 'txt')
    .subscribe((response: any) => {
      if (response && response.Status === false && response.Message) {
        this.toastr.error(response.Message);
        return;
      }
      this.blockActions = false;
      this.agentName = '';
      this.importKeys();
    },
    (err) => {
      this.toastr.error(err);
      this.blockActions = false;
    });
  }

  originalOrder = (a: KeyValue<number,string>, b: KeyValue<number,string>): number => {
    return 0;
  }

  public deleteKey(description: string, i: number) {
    this.blockActions = true;
    this.importKeysList.splice(i, 1);
    this.portalImportService.deleteKey(description)
      .subscribe(() => {
        this.importKeys();
        this.blockActions = false;
      });
  }

  public downloadAgent(type = '1') {
    const typeName = type === '1' ? 'txt' : 'vbs';
    let request: AddCollectorParams = {
      ClientID: this.company.origin.clientId,
      SiteID: this.selectedSiteID,
      AgentName: this.agentName,
      LCase: this.LCase,
      txt: typeName,
      RefreshAD: this.RefreshAD ? '1' : '0'
    };

    if (this.offline) {
      request.Offline = '1';
    }

    this.blockActions = true;
    this.portalImportService.addCollector(request, this.agentName, typeName,  'AddCollector')
      .subscribe((response: any) => {
        if (response && response.Status === false && response.Message) {
          this.toastr.error(response.Message);
        }
        this.blockActions = false;
      },
      (err) => {
        this.toastr.error(this.translate.instant('langErrorDownloadingAgent'));
        this.blockActions = false;
      });
  }

  public downloadGPOAgent(type = '1') {
    const typeName = type === '1' ? '1' : this.strAsPowerShell == '1' ? 'ps1' : 'vbs';
    const request: AddCollectorParams = {
      ClientID: this.company.origin.clientId,
      SiteID: this.selectedSiteID,
      AgentName: this.agentName,
      LCase: this.LCase,
      Quite: this.Quite,
	    strAsPowerShell: this.strAsPowerShell,
      txt: typeName
    };

    let endpoint = `/api/portal4/import/?rID=AddRMMCollector&DDOut=JStr&ClientID=${this.company.origin.clientId}&SiteID=${this.selectedSiteID}&AgentName=${this.agentName}&LCase=${this.LCase}&Quite=${this.Quite}&strAsPowerShell=${this.strAsPowerShell}&txt=${typeName}`;

    if (this.offline) {
      endpoint += '&Offline=1';
    }

    window.open(endpoint, '_blank');

    // this.blockActions = true;
    // this.portalImportService.addCollector(request, this.agentName, typeName,  'AddRMMCollector')
    //   .subscribe(() => {
    //     this.blockActions = false;
    //   });
  }

  public downloadOSAgent(type: '_linux' | '_mac') {
    const request: AddCollectorParams = {
      KeyName: this.agentName,
      ClientID: this.company.origin.clientId,
      SiteID: this.selectedSiteID, 
      DeviceTypeID: this.selectedDeviceID, 
      Type: type
    };

    this.blockActions = true;
    this.portalImportService.addDeviceCollector(request, this.agentName, 'sh')
      .subscribe(() => {
        this.blockActions = false;
      });

  }

  public getSites(clientID: string) {
    this.sites = [];
    this.blockActions = true;
    this.portalImportService.sitesList(clientID)
      .subscribe(response => {
        this.sites = response.map(v => ({
          id: v.SiteID,
          text: v.Name
        }));

        this.selectedSiteID = this.sites[0] && this.sites[0].id;
        this.blockActions = false;
      });
  }

  public getDevices() {
    this.blockActions = true;
    this.portalImportService.devicesList()
      .subscribe(response => {
        this.devices = response.map(v => ({
          id: v.DeviceTypeID,
          text: v.DeviceType
        }));
        this.blockActions = false;
      });

  }

  importKeys() {
    this.portalImportService.importKeys()
      .subscribe(importKeysList => {
        this.importKeysList = importKeysList;
      });
  }

  clearTabData() {
    this.agentName = '';
    this.selectedSiteID = null;
  }


  public downloadNetworkDiscoveryAgent(type = '1') {
    if (!this.validNetworkAgentDownload) {
      this.toastr.error(this.translate.instant('langAllRequiredFieldsMustBeEnter'));
    }
    else {
      const typeName = type === '1' ? 'txt' : 'ps1';
      const request: AddCollectorParams = {
        ClientID: this.company.origin.clientId,
        SiteID: this.selectedSiteID,
        AgentName: this.agentName,
        strlimitedInfo: this.strlimitedInfo,
        snmpPort: this.snmpPort,
        snmpProtocol: this.snmpProtocol,
        snmpTimeout: this.snmpTimeout,
        snmpStart: this.snmpStart,
        snmpEnd: this.snmpEnd,
        snmpCommunity: this.snmpCommunity,
        snmpCredentials: this.snmpCredentials,
        txt: typeName
      };

      this.portalImportService.downloadNetworkDiscoveryAgent(request, this.agentName, typeName)
        .subscribe((response: any) => {
          if (response && response.Status === false && response.Message) {
            this.toastr.error(response.Message);
          }
        },
          (err) => {
            this.toastr.error(err);
          });
    }
  }

  checkNumberValidation(data, type) {
    this.NumberSnmpPortError = false;
    this.NumberTimeoutError = false;
    if (type == 'snmpPort') {
      if (!(/^(\d*\.?)?\d*$/.test(data))) {
        this.NumberSnmpPortError = true;
      }
    } else {
      if (!(/^(\d*\.?)?\d*$/.test(data))) {
        this.NumberTimeoutError = true;
      }
      }
  }


  snmpCredentialsChange(value) {
    this.snmpCredentialVersions = value;
    if (value == 'Version 1') {
      this.snmpCommunity = 'version1communitystring'
      this.snmpCredentials = '';
    }
    else if (value == 'Version 2') {
      this.snmpCredentials = 'version:2c,community:' + this.snmpCommunity;
    }
    else if (value == 'Version 3')
      this.Version3Modal.show();
  }
  close() {
    this.Version3Modal.hide();
  }
  SNMPCommunityChange() {
    if (this.snmpCredentialVersions == 'Version 2') {
      this.snmpCredentials = 'version:2c,community:' + this.snmpCommunity;
      this.snmpCommunity = '';
    }
  }
  SubmitSNMPCommunity() {
    this.snmpCommunity = '';
    this.snmpCredentials = 'version:3,username:' + this.userName + ',authprotocol:' + this.authProtocol + ',authpassphrase:' + this.authPassPhrase + ',privprotocol:' + this.privacyProtocol + ',privpassphrase:' + this.privacyPassPhrase;
    this.close();
  }


}


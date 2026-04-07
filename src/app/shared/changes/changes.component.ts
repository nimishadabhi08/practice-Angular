import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { DateFormatService } from '../../services/date-format.service';
import { ChangeInfo } from '../models/change-info.model';
import Spreadsheet from "../../../libraries/x-spreadsheet-siportal";
import htmldiff from '../../../assets/script/htmldiff.js';
import { CompareChangesComponent } from '../compare-changes/compare-changes.component';
import { TranslateService } from '@ngx-translate/core';
declare let moment: any;

@Component({
  selector: 'changes',
  templateUrl: './changes.component.html',
  styleUrls: ['./changes.component.scss']
})
export class ChangesComponent implements OnInit {
  public dateFormatForMoment: string;
  @Input() public changeInfo: ChangeInfo;
  moment = moment;
  @ViewChild('compareChangeModal', { static: true }) compareChangeModal: CompareChangesComponent;
  constructor(
    private _dateFormatService: DateFormatService,
    private translate: TranslateService
  ) {
    this.getDateTimeFormat();
  }

  ngOnInit() {
    
  }

  private getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }
  titleCaseWord(fieldName: string) {
    if (fieldName) {
      switch (fieldName) {
        case 'ClientID':
          fieldName = this.translate.instant('langCompany')
          break;
        case 'AccountTypeID':
          fieldName = this.translate.instant('langAccountType')
          break;
        case 'SiteID':
          fieldName = this.translate.instant('langSite')
          break;
        case 'ExpireDate':
          fieldName = this.translate.instant('langExpireDate')
          break;
        case 'AgreementTypeID':
          fieldName = this.translate.instant('langAgreementType')
          break;
        case 'serialNumber':
          fieldName = this.translate.instant('langSerialNumber')
          break;
        case 'ContactID':
          fieldName = this.translate.instant('langContact')
          break;
        case 'PurchasePrice':
          fieldName = this.translate.instant('langPurchasePrice')
          break;
        case 'SalePrice':
          fieldName = this.translate.instant('langSalePrice')
          break;
        case 'InstallDate':
          fieldName = this.translate.instant('langInstallDate')
          break;
        case 'IssueDate':
          fieldName = this.translate.instant('langIssueDate')
          break;
        case 'AgreementSubTypeID':
          fieldName = this.translate.instant('langAgreementSubType')
          break;
        case 'HomePhone':
          fieldName = this.translate.instant('langHomePhone')
          break;
        case 'AddressID':
        case 'addressID':
          fieldName = this.translate.instant('langAddress')
          break;
        case 'TechTel':
          fieldName = this.translate.instant('langTechTelephone')
          break;
        case 'FirstName':
          fieldName = this.translate.instant('langFirstname')
          break;
        case 'LastName':
          fieldName = this.translate.instant('langLastname')
          break;
        case 'MIDDLEINITIAL':
        case 'MiddleInitial':
          fieldName = this.translate.instant('langMiddleInitial')
          break;
        case 'ContactTypeID':
          fieldName = this.translate.instant('langContactTypeID')
          break;
        case 'ContactRating':
          fieldName = this.translate.instant('langContactRating')
          break;
        case 'Ext':
          fieldName = this.translate.instant('langExtension')
          break;
        case 'ciName':
          fieldName = this.translate.instant('langConfigObjectName')
          break;
        case 'ciDescription':
          fieldName = this.translate.instant('langReportDescription')
          break;
        case 'ConfigObjectTypeID':
          fieldName = this.translate.instant('langConfigurationType')
          break;
        case 'DeviceID':
          fieldName = this.translate.instant('langDevice')
          break;
        case 'EmailExpire':
          fieldName = 'Email Expire'
          break;
        case 'InputHost':
          fieldName = 'Input Host'
          break;
        case 'InputDate':
          fieldName = 'Input Date'
          break;
        case 'InputTime':
          fieldName = 'Input Time'
          break;
        case 'NoteBit':
          fieldName = this.translate.instant('langNote')
          break;
        case 'DocName':
          fieldName = this.translate.instant('langDocumentName')
          break;
        case 'PublicPassword':
          fieldName = this.translate.instant('langPublicPassword')
          break;
        case 'ModifiedBy':
          fieldName = 'Modified By'
          break;
        case 'DocumentTypeID':
          fieldName = this.translate.instant('langDocumenttype')
          break;
        case 'URLMetaData':
          fieldName = 'URL MetaData'
          break;
        case 'KBSubCategoryID':
          fieldName = this.translate.instant('langSubcategory')
          break;
        case 'KBName':
          fieldName = this.translate.instant('langKBName')
          break;
        case 'KBCategoryID':
          fieldName = this.translate.instant('langCategory')
          break;
        case 'SiteNumberOfPCs':
          fieldName = 'Estimated # of Users'
          break;
        case 'FacilityNumberOfPCs':
          fieldName = 'Facility Number Of PCs'
          break;
        case 'FollowUpDate':
          fieldName = 'FollowUp Date '
          break;
        case 'CabinetFacilityID':
          fieldName = 'Cabinet Facility'
          break;
        case 'CabinetSiteID':
          fieldName = 'Cabinet Site'
          break;
        case 'SubnetName':
          fieldName = "Subnet Name"
          break;
        case 'VLANID':
          fieldName = this.translate.instant('langVLANId')
          break;
        case 'SubnetMask':
          fieldName = this.translate.instant('langSubnetMask')
          break;
        case 'SubnetSize':
          fieldName = this.translate.instant('langSubnetSize')
          break;
        case 'DefaultGW':
          fieldName = this.translate.instant('langDefaultGW')
          break;
        case 'DNSServer2':
          fieldName = 'DNS Server2'
          break;
        case 'DNSServer1':
          fieldName = 'DNS Server1'
          break;
        case 'DHCPServer':
          fieldName = 'DHCP Server '
          break;
        case 'account':
          fieldName = this.translate.instant('langAccountNumber')
          break;
        case 'UnUsed':
          fieldName = 'Unused '
          break;
        case 'InstalledBy':
          fieldName = this.translate.instant('langInstalledBy')
          break;
        case 'cabinetid':
          fieldName = this.translate.instant('langCabinet')
          break;
        case 'Link':
          fieldName = this.translate.instant('langURIPath')
          break;
        case 'ClientTypeID':
          fieldName = this.translate.instant('langClientType')
          break;
        case 'NotifyExpire':
          fieldName = this.translate.instant('langNotifyExpire')
          break;
        case 'InvoiceNumber':
          fieldName = this.translate.instant('langinvoicenumber')
          break;
        case 'PurchaseOrderNumber':
          fieldName = this.translate.instant('langpurchaseordernumber')
          break;
        case 'servicepack':
          fieldName = this.translate.instant('langServicePack')
          break;
        case 'BuildNumber':
          fieldName = this.translate.instant('langBuildNumber')
          break;
        case 'altlink':
          fieldName = this.translate.instant('langAlternativeLink')
          break;
      }
      return fieldName[0].toUpperCase() + fieldName.substr(1);
    }
    else
     return fieldName;
    
  }

  changeDiff(object) {
    this.compareChangeModal.show(object, htmldiff(object.OldValue, object.NewValue));
  }
}

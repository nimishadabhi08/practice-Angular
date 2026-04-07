import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../../../services/keys';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { ObjectType } from '../../../../shared/models/enums/object-type.enum';
import { PrintableReportsOptions } from '../../models/printable-reports-options.enum';

@Component({
  selector: 'app-printable-report-option',
  templateUrl: './printable-report-option.component.html',
  styleUrls: ['./printable-report-option.component.scss']
})
export class PrintableReportOptionComponent implements OnInit {
  @ViewChild('modal', { static: true }) modal: ModalDirective;
  @Output() selectPrintableOptionEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() selectPortalReportOptionsEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() resetPortalReportEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() generateReportEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() resetWMIPortalReportEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() generateWMIReportEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() classificationEvent: EventEmitter<any> = new EventEmitter<any>();

  public form: UntypedFormGroup;
  reportOptions: any;
  portalReportOptions: any;
  current_user: any;
  wmiReportOptions: any;
  isWMIReport: boolean = false;
  reportClassification: any;
  constructor(
    private _fb: UntypedFormBuilder,
    private storageManager: LocalStoreManager,
    private translate: TranslateService
  ) {
    this.form = this._fb.group({
      PortalLogo: [true],
      Header: [true],
      IncludePasswords: [true],
      IncludeMFA: [true],
      Footer: [true],
      PasswordSection: [true],
      Synopsis: [true],
      Listing: [true],
      LinebreakAccount: [true],
      LinebreakAgreement: [true],
      LinebreakConfigObject: [true],
      LinebreakDevice: [true],
      LinebreakDocument: [true],
      LinebreakKB: [true],
      LinebreakFormInstance: [true],
      LinebreakSite: [true],
      LinebreakFacility: [true],
      LinebreakCabinet: [true],
      LinebreakIPNetwork: [true],
      LinebreakContact: [true],
      DeviceListingInFacility: [true],
      CabinetListingInFacility: [true],
      DeviceListingInIPNetwork: [true],
      DeviceListingInCabinet: [true],
      AccountListingInSite: [true],
      ContactListingInSite: [true],
      AgreementListingInSite: [true],
      DeviceListingInSite: [true],
      FacilityListingInSite: [true],
      CabinetListingInSite: [true],
      IPNetworkListingInSite: [true],
      ConfigListingInSite:[true],
      HideOutOfServiceObjects:[true],
      Account: [true],
      Agreement: [true],
      Configuration: [true],
      Device: [true],
      Document: [true],
      KB: [true],
      Form: [true],
      Site: [true],
      Facility: [true],
      Cabinet: [true],
      IPNetwork: [true],
      Contact: [true]
    });
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

 
  ngOnInit() {
  }

  public show(reportOption, portalReportOptions, wmiReportOptions, isWMIReport, reportClassification): void {
    this.isWMIReport = isWMIReport;
    this.reportClassification = reportClassification;
    if (isWMIReport) {
      this.wmiReportOptions = wmiReportOptions;

    } else {
      this.reportOptions = reportOption;
      this.portalReportOptions = portalReportOptions;
    
      this.patchReportValue();
    }
    this.modal.show();
  }

  public submit(): void {
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.PortalLogo).checked = this.form.get('PortalLogo').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Header).checked = this.form.get('Header').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IncludePasswords).checked = this.form.get('IncludePasswords').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IncludeMFA).checked = this.form.get('IncludeMFA').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Footer).checked = this.form.get('Footer').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.PasswordSection).checked = this.form.get('PasswordSection').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Synopsis).checked = this.form.get('Synopsis').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Listing).checked = this.form.get('Listing').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakAccount).checked = this.form.get('LinebreakAccount').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakAgreement).checked = this.form.get('LinebreakAgreement').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakConfigObject).checked = this.form.get('LinebreakConfigObject').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakDevice).checked = this.form.get('LinebreakDevice').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakDocument).checked = this.form.get('LinebreakDocument').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakKB).checked = this.form.get('LinebreakKB').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakFormInstance).checked = this.form.get('LinebreakFormInstance').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakSite).checked = this.form.get('LinebreakSite').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakFacility).checked = this.form.get('LinebreakFacility').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakCabinet).checked = this.form.get('LinebreakCabinet').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakIPNetwork).checked = this.form.get('LinebreakIPNetwork').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakContact).checked = this.form.get('LinebreakContact').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInFacility).checked = this.form.get('DeviceListingInFacility').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInFacility).checked = this.form.get('CabinetListingInFacility').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInIPNetwork).checked = this.form.get('DeviceListingInIPNetwork').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInCabinet).checked = this.form.get('DeviceListingInCabinet').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AccountListingInSite).checked = this.form.get('AccountListingInSite').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ContactListingInSite).checked = this.form.get('ContactListingInSite').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AgreementListingInSite).checked = this.form.get('AgreementListingInSite').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInSite).checked = this.form.get('DeviceListingInSite').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.FacilityListingInSite).checked = this.form.get('FacilityListingInSite').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInSite).checked = this.form.get('CabinetListingInSite').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IPNetworkListingInSite).checked = this.form.get('IPNetworkListingInSite').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ConfigListingInSite).checked = this.form.get('ConfigListingInSite').value;
    this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.HideOutOfServiceObjects).checked = this.form.get('HideOutOfServiceObjects').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.Account).checked = this.form.get('Account').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.Agreement).checked = this.form.get('Agreement').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.ConfigObject).checked = this.form.get('Configuration').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.Device).checked = this.form.get('Device').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.Document).checked = this.form.get('Document').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.KB).checked = this.form.get('KB').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.FormInstance).checked = this.form.get('Form').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.Site).checked = this.form.get('Site').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.Facility).checked = this.form.get('Facility').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.Cabinet).checked = this.form.get('Cabinet').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.IPNetwork).checked = this.form.get('IPNetwork').value;
    this.portalReportOptions.find((obj) => obj.name == ObjectType.Contact).checked = this.form.get('Contact').value;

    this.selectPrintableOptionEvent.emit(this.reportOptions);
    this.selectPortalReportOptionsEvent.emit(this.portalReportOptions);
    this.classificationEvent.emit(this.reportClassification);
    this.generateReportEvent.emit();
    this.modal.hide();
  }
  onResetPortalReport() {
    this.initPortalReportElements();
    this.resetPortalReportEvent.emit();
  }

  private async initPortalReportElements() {
    var portalTempArray = [];
    this.portalReportOptions.forEach(p => {
      portalTempArray.push({
        title: p.title,
        name: p.name,
        checked: false,
        checkforlisting: false
      });
    });
    this.portalReportOptions = [];
    this.portalReportOptions = portalTempArray;
    this.reportOptions = [
      { title: this.translate.instant('langReportIncludeLogo'), name: PrintableReportsOptions.PortalLogo, checked: false, checkforlisting: false },
      { title: this.translate.instant('langReportIncludeHeader'), name: PrintableReportsOptions.Header, checked: false, checkforlisting: false },
      { title: this.translate.instant('langReportIncludePasswords'), name: PrintableReportsOptions.IncludePasswords, checked: false, checkforlisting: false },
      { title: this.translate.instant('langReportIncludeMFA'), name: PrintableReportsOptions.IncludeMFA, checked: false, checkforlisting: false },
      { title: this.translate.instant('langLogoOnPageFooter'), name: PrintableReportsOptions.Footer, checked: false, checkforlisting: false },
      { title: this.translate.instant('langPasswordsSections'), name: PrintableReportsOptions.PasswordSection, checked: false, checkforlisting: false },
      { title: this.translate.instant('langSynopsis'), name: PrintableReportsOptions.Synopsis, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDisplayObjectsInDatagrid'), name: PrintableReportsOptions.Listing, checked: false, checkforlisting: false },
      { title: this.translate.instant('langAccount'), name: PrintableReportsOptions.LinebreakAccount, checked: false, checkforlisting: false },
      { title: this.translate.instant('langAgreement'), name: PrintableReportsOptions.LinebreakAgreement, checked: false, checkforlisting: false },
      { title: this.translate.instant('langCabinet'), name: PrintableReportsOptions.LinebreakCabinet, checked: false, checkforlisting: false },
      { title: this.translate.instant('langConfiguration'), name: PrintableReportsOptions.LinebreakConfigObject, checked: false, checkforlisting: false },
      { title: this.translate.instant('langContact'), name: PrintableReportsOptions.LinebreakContact, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.LinebreakDevice, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDocument'), name: PrintableReportsOptions.LinebreakDocument, checked: false, checkforlisting: false },
      { title: this.translate.instant('langFacility'), name: PrintableReportsOptions.LinebreakFacility, checked: false, checkforlisting: false },
      { title: this.translate.instant('langFormInstance'), name: PrintableReportsOptions.LinebreakFormInstance, checked: false, checkforlisting: false },
      { title: this.translate.instant('langKB'), name: PrintableReportsOptions.LinebreakKB, checked: false, checkforlisting: false },
      { title: this.translate.instant('langSite'), name: PrintableReportsOptions.LinebreakSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langIPNetwork'), name: PrintableReportsOptions.LinebreakIPNetwork, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.DeviceListingInFacility, checked: false, checkforlisting: false },
      { title: this.translate.instant('langCabinet'), name: PrintableReportsOptions.CabinetListingInFacility, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.DeviceListingInIPNetwork, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.DeviceListingInCabinet, checked: false, checkforlisting: false },
      { title: this.translate.instant('langAccount'), name: PrintableReportsOptions.AccountListingInSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langContact'), name: PrintableReportsOptions.ContactListingInSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langAgreement'), name: PrintableReportsOptions.AgreementListingInSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langDevice'), name: PrintableReportsOptions.DeviceListingInSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langFacility'), name: PrintableReportsOptions.FacilityListingInSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langCabinet'), name: PrintableReportsOptions.CabinetListingInSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langIPNetwork'), name: PrintableReportsOptions.IPNetworkListingInSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langConfiguration'), name: PrintableReportsOptions.ConfigListingInSite, checked: false, checkforlisting: false },
      { title: this.translate.instant('langHideOutOfServiceObjects'), name: PrintableReportsOptions.HideOutOfServiceObjects, checked: false, checkforlisting: false },
    ];
    this.patchReportValue();
  }

  patchReportValue() {
    this.form.patchValue({
      PortalLogo: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.PortalLogo).checked,
      Header: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Header).checked,
      IncludePasswords: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IncludePasswords).checked,
      IncludeMFA: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IncludeMFA).checked,
      Footer: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Footer).checked,
      PasswordSection: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.PasswordSection).checked,
      Synopsis: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Synopsis).checked,
      Listing: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.Listing).checked,
      LinebreakAccount: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakAccount).checked,
      LinebreakAgreement: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakAgreement).checked,
      LinebreakConfigObject: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakConfigObject).checked,
      LinebreakDevice: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakDevice).checked,
      LinebreakDocument: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakDocument).checked,
      LinebreakKB: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakKB).checked,
      LinebreakFormInstance: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakFormInstance).checked,
      LinebreakSite: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakSite).checked,
      LinebreakFacility: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakFacility).checked,
      LinebreakCabinet: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakCabinet).checked,
      LinebreakIPNetwork: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakIPNetwork).checked,
      LinebreakContact: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.LinebreakContact).checked,
      DeviceListingInFacility: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInFacility).checked,
      CabinetListingInFacility: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInFacility).checked,
      DeviceListingInIPNetwork: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInIPNetwork).checked,
      DeviceListingInCabinet: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInCabinet).checked,
      AccountListingInSite: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AccountListingInSite).checked,
      ContactListingInSite: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ContactListingInSite).checked,
      AgreementListingInSite: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.AgreementListingInSite).checked,
      DeviceListingInSite: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.DeviceListingInSite).checked,
      FacilityListingInSite: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.FacilityListingInSite).checked,
      CabinetListingInSite: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.CabinetListingInSite).checked,
      IPNetworkListingInSite: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.IPNetworkListingInSite).checked,
      ConfigListingInSite: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.ConfigListingInSite).checked,
      HideOutOfServiceObjects: this.reportOptions.find((obj) => obj.name == PrintableReportsOptions.HideOutOfServiceObjects).checked,
      Account: this.portalReportOptions.find((obj) => obj.name == ObjectType.Account).checked,
      Agreement: this.portalReportOptions.find((obj) => obj.name == ObjectType.Agreement).checked,
      Configuration: this.portalReportOptions.find((obj) => obj.name == ObjectType.ConfigObject).checked,
      Device: this.portalReportOptions.find((obj) => obj.name == ObjectType.Device).checked,
      Document: this.portalReportOptions.find((obj) => obj.name == ObjectType.Document).checked,
      KB: this.portalReportOptions.find((obj) => obj.name == ObjectType.KB).checked,
      Form: this.portalReportOptions.find((obj) => obj.name == ObjectType.FormInstance).checked,
      Site: this.portalReportOptions.find((obj) => obj.name == ObjectType.Site).checked,
      Facility: this.portalReportOptions.find((obj) => obj.name == ObjectType.Facility).checked,
      Cabinet: this.portalReportOptions.find((obj) => obj.name == ObjectType.Cabinet).checked,
      IPNetwork: this.portalReportOptions.find((obj) => obj.name == ObjectType.IPNetwork).checked,
      Contact: this.portalReportOptions.find((obj) => obj.name == ObjectType.Contact).checked

    });
  }
  close() {
    this.isWMIReport = false;
    this.modal.hide();
  }
  resetWMIReport() {
    this.resetWMI();
    this.resetWMIPortalReportEvent.emit();
  }
  resetWMI() {
    var wmiReportOptionsArray = [];
    this.wmiReportOptions.forEach(p => {
      wmiReportOptionsArray.push({
        title: p.title,
        name: p.name,
        checked: false,
        checkforlisting: false,
        options: p.options,
        valueS: null,
        nameS: p.nameS
      });
    });
    this.wmiReportOptions = [];
    this.wmiReportOptions = wmiReportOptionsArray;
  }
  submitWMIReport() {
    this.generateWMIReportEvent.emit(this.wmiReportOptions);
  }
  
  handleMFAChange(checked: boolean) {
    if (!this.current_user?.PasswordAdmin && checked) {
      this.form.get('IncludeMFA').setValue(false);
    }
  }
}

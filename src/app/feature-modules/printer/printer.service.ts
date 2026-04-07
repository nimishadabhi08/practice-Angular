import { ComponentFactory, ComponentFactoryResolver, ComponentRef, Injectable, ReflectiveInjector, ViewContainerRef } from '@angular/core';
import { Observable, of } from 'rxjs';
import { IObject } from '../../shared/models/iobject.interface';
import { DocumentTemplateComponent } from './templates/document/document.component';
import { Relationship } from '../../shared/models/relationship.model';
import { Folder } from '../../shared/models/folder.model';
import { Interaction } from '../../shared/models/interaction.model';
import { LocalCredential } from '../../shared/models/local-credential.model';
import { ObjectType } from '../../shared/models/enums/object-type.enum';
import { ContactTemplateComponent } from './templates/contact/contact.component';
import { Skill } from '../../shared/models/skill.interface';
import { ContactDevice } from '../../shared/models/contact-device.model';
import { ContactConfiguration } from '../../shared/models/contact-configuration.model';
import { FormInstanceTemplateComponent } from './templates/form-instance/form-instance.component';
import { DateFormatService } from '../../services/date-format.service';
import { DateFormat } from '../../shared/models/date-format.model';
import { PrintableCustomTemplate } from '../../shared/models/printable-custom-template.model';
import { KbTemplateComponent } from './templates/kb/kb.component';
import { AccountTemplateComponent } from './templates/account/account.component';
import { AgreementTemplateComponent } from './templates/agreement/agreement.component';
import { ConfigurationTemplateComponent } from './templates/configuration/configuration.component';
import { DeviceTemplateComponent } from './templates/device/device.component';
import { ObjectNote } from '../../shared/models/object-note.model';
import { Configuration } from '../../shared/models/device.model';
import { Service } from '../../shared/models/service.model';
import { NetworkInterface } from '../../shared/models/network-interface.model';
import { CompanyTemplateComponent } from './templates/company/company.component';
import { RelatedForm } from '../../shared/models/related-form.model';
import { CabinetTemplateComponent } from './templates/cabinet/cabinet.component';
import { RelatedDevice } from '../../shared/models/related-device.model';
import { FacilityTemplateComponent } from './templates/facility/facility.component';
import { RelatedFacility } from '../../shared/models/related-facility.model';
import { SiteTemplateComponent } from './templates/site/site.component';
import { CabinetDatagridItem } from '../../shared/models/cabinet-datagrid-item';
import { IPNetworkDatagridItem } from '../../shared/models/ip-network-datagrid-item';
import { AccountDatagridItem } from '../../shared/models/account-datagrid-item';
import { ContactDatagridItem } from '../../shared/models/contact-datagrid-item';
import { AgreementDatagridItem } from '../../shared/models/agreement-datagrid-item';
import { IPNetworkTemplateComponent } from './templates/ip-network/ip-network.component';
import { PasswordsComponent } from './templates/passwords/passwords.component';
import { PasswordSection } from './templates/passwords/models/passwords-section.model';
import { SynopsisComponent } from './templates/synopsis/synopsis.component';
import { ListingComponent } from './templates/listing/listing.component';
import { ConfigDatagridItem } from '../../shared/models/config-datagrid-item';

@Injectable()
export class PrinterService {
  private _dateFormat: DateFormat;

  constructor(
    private _componentFactoryResolver: ComponentFactoryResolver,
    private _dateFormatService: DateFormatService
  ) {
    this._dateFormatService.getDateFormat().subscribe(response => {
      this._dateFormat = response;
    });
  }

  public loadComponent(
    vcr: ViewContainerRef,
    object: IObject,
    relationships: Relationship[],
    folders: Folder[],
    interactions: Interaction[],
    credentials: LocalCredential[],
    customTemplates: PrintableCustomTemplate[],
    skills: Skill[],
    contactDevices?: ContactDevice[] | RelatedDevice[],
    contactConfigurations?: ContactConfiguration | Configuration,
    objectNotes?: ObjectNote[],
    services?: Service[],
    networkInterfaces?: NetworkInterface[],
    relatedForms?: RelatedForm[],
    relatedFacilities?: RelatedFacility[],
    relatedCabinets?: CabinetDatagridItem[],
    relatedIPNetworks?: IPNetworkDatagridItem[],
    relatedAccounts?: AccountDatagridItem[],
    relatedContacts?: ContactDatagridItem[],
    relatedAgreements?: AgreementDatagridItem[],
    relatedDevices?: RelatedDevice[],
    relatedConfiguration?: ConfigDatagridItem[],
    footerImg?: string,
    devices?: any[],
    LinebreakAccount?: boolean,
    LinebreakAgreement?: boolean,
    LinebreakCabinet?: boolean,
    LinebreakConfigObject?: boolean,
    LinebreakContact?: boolean,
    LinebreakDevice?: boolean,
    LinebreakDocument?: boolean,
    LinebreakFacility?: boolean,
    LinebreakIPNetwork?: boolean,
    LinebreakKB?: boolean,
    LinebreakSite?: boolean,
    LinebreakFormInstance?: boolean,
    LinebreakCompany?: boolean,
    DeviceListingInFacility?: boolean,
    CabinetListingInFacility?: boolean,
    DeviceListingInIPNetwork?: boolean,
    DeviceListingInCabinet?: boolean,
    AccountListingInSite?: boolean,
    ContactListingInSite?: boolean,
    AgreementListingInSite?: boolean,
    DeviceListingInSite?: boolean,
    FacilityListingInSite?: boolean,
    CabinetListingInSite?: boolean,
    IPNetworkListingInSite?: boolean,
    ConfigListingInSite?: boolean,
    Classification?: string  ): Observable<ComponentRef<any>> {
    vcr.clear();

    let factory: ComponentFactory<any>;
    if (object && object.ItemType == undefined) {
      if (object.itemType)
        object.ItemType = object.itemType;
    }
    switch (object.ItemType) {
      case ObjectType.Document:
        factory = this._componentFactoryResolver.resolveComponentFactory(DocumentTemplateComponent);
        break;

      case ObjectType.Contact:
        factory = this._componentFactoryResolver.resolveComponentFactory(ContactTemplateComponent);
        break;

      case ObjectType.FormInstance:
        factory = this._componentFactoryResolver.resolveComponentFactory(FormInstanceTemplateComponent);
        break;

      case ObjectType.KB:
        factory = this._componentFactoryResolver.resolveComponentFactory(KbTemplateComponent);
        break;

      case ObjectType.Account:
        factory = this._componentFactoryResolver.resolveComponentFactory(AccountTemplateComponent);
        break;

      case ObjectType.Agreement:
        factory = this._componentFactoryResolver.resolveComponentFactory(AgreementTemplateComponent);
        break;

      case ObjectType.Configuration:
        factory = this._componentFactoryResolver.resolveComponentFactory(ConfigurationTemplateComponent);
        break;

      case ObjectType.Device:
        factory = this._componentFactoryResolver.resolveComponentFactory(DeviceTemplateComponent);
        break;

      case ObjectType.Company:
        factory = this._componentFactoryResolver.resolveComponentFactory(CompanyTemplateComponent);
        break;

      case ObjectType.Cabinet:
        factory = this._componentFactoryResolver.resolveComponentFactory(CabinetTemplateComponent);
        break;

      case ObjectType.Facility:
        factory = this._componentFactoryResolver.resolveComponentFactory(FacilityTemplateComponent);
        break;

      case ObjectType.Site:
        factory = this._componentFactoryResolver.resolveComponentFactory(SiteTemplateComponent);
        break;

      case ObjectType.IPNetwork:
        factory = this._componentFactoryResolver.resolveComponentFactory(IPNetworkTemplateComponent);
        break;

      case ObjectType.Synopsis:
        factory = this._componentFactoryResolver.resolveComponentFactory(IPNetworkTemplateComponent);
        break;
    }


    const injector = ReflectiveInjector.fromResolvedProviders([], vcr.parentInjector);
    const comp = factory.create(injector);

    const objInstance = <IObject>object;
    comp.instance.dateFormatForMoment = this._dateFormat.DatePickerFormat;
    comp.instance.object = objInstance;
    comp.instance.relationships = relationships;
    comp.instance.folders = folders;
    comp.instance.interactions = interactions;
    comp.instance.credentials = credentials;
    comp.instance.customTemplates = customTemplates;
    comp.instance.displayFooter = footerImg ? true : false;
    comp.instance.footerImg = footerImg;
    comp.instance.devices = devices;
    comp.instance.displayFooter = footerImg ? true : false;
    comp.instance.LinebreakAccount = LinebreakAccount;
    comp.instance.LinebreakAgreement = LinebreakAgreement;
    comp.instance.LinebreakCabinet = LinebreakCabinet;
    comp.instance.LinebreakConfigObject = LinebreakConfigObject;
    comp.instance.LinebreakContact = LinebreakContact;
    comp.instance.LinebreakDevice = LinebreakDevice;
    comp.instance.LinebreakDocument = LinebreakDocument;
    comp.instance.LinebreakFacility = LinebreakFacility;
    comp.instance.LinebreakFormInstance = LinebreakFormInstance;
    comp.instance.LinebreakKB = LinebreakKB;
    comp.instance.LinebreakSite = LinebreakSite;
    comp.instance.LinebreakIPNetwork = LinebreakIPNetwork;
    comp.instance.LinebreakCompany = LinebreakCompany;
    comp.instance.DeviceListingInFacility = DeviceListingInFacility;
    comp.instance.CabinetListingInFacility = CabinetListingInFacility;
    comp.instance.DeviceListingInIPNetwork = DeviceListingInIPNetwork;
    comp.instance.DeviceListingInCabinet = DeviceListingInCabinet;
    comp.instance.AccountListingInSite = AccountListingInSite;
    comp.instance.ContactListingInSite = ContactListingInSite;
    comp.instance.AgreementListingInSite = AgreementListingInSite;
    comp.instance.DeviceListingInSite = DeviceListingInSite;
    comp.instance.FacilityListingInSite = FacilityListingInSite;
    comp.instance.CabinetListingInSite = CabinetListingInSite;
    comp.instance.IPNetworkListingInSite = IPNetworkListingInSite;
    comp.instance.ConfigListingInSite = ConfigListingInSite;
    if (skills) {
      comp.instance.skills = skills;
    }

    if (contactDevices) {
      comp.instance.contactDevices = contactDevices;
    }

    if (contactConfigurations) {
      comp.instance.contactConfigurations = contactConfigurations;
    }

    if (objectNotes) {
      comp.instance.objectNotes = objectNotes;
    }

    if (services) {
      comp.instance.services = services;
    }

    if (networkInterfaces) {
      comp.instance.networkInterfaces = networkInterfaces;
    }

    if (relatedForms) {
      comp.instance.relatedForms = relatedForms;
    }

    if (relatedFacilities) {
      comp.instance.relatedFacilities = relatedFacilities;
    }

    if (relatedCabinets) {
      comp.instance.relatedCabinets = relatedCabinets;
    }

    if (relatedIPNetworks) {
      comp.instance.relatedIPNetworks = relatedIPNetworks;
    }

    if (relatedAccounts) {
      comp.instance.relatedAccounts = relatedAccounts;
    }

    if (relatedContacts) {
      comp.instance.relatedContacts = relatedContacts;
    }

    if (relatedAgreements) {
      comp.instance.relatedAgreements = relatedAgreements;
    }
    if (relatedConfiguration) {
      comp.instance.relatedConfiguration = relatedConfiguration;
    }
    if (relatedDevices) {
      comp.instance.relatedDevices = relatedDevices;
    }
    comp.changeDetectorRef.detectChanges();

    vcr.insert(comp.hostView);
    return of(comp);
  }

  /**
   * Loads a password component that will display all the passwords for the given objects.
   * 
   * @param vcr is the ViewContainerRef
   * @param sections is the array that contains the sections with credentials
   * @param footerImg is the optional footer image source for the footer
   * @returns an Observable that will resolve into the component.
   */
  public loadPasswordListComponent(vcr: ViewContainerRef, sections: PasswordSection[], footerImg?: string, passwordList?: any) {
    vcr.clear();
    const factory = this._componentFactoryResolver.resolveComponentFactory(PasswordsComponent)
    const componentRef = vcr.createComponent<PasswordsComponent>(factory);

    componentRef.instance.passwordList = passwordList;
    componentRef.instance.sections = sections;
    componentRef.instance.footerImg = footerImg;
    componentRef.instance.displayFooter = footerImg ? true : false;
    componentRef.changeDetectorRef.detectChanges();

    vcr.insert(componentRef.hostView);
    return of(componentRef);
  }

  public loadSynopsisComponent(vcr: ViewContainerRef, synopsis: any, footerImg?: string,) {
    vcr.clear();
    const factory = this._componentFactoryResolver.resolveComponentFactory(SynopsisComponent)
    const componentRef = vcr.createComponent<SynopsisComponent>(factory);

    componentRef.instance.synopsis = synopsis.synopsis;
    componentRef.instance.listing = synopsis;
    componentRef.instance.footerImg = footerImg;
    componentRef.instance.displayFooter = footerImg ? true : false;
    componentRef.changeDetectorRef.detectChanges();
    vcr.insert(componentRef.hostView);
    return of(componentRef);
  }

  public loadListingComponent(vcr: ViewContainerRef, listing: any, footerImg?: string,) {
    vcr.clear();
    const factory = this._componentFactoryResolver.resolveComponentFactory(ListingComponent)
    const componentRef = vcr.createComponent<ListingComponent>(factory);

    componentRef.instance.listing = listing;
    componentRef.instance.footerImg = footerImg;
    componentRef.instance.displayFooter = footerImg ? true : false;
    componentRef.instance.dateFormatForMoment = this._dateFormat.DatePickerFormat;
    componentRef.changeDetectorRef.detectChanges();
    vcr.insert(componentRef.hostView);
    return of(componentRef);
  }
}

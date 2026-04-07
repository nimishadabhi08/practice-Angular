import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { RelatedDevice } from '../../../../shared/models/related-device.model';
import { Site } from '../../../../shared/models/site.model';
import { Folder } from '../../../../shared/models/folder.model';
import { Interaction } from '../../../../shared/models/interaction.model';
import { LocalCredential } from '../../../../shared/models/local-credential.model';
import { Relationship } from '../../../../shared/models/relationship.model';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { GeneralItem } from '../../../../shared/models/general-item.model';
import { RelatedFacility } from '../../../../shared/models/related-facility.model';
import { CabinetDatagridItem } from '../../../../shared/models/cabinet-datagrid-item';
import { IPNetworkDatagridItem } from '../../../../shared/models/ip-network-datagrid-item';
import { AccountDatagridItem } from '../../../../shared/models/account-datagrid-item';
import { ContactDatagridItem } from '../../../../shared/models/contact-datagrid-item';
import { AgreementDatagridItem } from '../../../../shared/models/agreement-datagrid-item';
import { Helpers } from '../../../../core/helpers/customHelpers';
import { ConfigDatagridItem } from '../../../../shared/models/config-datagrid-item';
import md from 'markdown-it';
declare let moment: any;

@Component({
  selector: 'app-site',
  templateUrl: './site.component.html',
  styleUrls: ['./site.component.scss']
})
export class SiteTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: Site;
  @Input() relationships: Relationship[];
  @Input() folders: Folder[];
  @Input() interactions: Interaction[];
  @Input() credentials: LocalCredential[];
  @Input() customTemplates: PrintableCustomTemplate[];
  @Input() relatedDevices: RelatedDevice[];
  @Input() relatedFacilities: RelatedFacility[];
  @Input() relatedCabinets: CabinetDatagridItem[];
  @Input() relatedIPNetworks: IPNetworkDatagridItem[];
  @Input() relatedAccounts: AccountDatagridItem[];
  @Input() relatedContacts: ContactDatagridItem[];
  @Input() relatedAgreements: AgreementDatagridItem[];
  @Input() relatedConfiguration: ConfigDatagridItem[];
  @Input() dateFormatForMoment: string;
  @Input() displayFooter: boolean = true;
  @Input() LinebreakSite: boolean = true;
  @Input() DeviceListingInCabinet: boolean = true;
  @Input() AccountListingInSite: boolean = true;
  @Input() ContactListingInSite: boolean = true;
  @Input() AgreementListingInSite: boolean = true;
  @Input() DeviceListingInSite: boolean = true;
  @Input() FacilityListingInSite: boolean = true;
  @Input() CabinetListingInSite: boolean = true;
  @Input() IPNetworkListingInSite: boolean = true;
  @Input() ConfigListingInSite: boolean = true;
  footerImg: string = '';
  public generalItems: GeneralItem[] = [];
  valueAvilable: boolean = true;
  generalValueAvilable: boolean = true;
  constructor() { }

  ngOnInit() {
    this.generalItems.push({
      value: this.object.ContactName,
      title: 'Contact',
      icon: 'fas fa-user'
    },
    {
      value: this.object.SiteNumberOfPCs,
      title: 'Estimated # of Users',
      icon: 'fas fa-user'
    });

    if (this.object.Diagram) {
      this.generalItems.push({
        value: this.object.filename,
        title: 'Diagram',
        icon: 'fa fa-download'
      });
    }

    this.generalItems.push({
      value: '',
      title: 'Address',
      icon: 'fa fa-calendar',
      isAddress: true,
      address: {
        address1: this.object.address1,
        address2: this.object.address2,
        city: this.object.city,
        state: this.object.state,
        zip: this.object.zip,
        countryidiso3: this.object.countryidiso3
      }
    });
  }
  getTitle(title) {
    return Helpers.getTitle(title);
  }


  chekedValueExits(customTemplate) {
    this.valueAvilable = false;
    if (customTemplate && customTemplate.sections) {
      customTemplate.sections.forEach((section, index) => {
        section.Fields.forEach((field, index) => {
          if (field.FieldValue != null) {
            this.valueAvilable = true;
          }
          if (field.FieldType == 'option' && field.FieldValues.length > 0) {
            this.valueAvilable = true;
          }
          if (field.FieldType == 'bool' && (field.FieldValue == true || field.FieldValue == false)) {
            this.valueAvilable = true;
          }
        });
      });
    }
    return this.valueAvilable;
  }
  checkGeneralValueExist() {
    this.generalValueAvilable = false;
    this.generalItems.forEach((item) => {
      if (item.value || item.address) {
        this.generalValueAvilable = true;
      }
    });
    return this.generalValueAvilable;
  }

  renderMarkdownToHtml(content) {
    const markdown = md();
    if (content == null)
      content = "";
    // Check if markdown, very simple check here.
    if (content.includes('<span id="markdown" style="display:none">')) {
      const rendered = markdown.render(content
        .replace(/<\/p>/g, '\n')
        .replace(/<.*?>/g, '')
        .replace(/(\[*.+\]\(*.+\))/g, '\n$1\n')
      );
      return rendered;
    }
    else {
      return content;
    }
  }
}

import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Relationship } from '../../../../shared/models/relationship.model';
import { IPNetwork } from '../../../../shared/models/ip-network.model';
import { Folder } from '../../../../shared/models/folder.model';
import { Interaction } from '../../../../shared/models/interaction.model';
import { LocalCredential } from '../../../../shared/models/local-credential.model';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { GeneralItem } from '../../../../shared/models/general-item.model';
import { RelatedDevice } from '../../../../shared/models/related-device.model';
import { Helpers } from '../../../../core/helpers/customHelpers';
import md from 'markdown-it';
declare let moment: any;

@Component({
  selector: 'app-ip-network',
  templateUrl: './ip-network.component.html',
  styleUrls: ['./ip-network.component.scss']
})
export class IPNetworkTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: IPNetwork;
  @Input() relationships: Relationship[];
  @Input() folders: Folder[];
  @Input() interactions: Interaction[];
  @Input() credentials: LocalCredential[];
  @Input() customTemplates: PrintableCustomTemplate[];
  @Input() contactDevices: RelatedDevice[];
  @Input() dateFormatForMoment: string;
  @Input() displayFooter: boolean = true;
  @Input() LinebreakIPNetwork: boolean = true;
  @Input() relatedDevices: RelatedDevice[];
  footerImg: string = '';
  public generalItems: GeneralItem[] = [];
  valueAvilable: boolean = true;
  generalValueAvilable: boolean = true;
  @Input() DeviceListingInIPNetwork: boolean = true;
  constructor() { }

  ngOnInit() {
    this.generalItems.push({
      value: this.object.SiteName,
      title: 'Site',
      icon: 'fa fa-building'
    },
    {
      value: this.object.DHCPServerObject.DeviceCaption,
      title: 'DHCP Server',
      icon: 'fas fa-network-wired'
    },
    {
      value: this.object.SiteTwoName,
      title: 'Secondary Site',
      icon: 'fa fa-building'
    },
    {
      value: this.object.DNSServer1Object.DeviceCaption,
      title: 'DNS Server 1',
      icon: 'fas fa-network-wired'
    },
    {
      value: this.object.SubnetMask,
      title: 'Subnet Size',
      icon: 'fas fa-network-wired'
    },
    {
      value: this.object.DNSServer2Object.DeviceCaption,
      title: 'DNS Server 2',
      icon: 'fas fa-network-wired'
    },
    {
      value: this.object.Network,
      title: 'Network',
      icon: 'fas fa-network-wired'
    },
    {
      value: this.object.DefaultGatewayObject.DeviceCaption,
      title: 'Default Gateway',
      icon: 'fas fa-network-wired'
    },
    {
      value: this.object.VLANID,
      title: 'VLAN ID',
      icon: 'fas fa-network-wired'
    },
    {
      value: this.object.UsableIPs,
      title: 'Usable IPs',
      icon: 'fas fa-network-wired'
    },
    {
      value: this.object.TotalIPs,
      title: 'Total IPs',
      icon: 'fas fa-network-wired'
    });
  }
  getTitle(title) {
    return Helpers.getTitle(title);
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

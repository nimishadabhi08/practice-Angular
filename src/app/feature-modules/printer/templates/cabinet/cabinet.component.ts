import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Relationship } from '../../../../shared/models/relationship.model';
import { Cabinet } from '../../../../shared/models/cabinet.model';
import { Folder } from '../../../../shared/models/folder.model';
import { Interaction } from '../../../../shared/models/interaction.model';
import { LocalCredential } from '../../../../shared/models/local-credential.model';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { GeneralItem } from '../../../../shared/models/general-item.model';
import { Helpers } from '../../../../core/helpers/customHelpers';
import md from 'markdown-it';
declare let moment: any;

@Component({
  selector: 'app-cabinet',
  templateUrl: './cabinet.component.html',
  styleUrls: ['./cabinet.component.scss']
})
export class CabinetTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: Cabinet;
  @Input() relationships: Relationship[];
  @Input() folders: Folder[];
  @Input() interactions: Interaction[];
  @Input() credentials: LocalCredential[];
  @Input() customTemplates: PrintableCustomTemplate[];
  @Input() dateFormatForMoment: string;
  @Input() displayFooter: boolean = true;
  @Input() LinebreakCabinet: boolean = true;
  @Input() DeviceListingInCabinet: boolean = true;
  @Input() devices: any[];
  footerImg: string = '';
  public generalItems: GeneralItem[] = [];
  valueAvilable: boolean = true;
  generalValueAvilable: boolean = true;

  constructor() { }

  ngOnInit() {
    this.generalItems.push({
      value: '',
      title: 'Address',
      icon: 'fa fa-home',
      isAddress: true,
      address: {
        address1: this.object.address1,
        address2: this.object.address2,
        city: this.object.city,
        state: this.object.state,
        zip: this.object.zip
      }
    },
    {
      value: this.object.SiteName,
      title: 'Site',
      icon: 'fas fa-building'
    },
    {
      value: this.object.FacilityName,
      title: 'Facility',
      icon: 'fas fa-building'
    },
    {
      value: this.object.ContactName,
      title: 'Contact',
      icon: 'fas fa-pencil-alt'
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

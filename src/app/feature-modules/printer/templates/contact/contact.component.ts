import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ContactConfiguration } from '../../../../shared/models/contact-configuration.model';
import { ContactDevice } from '../../../../shared/models/contact-device.model';
import { Skill } from '../../../../shared/models/skill.interface';
import { ContactObject } from '../../../../shared/models/contact-object.model';
import { Folder } from '../../../../shared/models/folder.model';
import { Interaction } from '../../../../shared/models/interaction.model';
import { LocalCredential } from '../../../../shared/models/local-credential.model';
import { Relationship } from '../../../../shared/models/relationship.model';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { GeneralItem } from '../../../../shared/models/general-item.model';
import { Helpers } from '../../../../core/helpers/customHelpers';
import md from 'markdown-it';
declare let moment: any;

@Component({
  selector: 'app-contact-template',
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.scss']
})
export class ContactTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: ContactObject;
  @Input() relationships: Relationship[];
  @Input() folders: Folder[];
  @Input() interactions: Interaction[];
  @Input() credentials: LocalCredential[];
  @Input() customTemplates: PrintableCustomTemplate[];
  @Input() skills: Skill[];
  @Input() contactDevices: ContactDevice[];
  @Input() contactConfigurations: ContactConfiguration[];
  @Input() dateFormatForMoment: string;
  @Input() displayFooter: boolean = true;
  @Input() LinebreakContact	: boolean = true;
  footerImg: string = '';
  public generalItems: GeneralItem[] = [];
  valueAvilable: boolean = true;
  generalValueAvilable: boolean = true;
  constructor() { }

  ngOnInit() {
    this.generalItems.push({
      value: this.object.sitename,
      title: 'Site',
      icon: 'fa fa-building'
    },
    {
      value: this.object.telephone,
      title: 'Business phone',
      icon: 'fa fa-phone',
      isPhone: true,
      ext: this.object.Ext
    },
    {
      value: this.object.Fax,
      title: 'Business fax',
      icon: 'fa fa-print',
      isPhone: true
    },
    {
      value: this.object.Email,
      title: 'Email',
      icon: 'fa fa-email'
    },
    {      
      value: this.object.TechTel,
      title: 'Direct number',
      icon: 'fa fa-phone',
      isPhone: true,
      ext: !this.object.telephone && this.object.Ext ? this.object.Ext : null
    },
    {
      value: this.object.SMS,
      title: 'SMS email address',
      icon: 'fa fa-mobile'
    },
    {
      value: this.object.HomePhone,
      title: 'Home phone',
      icon: 'fa fa-phone',
      isPhone: true
    },
    {
      value: this.object.Cell,
      title: 'Mobile',
      icon: 'fa fa-mobile',
      isPhone: true
    },
    {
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
    },
    {
      value: this.object.Picture,
      title: 'Website',
      icon: 'fa fa-globe',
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

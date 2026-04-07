import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Relationship } from '../../../../shared/models/relationship.model';
import { Agreement } from '../../../../shared/models/agreement.model';
import { Folder } from '../../../../shared/models/folder.model';
import { Interaction } from '../../../../shared/models/interaction.model';
import { LocalCredential } from '../../../../shared/models/local-credential.model';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { GeneralItem } from '../../../../shared/models/general-item.model';
import { Helpers } from '../../../../core/helpers/customHelpers';
declare let moment: any;
import md from 'markdown-it';

@Component({
  selector: 'app-agreement',
  templateUrl: './agreement.component.html',
  styleUrls: ['./agreement.component.scss']
})
export class AgreementTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: Agreement;
  @Input() relationships: Relationship[];
  @Input() folders: Folder[];
  @Input() interactions: Interaction[];
  @Input() credentials: LocalCredential[];
  @Input() customTemplates: PrintableCustomTemplate[];
  @Input() dateFormatForMoment: string;
  @Input() displayFooter: boolean = true;
  @Input() LinebreakAgreement: boolean = true;
  footerImg: string = '';
  public generalItems: GeneralItem[] = [];
  valueAvilable: boolean = true;
  generalValueAvilable: boolean = true;

  constructor() { }

  ngOnInit() {
    this.generalItems.push({
      value: this.object.Name,
      title: 'Name',
      icon: 'fas fa-user'
    },
    {
      value: this.object.Vendor,
      title: 'Vendor',
      icon: 'fas fa-user'
    },
    {
      value: this.object.ContactName,
      title: 'Contact',
      icon: 'fas fa-pencil-alt'
    },
    {      
      value: this.object.Number,
      title: 'Count',
      icon: 'fas fa-pencil-alt'
    },
    {
      value: this.object.Cost,
      title: 'Cost',
      icon: 'fas fa-money-bill-alt'
    },
    {
      value: this.object.serialNumber,
      title: 'Serial',
      icon: 'fas fa-file-alt'
    },
    {
      value: this.object.IssueDate,
      title: 'Date Issued',
      icon: 'fa fa-calendar',
      isDate: true
    },
    {
      value: this.object.ExpireDate,
      title: 'Expire',
      icon: 'fa fa-calendar',
      isDate: true,
      isExpire: true
    },
    {
      value: this.object.InstallDate,
      title: 'Install Date',
      icon: 'fa fa-calendar',
      isDate: true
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

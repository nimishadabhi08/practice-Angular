import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Relationship } from '../../../../shared/models/relationship.model';
import { Document } from '../../../../shared/models/document.model';
import { Folder } from '../../../../shared/models/folder.model';
import { Interaction } from '../../../../shared/models/interaction.model';
import { LocalCredential } from '../../../../shared/models/local-credential.model';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { GeneralItem } from '../../../../shared/models/general-item.model';
import { Helpers } from '../../../../core/helpers/customHelpers';
import md from 'markdown-it';
declare let moment: any;

@Component({
  selector: 'app-document-template',
  templateUrl: './document.component.html',
  styleUrls: ['../../../../portal/portal.style.scss']
})
export class DocumentTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: Document;
  @Input() relationships: Relationship[];
  @Input() folders: Folder[];
  @Input() interactions: Interaction[];
  @Input() credentials: LocalCredential[];
  @Input() customTemplates: PrintableCustomTemplate[];
  @Input() dateFormatForMoment: string;
  @Input() displayFooter: boolean = true;
  @Input() LinebreakDocument: boolean = true;
  footerImg: string = '';
  public generalItems: GeneralItem[] = [];
  valueAvilable: boolean = true;
  generalValueAvilable: boolean = true;
  constructor() { }

  ngOnInit() {
    this.generalItems.push({
      value: this.object.ExpireDate,
      title: 'Expire',
      icon: 'fa fa-calendar',
      isDate: true,
      isExpire: true
    },
    {
      value: this.object.FileName,
      title: 'File',
      icon: 'fa fa-download'
      },
      {
        value: this.object.Link,
        title: 'URL',
        icon: 'fa fa-globe'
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

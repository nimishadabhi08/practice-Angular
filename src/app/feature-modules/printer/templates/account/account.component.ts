import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Relationship } from '../../../../shared/models/relationship.model';
import { Account } from '../../../../shared/models/account.model';
import { Folder } from '../../../../shared/models/folder.model';
import { Interaction } from '../../../../shared/models/interaction.model';
import { LocalCredential } from '../../../../shared/models/local-credential.model';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { GeneralItem } from '../../../../shared/models/general-item.model';
import { Helpers } from '../../../../core/helpers/customHelpers';
declare let moment: any;
import md from 'markdown-it';
@Component({
  selector: 'app-account',
  templateUrl: './account.component.html',
  styleUrls: ['./account.component.scss']
})
export class AccountTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: Account;
  @Input() relationships: Relationship[];
  @Input() folders: Folder[];
  @Input() interactions: Interaction[];
  @Input() credentials: LocalCredential[];
  @Input() customTemplates: PrintableCustomTemplate[];
  @Input() dateFormatForMoment: string;
  @Input() displayFooter: boolean = true;
  @Input() LinebreakAccount: boolean = true;
  footerImg: string = '';
  public generalItems: GeneralItem[] = [];
  valueAvilable: boolean = true;
  constructor() { }

  ngOnInit() {
    this.generalItems.push({
      value: this.object.SiteName,
      title: 'Site',
      icon: 'fa fa-building'
    },
      {
        value: this.object.account,
        title: 'Account number',
        icon: 'fa fa-unlock-alt'
      },
      {
        value: this.object.Representative,
        title: 'Representative',
        icon: 'fa fa-user'
      },
      {
        value: this.object.EmailAddress,
        title: 'Email',
        icon: 'fa fa-email'
      },
      {
        value: this.object.ExpireDate,
        title: 'Expire',
        icon: 'fa fa-calendar',
        isDate: true,
        isExpire: true
      },
      {
        value: this.object.WebSite,
        title: 'URL',
        icon: 'fa fa-globe'
      },
      {
        value: '',
        title: 'Address',
        icon: 'fa fa-calendar',
        isAddress: true,
        address: {
          address1: this.object.Address1,
          address2: this.object.Address2,
          city: this.object.City,
          state: this.object.State,
          zip: this.object.Zip
        }
      },
      {
        value: this.object.Telephone,
        title: 'Address phone',
        icon: 'fa fa-phone',
        isPhone: true,
      },
      {
        value: this.object.TechTel,
        title: 'Tech support',
        icon: 'fa fa-phone',
        isPhone: true
      },
      {
        value: this.object.SalesTel,
        title: 'Sales phone',
        icon: 'fa fa-phone',
        isPhone: true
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

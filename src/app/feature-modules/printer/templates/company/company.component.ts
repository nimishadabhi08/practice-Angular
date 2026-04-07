import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { Relationship } from '../../../../shared/models/relationship.model';
import { Company } from '../../../../shared/models/company.model';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { GeneralItem } from '../../../../shared/models/general-item.model';
import { RelatedForm } from '../../../../shared/models/related-form.model';
import { Helpers } from '../../../../core/helpers/customHelpers';
import md from 'markdown-it';
declare let moment: any;
@Component({
  selector: 'app-company',
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.scss']
})
export class CompanyTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: Company;
  @Input() relationships: Relationship[];
  @Input() relatedForms: RelatedForm[];
  @Input() customTemplates: PrintableCustomTemplate[];
  @Input() dateFormatForMoment: string;
  @Input() displayFooter: boolean = true;
  @Input() LinebreakCompany: boolean = true;
  footerImg: string = '';
  public generalItems: GeneralItem[] = [];
  valueAvilable: boolean = true;
  generalValueAvilable: boolean = true;
  constructor() { }

  ngOnInit() {
    this.generalItems.push({
      value: this.object.ParentClientName,
      title: 'Parent company',
      icon: 'fa fa-building'
    },
    {
      value: this.object.SiteName,
      title: 'Main site',
      icon: 'fa fa-building'
    },
    {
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
      value: this.object.telephone,
      title: 'Business phone',
      icon: 'fa fa-phone',
      isPhone: true,
    },
    {
      value: this.object.addFax,
      title: 'Business fax',
      icon: 'fa fa-print',
      isPhone: true,
    },
    {
      value: this.object.website,
      title: 'Website',
      icon: 'fa fa-globe'
    },
    {      
      value: this.object.Status,
      title: 'Status',
      icon: 'fa fa-circle'
    });

    this.object.Expirations.forEach(e => {
      if (e.Count !== 0) {
        this.generalItems.push({              
          value: `${e.Count} ${e.Caption}`,
          title: 'Expirations',
          icon: 'fa fa-building'        
        });
      }
    });

    if (this.object.Status) {
      this.generalItems.push({
        value: this.object.startdate,
        title: 'Start date',
        icon: 'fa fa-calendar',
        isDate: true
      });
    }

    if (this.object.Engineer && this.object.Engineer.FullName) {
      this.generalItems.push({
        value: this.object.Engineer.FullName,
        title: 'Engineer',
        icon: 'fa fa-user'
      });
    }

    if (this.object.SecurityGroup && this.object.SecurityGroup.GroupName) {
      this.generalItems.push({
        value: this.object.SecurityGroup.GroupName,
        title: 'Team',
        icon: 'fas fa-building'
      });
    }

    if (this.object.Manager && this.object.Manager.FullName) {
      this.generalItems.push({
        value: this.object.Manager.FullName,
        title: 'Manager',
        icon: 'fa fa-user'
      });
    }

    if (this.object.Contact && this.object.Contact.FullName) {
      this.generalItems.push({
        value: `${this.object.Contact.FullName} - ${this.object.Contact.Email}`,
        title: 'Contact',
        icon: 'fa fa-user'
      });
    }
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

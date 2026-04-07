import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Section } from '../../portal/admin-settings/site-settings/templates/models/response/sections.model';
import { TemplatesService } from '../../portal/admin-settings/site-settings/templates/service/templates.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'edit-section',
  templateUrl: './edit-section.component.html'
})
export class EditSectionComponent implements OnInit {
  @ViewChild('editSectionModal', { static: true }) public editSectionModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  section: Section;
  templateId: number;
  sectionId: number;
  sectionName: string;
  sectionDescription: string;
  selectedOrder: number;

  constructor(
    private service: TemplatesService,
    private router: Router,
    private toastr: ToastrService,
    private translate: TranslateService
  ) { }

  ngOnInit() {
  }

  public show(templateId: number, section: Section) {
    this.templateId = templateId;
    this.section = section;
    this.sectionId = Number(section.SectionID);
    this.sectionName = section.SectionName;
    this.sectionDescription = section.Description;
    this.selectedOrder = Number(section.OrderNumber);
    this.editSectionModal.show();
  }

  public close() {
    this.editSectionModal.hide();
  }

  public async updateSection() {
    try {

      const data = {
        Data: {
          TemplateID: this.templateId,
          SectionID: this.sectionId,
          SectionName: this.sectionName,
          Description: this.sectionDescription,
          OrderNumber: this.selectedOrder
        }
      };

      const response = await this.service.editSection(data).toPromise();

      if (response.Success === true) {        
        this.section.SectionName = this.sectionName;
        this.section.Description = this.sectionDescription;
        
        this.toastr.success(response.Message);
        this.modalSave.emit(this.section);
      } else {
        this.toastr.error(response.Message);
      }


    } catch (error) {
      this.toastr.error(this.translate.instant('langEditingSectionError'));
    }
  }

}

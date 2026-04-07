import { Component, OnInit, ViewChild, Output, EventEmitter } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Section } from '../models/sections.model';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';

@Component({
  selector: 'edit-form-section',
  templateUrl: './edit-section.component.html'
})
export class EditSectionComponent implements OnInit {
  private section: Section;
  
  @ViewChild('editSectionModal', { static: true }) public editSectionModal: ModalDirective;
  @Output() save: EventEmitter<any> = new EventEmitter<any>();

  public editSectionGroup: UntypedFormGroup;


  get sectionName(): AbstractControl { return this.editSectionGroup.get('sectionName'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) { }

  ngOnInit() {
    this.editSectionGroup = this._fb.group({
      sectionName: ['', [Validators.required]],
      sectionDescription: ['']
    });
  }

  public show(section: Section) {
    this.editSectionGroup.patchValue({
      sectionName: section.SectionName,
      sectionDescription: section.Description
    });

    this.section = section;
    this.editSectionModal.show();
  }

  public close() {
    this.editSectionModal.hide();
  }

  public updateSection() {
    const data = {
      itemId: this.section.FormID,
      sectionId: this.section.SectionID,
      sectionName: this.editSectionGroup.value.sectionName,
      sectionDescription: this.editSectionGroup.value.sectionDescription
    };

    this.save.emit(data);
  }

}

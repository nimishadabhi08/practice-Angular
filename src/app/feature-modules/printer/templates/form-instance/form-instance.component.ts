import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { PrintableCustomTemplate } from '../../../../shared/models/printable-custom-template.model';
import { Folder } from '../../../../shared/models/folder.model';
import { FormInstance } from '../../../../shared/models/form-instance.model';
import { Interaction } from '../../../../shared/models/interaction.model';
import { Relationship } from '../../../../shared/models/relationship.model';
import { Helpers } from '../../../../core/helpers/customHelpers';
declare let moment: any;

@Component({
  selector: 'app-form-instance',
  templateUrl: './form-instance.component.html',
  styleUrls: ['./form-instance.component.scss']
})
export class FormInstanceTemplateComponent implements OnInit {
  public moment = moment;
  @ViewChild('content', { static: true }) content: ElementRef;
  @Input() object: FormInstance;
  @Input() relationships: Relationship[];
  @Input() folders: Folder[];
  @Input() interactions: Interaction[];
  @Input() dateFormatForMoment: string;
  @Input() displayFooter: boolean = true;
  @Input() LinebreakFormInstance: boolean = true;
  footerImg: string = '';

  constructor() { }

  ngOnInit() {
  }
  getTitle(title) {
    return Helpers.getTitle(title);
  }
}

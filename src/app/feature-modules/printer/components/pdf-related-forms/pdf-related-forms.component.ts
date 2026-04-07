import { Component, Input, OnInit } from '@angular/core';
import { RelatedForm } from '../../../../shared/models/related-form.model';

declare let moment: any;

@Component({
  selector: 'pdf-related-forms',
  templateUrl: './pdf-related-forms.component.html',
  styleUrls: ['./pdf-related-forms.component.scss']
})
export class PdfRelatedFormsComponent implements OnInit {
  @Input() relatedForms: RelatedForm[];
  @Input() dateFormatForMoment: string;
  public headers: string[];
  public moment = moment;
  constructor() { }

  ngOnInit() {
    if (this.relatedForms && this.relatedForms.length > 0) {
      this.headers = Object.values(this.relatedForms[0]);
      this.relatedForms.shift();
    }
  }

}

import { Component, OnInit, ViewEncapsulation, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { Relationship } from '../models/relationship.model';
import { Utilities } from '../../services/utilities';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { CurrentCompanyService } from '../../services/current-company.service';
import { Router } from '@angular/router';
import { ObjectType } from '../models/enums/object-type.enum';
import { Table } from 'primeng/table';

declare let moment: any;

@Component({
  selector: 'related-forms-table',
  templateUrl: './related-forms.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class RelatedFormsTableComponent implements OnInit {

  @ViewChild('dataTable', { static: true }) dataTable: Table;

  @Input() title: string;
  @Input() relatedForms: any[];
  loading: boolean = false;
  @Input() dateFormatForMoment = "";
  moment = moment;

  constructor(private utilities: Utilities,
    public router: Router,
    private currentCompanyService: CurrentCompanyService) { }

  ngOnInit() {
    if (this.relatedForms.length > 0) {
      this.relatedForms.shift();;
    }
  }

  goToForms(form) {
    return [`/app/forms/${GlobalConstants.clientId}/${form.FormInstanceID}`];
  }

  firstSortBy = (function () {
    function e(arg) {
      arg.thenSortBy = sort;
      return arg
    }

    function sort(y, x) {
      x = this;
      return e(function (a, b) {
        return x(a, b) || y(a, b)
      })
    }
    return e
  })();

  public changeSort(event): any {
    if (this.dataTable && this.dataTable.sortField && this.relatedForms) {
      if (this.dataTable.sortOrder === 1) {
        this.relatedForms = Object.assign([], this.relatedForms.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return -1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return 1;
          } else
            return 0;
        }));
      } else if (this.dataTable.sortOrder === -1) {
        this.relatedForms = Object.assign([], this.relatedForms.sort((previous: any, current: any) => {
          if (previous[this.dataTable.sortField] < current[this.dataTable.sortField]) {
            return 1;
          } else if (previous[this.dataTable.sortField] > current[this.dataTable.sortField]) {
            return -1;
          } else
            return 0;
        }));
      }
    }
  }
}

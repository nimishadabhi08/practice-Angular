import { Component, OnInit, ViewEncapsulation, Input, Output, EventEmitter } from '@angular/core';
import { Relationship } from '../models/relationship.model';
import { Utilities } from '../../services/utilities';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { CurrentCompanyService } from '../../services/current-company.service';
import { Router } from '@angular/router';
import { ObjectType } from '../models/enums/object-type.enum';
import { LoaderService } from '../../components/loader/loader.service';
import { SharedService } from '../shared.service';

@Component({
  selector: 'template-relationship-table',
  templateUrl: './template-relationship-table.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class TemplateRelationshipTableComponent implements OnInit {

  relations: [];
  loading: boolean = false;
  @Input() itemType :any = "";
  @Input() itemId: any = ""
  constructor(
    private utilities: Utilities,
    public router: Router,
    private service: SharedService,
    private loader: LoaderService,
  ) { }

  ngOnInit() {
    this.getTemplateRelationShips();
  }

  getTemplateRelationShips() {
    this.loader.show();
    this.service.getTemplateRelationships(this.itemType,this.itemId).subscribe(response => {
      if (response) {
        this.relations = response.Relationships;
        this.loader.hide();
      }
      this.loading = false;
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getObjectLink(item) {

    if (!item.ObjectClientID) {
      return [this.utilities.getURL(item.ObjectType), 0, item.ObjectID];
    }

    return [this.utilities.getURL(item.ObjectType), item.ObjectClientID, item.ObjectID];
  }
}

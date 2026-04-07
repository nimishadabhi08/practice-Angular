import { Component, HostBinding, OnInit, Inject, ViewChild, EventEmitter, Output, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from '../../../forms/elements/elements.data';
import { Subscription } from 'rxjs';
import { ListsService } from '../lists.service';
// import { THIS_EXPR } from '@angular/compiler/src/output/output_ast';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { SharedService } from '../../../shared/shared.service';
import { selectAllObjects } from '../../../core/data/ng-select.data';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { LoaderService } from '../../../components/loader/loader.service';

@Component({
  selector: 'details-list',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './details-list.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsListModal implements OnInit {
  @HostBinding('class') classes = 'contact-edit';
  @ViewChild('detailsContactModal') public detailsContactModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  private paramsSub: Subscription;
  category: any;
  loading: boolean = false;
  popUp: number;
  logID = 0;
  ClientID: any = 0;
  interactions: any[] = [];
  interactionCount: number = 0;
  logs: any;
  relationshipInfo: any[] = [];
  accountRelations: any[] = [];
  companyRelations: any[] = [];

  agreementRelations: any[] = [];
  configObjectRelations: any[] = [];
  contactRelation: any[] = [];
  facilityRelation: any[] = [];
  ipNetworkRelation: any[] = [];
  kbRelation: any[] = [];
  deviceRelation: any[] = [];

  select2Options: any = {
    theme: 'bootstrap',
    width: '100%',
    // matcher: true,
    // allowClear: true,
    // multiple: true,
    // closeOnSelect: false,
    openOnEnter: true,
    // tslint:disable-next-line: no-shadowed-variable
    createSearchChoice: function (term, data) { 
      if ($(data).filter(function () { 
        return this.text.localeCompare(term) === 0; }).length === 0) { 
          return { id: term, text: term }; 
        } 
      },
    // data: [{ id: 0, text: 'story' }, { id: 1, text: 'bug' }, { id: 2, text: 'task' }]
  };
  constructor(private route: ActivatedRoute, public router: Router,
    private storageManager: LocalStoreManager,
    protected listsService: ListsService,
    private sharedService: SharedService,
    private loader: LoaderService,
  ) {

    this.paramsSub = route.params.subscribe(params => {

      this.logID = params['id'] ? params['id'] : 0;
      const clientId = GlobalConstants.clientId;
      if (clientId) {
        this.ClientID = +clientId;
      }
      this.loader.show();
    });
  }

  select2Changed = (event) => { };

  private getAccount() {
  }
  
  getSelect2DefaultList(): SelectOptionData[] {
    return data.select2DefaultData;
  }
  ngOnInit(): void {
    this.getAccount();
  }

  show(category: any, popUp): void {
    this.category = category;
    this.popUp = popUp;
    // this.isAccount = '2';
    this.detailsContactModal.show();
  }

  add() {
  }

  edit() {
  }

  close() {
    this.detailsContactModal.hide();
  }

  getInteractions() {
    this.loader.show();
    this.sharedService.getInteractions(
      this.logID, 'List', this.ClientID).subscribe(response => {
        if (response) {
          this.interactionCount = response.InteractionsCount;
          this.interactions = response.Interactions;
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }
  getLogs() {
    this.loader.show();
    this.listsService.getLogs(this.logID, this.ClientID).subscribe(response => {
      if (response) {

        this.logs = response;
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();

    });
  }
  getRelationShips() {
    this.loader.show();
    this.sharedService.getRelationShips(this.logID, this.ClientID, 'List').subscribe(response => {
      if (response) {
        this.relationshipInfo = response;
        if (this.relationshipInfo) {
          this.accountRelations = this.relationshipInfo.filter(x => x.link == 'Account');
          this.companyRelations = this.relationshipInfo.filter(x => x.link == 'Company');
          this.agreementRelations = this.relationshipInfo.filter(x => x.link == 'Agreement');
          this.configObjectRelations = this.relationshipInfo.filter(x => x.link == 'ConfigObject');
          this.contactRelation = this.relationshipInfo.filter(x => x.link == 'Contact');
          this.facilityRelation = this.relationshipInfo.filter(x => x.link == 'Facility');
          this.ipNetworkRelation = this.relationshipInfo.filter(x => x.link == 'IPNetwork');
          this.kbRelation = this.relationshipInfo.filter(x => x.link == 'KB');
          this.deviceRelation = this.relationshipInfo.filter(x => x.link == 'KBDevice');
        }
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }
}

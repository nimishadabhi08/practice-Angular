import { Component, HostBinding, OnInit, Inject, ViewChild, EventEmitter, Output, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ListsService } from '../lists.service';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import * as data from '../../../forms/elements/elements.data';
import { EditListRelationshipModalComponent } from './edit-lists-reationships/edit-list-relationship.component';
import { SelectOptionData } from '../../../components/ng-select/ng-select.models';
import { SharedService } from '../../../shared/shared.service';
import { LoaderService } from '../../../components/loader/loader.service';
@Component({
  selector: 'add-edit-list',
  styleUrls: ['../../portal.style.scss'],
  templateUrl: './add-edit-list.template.html',
  encapsulation: ViewEncapsulation.None
})
export class AddEditListModal implements OnInit {
  @HostBinding('class') classes = 'account-edit';
  @ViewChild('addEditListModal', { static: true }) public addEditListModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('editRelationshipModal', { static: true }) editRelationshipModal: EditListRelationshipModalComponent;

  forms: any;
  loading: boolean = false;
  isOptionHtml: boolean = false;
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
  isTab: boolean = false;
  interactions: any[] = [];
  isAddInteraction: boolean = false;
  relationshipInfo: any[] = [];
  isAddRelationShip: boolean = false;
  relationshipAdd: any;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private storageManager: LocalStoreManager,
    protected listsService: ListsService,
    private sharedService: SharedService,
    private loader: LoaderService,
  ) {
      this.relationshipAdd = {
        relationshiptype: '',
        relationshipNote: ''
      };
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

  show(forms: any, isOptionHtml: boolean): void {
    this.forms = forms;
    this.isOptionHtml = isOptionHtml;
    this.addEditListModal.show();
    this.getRelationShips();
    if (localStorage.getItem('listTab') != '' || localStorage.getItem('listTab') != null)
      this.isTab = localStorage.getItem('listTab') == 'true' ? true : false;
  }

  add() {
  }

  edit() {
  }

  close() {
    this.addEditListModal.hide();
  }

  saveTab() {
    this.isTab = !this.isTab;
    localStorage.setItem('listTab', this.isTab.toString());
  }
  getInteractionsForList() {
    this.loader.show();
    this.sharedService.getInteractions(
      this.forms.ListID, 'List', this.forms.clientid).subscribe(response => {
        if (response) {
          this.interactions = response.Interactions;
          this.loader.hide();
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }
  getRelationShips() {
    this.loader.show();
    this.sharedService.getRelationShips(
      this.forms.ListID, this.forms.clientid, 'List'
    ).subscribe(response => {
      if (response) {
        this.relationshipInfo = response;
        this.loader.hide();
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }
  deleteRelation(index) {

    this.relationshipInfo.splice(index, 1);
  }
  editRelation(relation, index) {

    this.editRelationshipModal.show(relation);
  }

  addRelation(relationshipAdd) {

    const link = {
      description: relationshipAdd.relationshipNote,
      link: 'Account',
      linkid: '',
      name: relationshipAdd.relationshiptype
    };
    this.relationshipInfo.push(link);
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
  }
}

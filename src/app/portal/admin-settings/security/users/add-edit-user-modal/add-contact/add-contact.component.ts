import { Component, OnInit, ViewChild, ElementRef, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LocalStoreManager } from '../../../../../../services/local-store-manager.service';
import { KEYS } from '../../../../../../services/keys';
import { Subscription, timer } from 'rxjs';
import { SharedService } from '../../../../../../shared/shared.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { NgForm } from '@angular/forms';
import { LoaderService } from '../../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../../../../core/helpers/customHelpers';

@Component({
  selector: 'add-contact',
  templateUrl: './add-contact.component.html',
  styleUrls: ['../../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddContactComponent implements OnInit {
  @ViewChild('addEditContactModal', { static: true }) public addEditContactModal: ModalDirective;
  @ViewChild('contactFirstName', { static: true }) contactFirstName: ElementRef;
  @ViewChild('f',  { static: true }) form: NgForm;
  @Output() updateContact: EventEmitter<any> = new EventEmitter<any>();
  isEdit: boolean;
    current_user: any;
  actionsByElement = new Map<HTMLElement, Subscription>();
  isSearchCompany: boolean;
  selectedRelation: any;
  searchResult: any[] = [];
  isRelationshipSearch: boolean;
  isSearch: boolean;
  searchValue: any;
  siteList: any[] = [];
  contactTypes: any[] = [];
  contactTypeId: number = 0;
  siteID: number = 0;


  // Fields
  firstName: string = '';
  middleName: string = '';
  lastName: string = '';
  email: string = '';
  relationshipAdd: any;


  // Errors
  nameError: boolean;
  companyError: boolean;

  constructor(
    private storageManager: LocalStoreManager,
    private sharedService: SharedService,
    private router: Router,
    private toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService
  ) { 
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };

    this.getTypes();
  }

  ngOnInit() {
  }

  show(isEdit: boolean, contactId?: number) {
    if (!isEdit) {
      this.reset();
    }
    this.isEdit = isEdit;
    this.addEditContactModal.show();
  }

  private reset(): void {
    this.firstName = '';
    this.middleName = '';
    this.lastName = '';
    this.email = '';
    this.selectedRelation = null;
    this.searchResult = [];
    this.relationshipAdd = {
      relationshiptype: '',
      relationshipNote: ''
    };
    this.siteID = 0;
    this.siteList = [];

    this.form.reset();
  }

  onSubmit() {
    if (this.selectedRelation && this.firstName) {
      this.nameError = false;
      this.companyError = false;
      this.loader.show();
      const body: any = new URLSearchParams();
      const ampm = new Date().getHours() >= 12 ? 'PM' : 'AM';

      if (this.middleName == null || this.middleName == "null")
        this.middleName = '';

      if (this.lastName == null || this.lastName == "null")
        this.lastName = '';

      if (this.email == null || this.email == "null")
        this.email = '';

      body.set('FirstName', this.firstName);
      body.set('MiddleInitial', this.middleName);
      body.set('LastName', this.lastName);
      body.set('Email', this.email);
      body.set('ClientID', this.selectedRelation.clientId);
      body.set('siteID', this.siteID ? `${this.siteID}` : '');
      body.set('ContactTypeID', this.contactTypeId ? this.contactTypeId : this.contactTypes[0].value);
      body.set('InputDate', this.dateConversion(new Date()));
      body.set('InputTime', new Date().getHours() + ':' + new Date().getMinutes() + ':' + new Date().getSeconds());
      body.set('Deleted', 'False');
      body.set('METHOD', 'Add');
      body.set('Type', 'Contact');
      body.set('UserID', Helpers.getUserID(this.current_user));
      body.set('Table', 'invContacts');
      body.set('ID', '');
      body.set('TypeID', 'ContactID');
      body.set('SubmitBy', Helpers.getUserID(this.current_user));
      body.set('SubmitDate', this.dateConversion(new Date()));
      body.set('SubmitTime', new Date().getHours() + ':' + new Date().getMinutes() + ':' + new Date().getSeconds() + ' ' + ampm);

      this.sharedService.addForm(this.selectedRelation.clientId, body)
        .subscribe(response => {
          if (response) {
            if (response['Login'] == 'Failed') {
              this.router.navigate(['/login']);
            } else {
              const newContact = {
                name: `${this.firstName} ${this.middleName} ${this.lastName} (${this.email})`,
                id: response['id']
              };
              this.updateContact.emit(newContact);
              this.close();
            }
          }
          this.loader.hide();
        }, error => {
          console.log('error: ', error);
          this.toastr.error(this.translate.instant('langAddingUserError'));
          this.loader.hide();
        });
    } else {
      if (!this.firstName) {
        this.nameError = true;
      }
      if (!this.selectedRelation)
        this.companyError = true;
    }
  }

  close() {
    this.addEditContactModal.hide();
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  search(val) {
    this.isSearchCompany = true;
    this.selectedRelation = undefined;
    this.sharedService.companySearch(val).subscribe(response => {
      if (response) {
        this.isSearchCompany = false;
        this.searchResult = response;        
      }
    }, error => {
      console.log('error', error);
    });
  }

  selectcompany(result, val) {
    this.selectedRelation = result;
    this.relationshipAdd.relationshiptype = result.name;
    this.relationshipAdd.icon = result.icon;
    this.getSiteList();
    this.companyError = false;
    this.searchResult = [];
    this.isSearch = false;
    this.searchValue = '';
  }

  getSiteList() {
    this.siteList = [];
    this.loader.show();
    this.sharedService.getLists('SiteList', this.selectedRelation.clientId)
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.siteList.push({ label: x.Name, value: +x.SiteID });
          });
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  getTypes() {
    this.contactTypes = [];
    this.sharedService.getTypes('Contact')
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.contactTypes.push({ label: x.ContactType, value: +x.ContactTypeID });
          });
        }

        this.contactTypeId = this.contactTypes[0].value;

        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  dateConversion(dateValue) {
    const date = new Date(dateValue);
    return (date.getMonth() + 1) + '/' + date.getDate() + '/' + date.getFullYear();
  }

}

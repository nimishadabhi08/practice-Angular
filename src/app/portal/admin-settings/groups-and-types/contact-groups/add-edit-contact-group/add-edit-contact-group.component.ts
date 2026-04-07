import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter, HostListener, ViewChildren, QueryList } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ContactGroupsService } from '../service/contact-groups.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ViewMode } from '../models/view-mode.enum';
import { ContactGroup, Contact, DropdownContact } from '../models/response/contact-groups.model';
import { SharedService } from '../../../../../shared/shared.service';
import { Subscription, timer } from 'rxjs';
import { SearchResultComponent } from '../../../../../layout/sidebar/search-result/search-result.component';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-edit-contact-group',
  templateUrl: './add-edit-contact-group.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditContactGroupComponent implements OnInit {
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
    isEdit: boolean;
  isAdd: boolean;
  isView: boolean;
  contactGroup: ContactGroup;
  addEditContactGroupModel: any;
  groupMembers: Contact[];
  groupName: string;

  relationshipAdd: any;
  actionsByElement = new Map<HTMLElement, Subscription>();

  @ViewChildren('searchResult') searchResultComponents: QueryList<any>;

  @HostListener('document:mousedown', ['$event']) onDocumentClick(event: MouseEvent): void {
    if (!(<HTMLElement>event.target).classList.contains('sidebar-search-input')
      && !(<HTMLElement>event.target).classList.contains('search-list')
      && !(<HTMLElement>event.target).classList.contains('search-result-item')) {
      this.searchResultComponents.forEach(c => {
        c.searchResult = null;
      });
    }
  }

  constructor(
    private service: ContactGroupsService,
    private router: Router,
    private sharedService: SharedService,
    private toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService,
  ) {

    this.relationshipAdd = {
      ContactID: 0,
      FullName: "",
      Selected: true
    }

  }

  ngOnInit() {
  }

  public show(viewMode: ViewMode, contactGroup?: ContactGroup): void {
    this.reset();

    if (viewMode === ViewMode.View) {
      this.isView = true;
    } else if (viewMode === ViewMode.Edit) {
      this.isEdit = true;
    } else if (viewMode === ViewMode.Add) {
      this.isAdd = true;
    }

    if (contactGroup) {
      this.contactGroup = contactGroup;
      this.groupName = contactGroup.GroupName;
      this.getGroupSelectedMembers(contactGroup.ContactGroupID);
    }

    this.modal.show();
  }



  private async getGroupSelectedMembers(groupID?: string) {
    try {
      this.loader.show();

      const response = await this.service.getGroupSelectedMembers(groupID).toPromise();

      this.handleGroupMemberSelectedResponse(response);

    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileGettingCompanyGroup'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  handleGroupMemberSelectedResponse(response) {
    this.addEditContactGroupModel = response;

    if (this.isEdit) {
     // this.addEditContactGroupModel.ContactGroupMembers.shift();
      this.addEditContactGroupModel.ContactGroupMembers.forEach((item: Contact) => {
        this.groupMembers.push(item);
      });

    } else if (this.isAdd) {
      this.addEditContactGroupModel.Dropdowns[0].Contacts.shift();
      this.addEditContactGroupModel.Dropdowns[0].Contacts.forEach((item: DropdownContact) => {
        this.groupMembers.push({
          ContactID: item.ContactID,
          FullName: item.Contact,
          Selected: item.Selected
        });
      });
    } else if (this.isView) {
      this.groupMembers = this.addEditContactGroupModel.ContactGroupMembers.filter(i => i.Selected === true);
    }
  }

  handleGroupMemberResponse(response) {
    this.addEditContactGroupModel = response;

    //this.addEditContactGroupModel.Dropdowns[0].Contacts =
    //  JSON.parse(this.addEditContactGroupModel.Dropdowns[0].Contacts);
    this.groupMembers = [];
    if (this.isEdit) {
      //this.addEditContactGroupModel.Dropdowns[0].Contacts.shift();
      this.addEditContactGroupModel.Dropdowns[0].Contacts.forEach((item: DropdownContact) => {

        const contactGroupMembers = this.addEditContactGroupModel.ContactGroupMembers.filter(element => {
          return element.ContactID == item.ContactID;
        });

        if (contactGroupMembers.length > 0) {
          this.groupMembers.push({
            ContactID: item.ContactID,
            FullName: item.Contact,
            Selected: true
          });
        } 
        else {
          this.groupMembers.push({
            ContactID: item.ContactID,
            FullName: item.Contact,
            Selected: false
          });
        }
      });

    } else if (this.isAdd) {
      this.addEditContactGroupModel.Dropdowns[0].Contacts.shift();
      this.addEditContactGroupModel.Dropdowns[0].Contacts.forEach((item: DropdownContact) => {
        this.groupMembers.push({
          ContactID: item.ContactID,
          FullName: item.Contact,
          Selected: item.Selected
        });
      });
    } else if (this.isView) {
      this.groupMembers = this.addEditContactGroupModel.ContactGroupMembers.filter(i => i.Selected === true);
    }
  }

  private async getGroupMembers(groupID?: string) {
    try {
      this.loader.show();

      const response = await this.service.getGroupMembers(groupID).toPromise();

      this.handleGroupMemberResponse(response);

    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileGettingCompanyGroup'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private reset(): void {
    this.isEdit = false;
    this.isAdd = false;
    this.isView = false;
    this.contactGroup = null;
    this.addEditContactGroupModel = null;
    this.groupName = '';
    this.groupMembers = [];

    this.relationshipAdd = {
      ClientID: 0,
      ClientName: '',
      Selected: false
    };
  }

  public close(): void {
    this.modal.hide();
  }

  public async onSubmit(closeModal: boolean) {
    try {
      this.loader.show();

      const data = {
        ItemType: 'Contact',
        Data: {
          ContactGroupID: this.contactGroup ? this.contactGroup.ContactGroupID : 0,
          GroupName: this.groupName,
          GroupMembers: this.getMemberIDs()
        }
      };

      const response = await this.service.saveGroup(data).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message);

        this._emitter.emit();
        if (closeModal) {
          this.close();
        }
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.isAdd ? this.toastr.error(this.translate.instant('langErrorWhileAddingCompanyGroup')) : this.toastr.error(this.translate.instant('langErrorWhileEditingCompanyGroup'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.isAdd ? this.toastr.error(this.translate.instant('langErrorWhileAddingCompanyGroup')) : this.toastr.error(this.translate.instant('langErrorWhileEditingCompanyGroup'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async saveAndClose(closeModal: boolean) {
    this.onSubmit(closeModal);
  }

  private getMemberIDs(): number[] {
    const result = [];

    this.groupMembers.forEach((item: Contact) => {
      if (item.Selected === true) {
        result.push({
          GroupMemberID: item.ContactID
        });
      }
    });

    return result;
  }

  public delayAction(element: HTMLElement, cb: Function, args: any): void {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  public searchObject(event: any, searchType: string, searchResultComponent: SearchResultComponent): void {
    const searchValue = (<HTMLInputElement>event.target).value.trim();

    if (searchValue === '') {
      return;
    } else {
      this.sharedService.search(searchValue, "", searchType).subscribe(response => {
        searchResultComponent.searchResult = response;
      }, error => {
        throw error;
      });
    }

  }

  onSearchSuggestionSelected(obj: any) {
    this.relationshipAdd = {
      ContactID: obj.id,
      FullName: obj.name,
      Selected: true
    }
  }

  addMember() {
    var exists = this.groupMembers.filter(i => i.ContactID === this.relationshipAdd.ContactID);
    if (exists.length == 0 && this.relationshipAdd.ContactID != 0)
      this.groupMembers.push({
        'ContactID': this.relationshipAdd.ContactID,
        'FullName': this.relationshipAdd.FullName,
        'Selected': true
      })
    else if (exists.length > 0) {
      exists[0].Selected = true;
    }
  }

}

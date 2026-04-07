import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter, HostListener, ViewChildren, QueryList } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { CompanyGroup, Company } from '../models/response/company-groups.model';
import { CompanyGroupsService } from '../service/company-groups.service';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { ViewMode } from '../models/view-mode.enum';
import { SharedService } from '../../../../../shared/shared.service';
import { Subscription, timer } from 'rxjs';
import { SearchResultComponent } from '../../../../../layout/sidebar/search-result/search-result.component';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-edit-company-group',
  templateUrl: './add-edit-company-group.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditCompanyGroupComponent implements OnInit {
  @ViewChild('modal', { static: true }) public modal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
    isEdit: boolean;
  isAdd: boolean;
  isView: boolean;
  companyGroup: CompanyGroup;
  addEditCompanyGroupModel: any;
  groupMembers: Company[];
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
    private service: CompanyGroupsService,
    private router: Router,
    private sharedService: SharedService,
    private toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {

    this.relationshipAdd = {
      ClientID: 0,
      ClientName: '',
      Selected: false
    };

  }

  ngOnInit() {
  }

  public show(viewMode: ViewMode, companyGroup?: CompanyGroup): void {
    this.reset();

    if (viewMode === ViewMode.View) {
      this.isView = true;
    } else if (viewMode === ViewMode.Edit) {
      this.isEdit = true;
    } else if (viewMode === ViewMode.Add) {
      this.isAdd = true;
      //this.getGroupSelectedMembers();
    }

    if (companyGroup) {
      this.companyGroup = companyGroup;
      this.groupName = companyGroup.ListName;
      this.getGroupSelectedMembers(companyGroup.ListID);
    }


    this.modal.show();
  }

  private async getGroupMembers(listID?: string) {
    try {
      this.loader.show();

      const response = await this.service.getGroupMembers(listID).toPromise();
      this.handleGroupMemberResponse(response);
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileGettingCompanyGroup'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  private async getGroupSelectedMembers(listID?: string) {
    try {
      this.loader.show();
      const response = await this.service.getGroupSelectedMembers(listID).toPromise();
      this.handleGroupMemberResponse(response);
      
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileGettingCompanyGroup'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  handleGroupMemberResponse(response) {
    this.addEditCompanyGroupModel = response;
    this.groupMembers = [];
    if (this.isEdit) {
      this.addEditCompanyGroupModel.CompanyGroupMembers.forEach((item: Company) => {
        this.groupMembers.push(item);
      });
    } else if (this.isAdd) {
      this.addEditCompanyGroupModel.Dropdowns[0].Companies.forEach((item: Company) => {
        this.groupMembers.push(item);
      });
    } else if (this.isView) {
      this.groupMembers = this.addEditCompanyGroupModel.CompanyGroupMembers.filter(i => i.Selected === true);
    }
  }

  private reset(): void {
    this.isEdit = false;
    this.isAdd = false;
    this.isView = false;
    this.companyGroup = null;
    this.addEditCompanyGroupModel = null;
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
        ItemType: 'Client',
        Data: {
          ListID: this.companyGroup ? this.companyGroup.ListID : 0,
          ListName: this.groupName,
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

    this.groupMembers.forEach((item: Company) => {
      if (item.Selected === true) {
        result.push({
          GroupMemberID: item.ClientID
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
      ClientID: obj.id,
      ClientName: obj.name,
      Selected: true
    }
  }

  addMember() {
    var exists = this.groupMembers.filter(i => i.ClientID === this.relationshipAdd.ClientID);
    if (exists.length == 0 && this.relationshipAdd.ClientID != 0)
      this.groupMembers.push(JSON.parse(JSON.stringify(this.relationshipAdd)));
    else if (exists.length > 0) {
      exists[0].Selected = true;
    }
  }

  selectAllMembers(values: any) {
    
    var selected = false;
    if (values.currentTarget.checked) {
      selected = true;
    }

    this.loader.show();
    var self = this;

    setTimeout(function () {
      self.groupMembers.forEach(c => {
        c.Selected = selected;
      });
      self.loader.hide();
    }, 700)

    
  }

}

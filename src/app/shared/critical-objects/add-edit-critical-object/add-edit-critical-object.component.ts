import { Component, OnInit, ViewChild, Output, EventEmitter, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { CriticalObject } from '../../models/critical-object.model';
import { UntypedFormGroup, UntypedFormBuilder, AbstractControl, Validators } from '@angular/forms';
import { SharedService } from '../../shared.service';
import { Subscription, timer } from 'rxjs';
import { CriticalObjectsService } from '../../../services/critical-objects.service';
import { ToastrService } from 'ngx-toastr';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';

@Component({
  selector: 'add-edit-critical-object',
  templateUrl: './add-edit-critical-object.component.html',
  styleUrls: ['./add-edit-critical-object.component.scss']
})
export class AddEditCriticalObjectComponent implements OnInit {
  private _selectedRelation: any;
  @ViewChild('addEditCriticalObjectModal', { static: true }) public addEditCriticalObjectModal: ModalDirective;
  @ViewChild('objectElement') objectElement: ElementRef;
  @Output() refresh: EventEmitter<any> = new EventEmitter<any>();
  public criticalObject: CriticalObject;
  public isEdit: boolean = false;
  public form: UntypedFormGroup;
  public relationship: string;
  public isSearchObject: boolean = false;
  public isRelationshipSearch: boolean = false;
  public searchResult: any[] = [];
  public actionsByElement = new Map<HTMLElement, Subscription>();

  get object(): AbstractControl { return this.form.get('object'); }
  clientId: any;

  constructor(
    private _fb: UntypedFormBuilder,
    private _sharedService: SharedService,
    private _criticalObjectsService: CriticalObjectsService,
    private _toastr: ToastrService,
    private _sidebarService: SidebarService
  ) {
    this.form = this._fb.group({
      object: ['', [Validators.required]],
      showForAllUsers: [false],
      notes: ['']
    });
  }

  ngOnInit() {
  }

  private reset() {
    if (this.objectElement)
      this.objectElement.nativeElement.value = '';
    this.relationship = '';
    this.form.reset();
    this.criticalObject = null;
    this.searchResult = [];
  }

  public show(criticalObject?: CriticalObject) {
    this.reset();
    this.clientId = GlobalConstants.clientId;

    this.isEdit = criticalObject ? true : false;

    if (criticalObject) {
      this.criticalObject = criticalObject;

      this.form.patchValue({
        object: criticalObject.itemid,
        showForAllUsers: this.criticalObject.IsPublic,
        notes: criticalObject.notes
      });
    }

    this.addEditCriticalObjectModal.show();
  }

  public close() {
    this.addEditCriticalObjectModal.hide();
  }

  public saveAndClose() {
    if (!this.form.valid) {
      this.form.markAsTouched();
      this.form.updateValueAndValidity();
      return;
    }

    const data = {
      ItemType: this.isEdit ? this.criticalObject.itemtype : this._selectedRelation.itemType,
      ItemID: this.isEdit ? this.criticalObject.itemid : this._selectedRelation.id,
      Data: {
        ClientID: this.clientId ? this.clientId : -1,
        IsPublic: this.form.value.showForAllUsers,
        Notes: this.form.value.notes
      }
    };

    this._criticalObjectsService.saveCriticalObject(data).subscribe(response => {
      if (!response) this._toastr.error('Error while saving Favorite');
      if (response && response.Status === false) this._toastr.error(response.Message);
      if (response && response.Status === true) {
        this._toastr.success(response.Message);
        this.addEditCriticalObjectModal.hide();
        this._sidebarService.forceLeftMenuRefresh();
        this.refresh.emit();
      }
    }, error => {
      this._toastr.error('Error while saving Favorite');
      throw error;
    });
  }

  public search(event) {
    if (event.target.value) {
      this.isSearchObject = true;
      this._selectedRelation = undefined;
      this._sharedService.search(event.target.value, this.clientId).subscribe(response => {
        if (response) {
          this.isSearchObject = false;
          this.searchResult = response;
        }
      });
    }
  }

  selectObject(result) {
    this._selectedRelation = result;
    this.form.patchValue({
      object: result.id
    });

    this.relationship = result.itemType + ' - ' + result.name;
    this.searchResult = [];
  }

  public delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

}

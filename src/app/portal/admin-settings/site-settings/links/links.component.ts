import { Component, OnInit, OnDestroy, ViewChild, Output, EventEmitter } from '@angular/core';
import { LinksService } from './service/links.service';
import { concat, Subject } from 'rxjs';
import { takeUntil, finalize, concatAll, take, toArray } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { LinksModel, ExternalLink, LinkTarget, ExternalLinkGroup } from './models/links.model';
import { UntypedFormGroup, AbstractControl, UntypedFormBuilder, Validators } from '@angular/forms';
import { EditLinkComponent } from './edit-link/edit-link.component';
import { moveItemInArray } from '@angular/cdk/drag-drop';
import { TranslateService } from '@ngx-translate/core';
import { NavbarService } from '../../../../layout/navbar/navbar.service';
import { LoaderService } from '../../../../components/loader/loader.service';
import { SharedService } from '../../../../shared/shared.service';
import { AddEditExternalGroupModal } from './add-edit-external-groups/add-edit-external-group.component';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { DirectionEnum } from '../forms/models/direction.enum';
import { Utilities } from '../../../../services/utilities';

export const LinkTargetMapping = {
  'new-tab': 'New Tab',
  'existing-tab': 'Existing Tab',
  'i-frame': 'I Frame',
};

@Component({
  selector: 'app-links',
  templateUrl: './links.component.html',
  styleUrls: ['./links.component.scss']
})
export class LinksComponent implements OnInit, OnDestroy {
  @Output() refreshExternalLinks: EventEmitter<any> = new EventEmitter();
  @ViewChild('addeditExternalgroup', { static: true }) addeditExternalgroup: AddEditExternalGroupModal;
  @ViewChild('editLinkComponent', { static: true }) editLinkComponent: EditLinkComponent;
  @ViewChild('addLinkModel', { static: true }) addLinkModel: ModalDirective;

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  public loading: boolean = false;
  public linksModel: LinksModel;
  selectedLinkTarget: any;
  selectedExternalGroup: any;

  public externalLinksGroup: any;

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public linkTargets: any[];
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';
  public objectID: number;

  public addInputIsOpen: boolean;

  public addLinkGroup: UntypedFormGroup;
  //public externalGroupLink: SelectedExternalLinkGroup;

  get menuItem(): AbstractControl { return this.addLinkGroup.get('menuItem'); }
  get url(): AbstractControl { return this.addLinkGroup.get('url'); }
  get opentype(): AbstractControl { return this.addLinkGroup.get('opentype'); }
  get opentype2(): AbstractControl { return this.addLinkGroup.get('opentype2'); }

  targetMapping = LinkTargetMapping;
  externalLinks = [];
  public directionEnum = DirectionEnum;
  constructor(
    private _linksService: LinksService,
    private _toastr: ToastrService,
    private _fb: UntypedFormBuilder,
    private translate: TranslateService,
    private navbarService: NavbarService,
    private loader: LoaderService,
    private sharedService: SharedService,
    private _utilities: Utilities
  ) {
    this.getLinks();
    this.getExternalLinksGroups();
    this.addLinkGroup = this._fb.group({
      menuItem: ['', [Validators.required]],
      url: ['', [Validators.required]],
      opentype: [''],
      opentype2: ['']
    });
  }

  ngOnInit() {

  }
  public async getExternalLinksGroups() {
    try {
      this.loader.show();
      var response = await this._linksService.getExternalLinkGroups().toPromise();
      this.externalLinksGroup = response.LinkGroups;
      this.externalLinksGroup.unshift({
        LinkGroupID: 0,
        LinkGroupName: this.translate.instant('langUnassigned')
      })
      this.selectedExternalGroup = 0;
      this.sharedService.setAdminSettingsTitle(this.externalLinksGroup, "");
    } catch (error) {
      this._toastr.error(this.translate.instant('langGettingExternalGroupsError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private getLinks() {
    this.loader.show();
    this._linksService.getLinks().pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.sharedService.setAdminSettingsTitle(response, "");
      this.linksModel = response;
      this.addLinkGroup.patchValue({
        opentype: { Text: 'New Tab', Value: 'new-tab' }
      });

      this.selectedLinkTarget = {
        Text: 'New Tab',
        Value: 'new-tab',
        Selected: false
      };

      //this.selectedExternalGroup = { Text: 'New Tab', Value: 'new-tab', Selected: false };
    }, error => {
      this._toastr.error('Error while getting Links');
      throw error;
    });
  }



  public confirmationEvent(id): void {
    switch (this.confirmationType) {
      case 'DeleteLink': this.confirmDeleteLink(id);
        break;
      case 'Delete': this.confirmDeleteLinkExternalGroup(id);
        break;
    }
  }

  private confirmDeleteLinkExternalGroup(id) {
    const data = {
      Data: {
        LinkGroupID: id
      }
    };

    this.loader.show();
    this._linksService.deleteLinkExternalGroup(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while deleting External Group');
      if (response && !response.Success) this._toastr.error(response.Message);
      if (response && response.Success) {
        this._toastr.success(response.Message);
        this.closeConfirmation();
        this.getExternalLinksGroups();
      }
    }, error => {
      this._toastr.error('Error while deleting Link External Group');
      throw error;
    });
  }

  private confirmDeleteLink(id) {
    const data = {
      Data: {
        LinkID: id
      }
    };

    this.loader.show();
    this._linksService.deleteLink(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while deleting Link');
      if (response && !response.Success) this._toastr.error(response.Message);
      if (response && response.Success) {
        this._toastr.success(response.Message);
        this.closeConfirmation();
        this.refreshExternalLinks.emit();
        this.getLinks();
      }
    }, error => {
      this._toastr.error('Error while deleting Link');
      throw error;
    });
  }

  public closeConfirmation(): void {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public openAddInputBox(): void {
    this.addInputIsOpen = true;
  }

  public closeAddInputBox(value: boolean): void {
    this.addInputIsOpen = !value;
  }

  public addLink() {

    if (!this.addLinkGroup.valid) {
      this.addLinkGroup.markAllAsTouched();
      this.addLinkGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        LinkOrder: '0',
        LinkID: 0,
        LinkName: this.addLinkGroup.value.menuItem,
        LinkURL: this.addLinkGroup.value.url,
        LinkTarget: this.selectedLinkTarget.Value,
        LinkGroupID: this.selectedExternalGroup.LinkGroupID == undefined || this.selectedExternalGroup.LinkGroupID == null ? '0' : this.selectedExternalGroup.LinkGroupID
      }
    };

    this.loader.show();
    this._linksService.addLink(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while adding Link');
      if (response && !response.Success) this._toastr.error(response.Message);
      if (response && response.Success) {
        this._toastr.success(response.Message);
        this.addLinkModel.hide();
      }

      this.addLinkGroup.reset();
      this.refreshExternalLinks.emit();

      this.getLinks();
    }, error => {
      this._toastr.error('Error while adding Link');
      throw error;
    });
  }

  public openEditLink(link: any) {
    this.editLinkComponent.show(this.externalLinksGroup,link);
  }

  public openAddLink() {
    this.addLinkModel.show();
  }

  public onAddExternalGroup() {
    this.addeditExternalgroup.show();
  }

  public onEdit(event, item: any) {
    event.stopPropagation();
    this.addeditExternalgroup.show(item);
  }

  public onDelete(event, item: any) {
    event.stopPropagation();
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Group ${item.LinkGroupName}?`;
    this.confirmationMessageHeader = `Delete Group`;
    this.confirmationId = item.LinkGroupID;
    this.confirmationType = 'Delete';
    this.objectID = Number(item.LinkGroupID);
  }

  public editLink(link: ExternalLink) {
    const data = {
      Data: link
    };

    this.loader.show();
    this._linksService.editLink(data).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (!response) this._toastr.error('Error while editing Link');
      if (response && !response.Success) this._toastr.error(response.Message);
      if (response && response.Success) {
        this.linksModel.ExternalLinks = this.linksModel.ExternalLinks.map(item => {
          if (item.LinkID === link.LinkID) {
            item.LinkName = link.LinkName;
            item.LinkURL = link.LinkURL;
            item.LinkTarget = link.LinkTarget;
            item.LinkGroupID = link.LinkGroupID;
            return item;
          }

          return item;
        });

        this._toastr.success(response.Message);
        this.refreshExternalLinks.emit();
      }

      this.editLinkComponent.close();
    }, error => {
      this._toastr.error('Error while editing Link');
      throw error;
    });
  }

  public deleteLink(link: any) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Link ${link.LinkTitle}?`;
    this.confirmationMessageHeader = `Delete Link`;
    this.confirmationId = link.LinkID;
    this.confirmationType = 'DeleteLink';
    this.objectID = Number(link.LinkID);
  }

  public dropItem(event: any) {
    // Move the item inside the array and reflect to the UI.
    moveItemInArray(this.linksModel.ExternalLinks, event.previousIndex, event.currentIndex);

    // Generate the steps to modify the order
    const willMoveUp = event.previousIndex > event.currentIndex;
    // Obtain the direction in which the link will be moved (up positive, down negative)
    const direction = willMoveUp ? -1 : +1;
    let moveSteps: { old: number, new: number }[] = [];
    let prev = event.previousIndex;
    // Number of steps that will be executed
    let differenceCount = Math.abs(event.currentIndex - event.previousIndex);
    // Generate steps (1 move at a time) until we don't have more steps to add
    while (differenceCount > 0) {
      moveSteps.push({
        old: (prev + 1),
        new: (prev + 1) + (1 * direction),
      });
      differenceCount--;
      // This will store the previous value (old)
      prev += (1 * direction);
    }

    // Generate the observable requests
    let obs = [];
    for (const step of moveSteps) {
      const data = {
        ItemType: '',
        Data: {
          LinkOrderOld: step.old,
          LinkOrderNew: step.new,
        },
      };

      // Note the take(1) to ensure completeness of observable after request
      obs.push(this._linksService.updateLinkOrder(data).pipe(take(1)));
    }

    // Only if there are steps to do
    if (obs.length === 0) {
      return;
    }

    // Subscribe to observables in order and only emit to the subscriber when all have been
    // executed.
    concat(obs).pipe(concatAll(), toArray()).subscribe((res) => {
      this._toastr.success(this.translate.instant('langUpdateLinkOrderSuccess'));

      // Send signal to update navbar links
      this.navbarService.refreshExternalLinks.next();
    },
      (err) => {
        this._toastr.error(this.translate.instant('langUpdateLinkOrderFail'));
      });
  }

  closeAddLink() {
    this.addLinkModel.hide();
  }

  public moveFieldPosition(section: any,direction: DirectionEnum) {
    if (direction === DirectionEnum.Previous
      && this.linksModel.ExternalLinks[0].LinkID === section.LinkID) {
      return;
    } else if (direction === DirectionEnum.Next
      && this.linksModel.ExternalLinks[this.linksModel.ExternalLinks.length - 1].LinkID === section.LinkID) {
      return;
    }
    const currentPosition: number =
      this._utilities.getElementPositionInArray(this.linksModel.ExternalLinks, 'LinkID', section.LinkID) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;
    const data = {
     
      Data: {
        ExternalLinkID: section.LinkID,
        ExternalLinkGroupID: section.LinkGroupID,
        ExternalLinkOrderNew: desiredPosition
      }
    };

    this._linksService.changeExternalLinkOrder(data).subscribe(response => {
      if (response) {
        this.linksModel.ExternalLinks = response;
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while changing Section order.');
      throw error;
    });
  }

  public moveGroupPosition(event, section: any, direction: DirectionEnum) {
    event.stopPropagation();
    if (direction === DirectionEnum.Previous
      && this.externalLinksGroup[0].LinkGroupID === section.LinkGroupID) {
      return;
    } else if (direction === DirectionEnum.Next
      && this.externalLinksGroup[this.externalLinksGroup.length - 1].LinkGroupID === section.LinkGroupID) {
      return;
    }
    const currentPosition: number =
      this._utilities.getElementPositionInArray(this.externalLinksGroup, 'LinkGroupID', section.LinkGroupID) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 2 : currentPosition ;
    const data = {

      Data: {
        ExternalLinkGroupID: section.LinkGroupID,
        ExternalLinkGroupOrderNew: desiredPosition
      }
    };
    this.loader.show();
    this._linksService.changeExternalLinkGroupOrder(data).subscribe(response => {
      if (response) {
        this.externalLinksGroup = null;
        this.externalLinksGroup = response.LinkGroups;
        this.externalLinksGroup.unshift({
          LinkGroupID: 0,
          LinkGroupName: this.translate.instant('langUnassigned')
        })
     //   this.externalLinksGroup = response;
        this.loader.hide();
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while changing Section order.');
      throw error;
    });
  }
}

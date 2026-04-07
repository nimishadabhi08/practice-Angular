import { Component, OnInit, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { ExternalLink, LinkTarget } from '../models/links.model';
import { Dropdown } from 'primeng/dropdown';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';



@Component({
  selector: 'edit-link',
  templateUrl: './edit-link.component.html',
  styleUrls: ['./edit-link.component.scss']
})
export class EditLinkComponent implements OnInit {
  @Input() public linkTargets: any[];
  @Input() public externalLinkGroups;

  @Output() public save: EventEmitter<any> = new EventEmitter<any>();

  @ViewChild('editLinkModal', { static: true }) public editLinkModal: ModalDirective;
  isEdit: boolean;
  public editLinkGroup: UntypedFormGroup;

  get linkOrder(): AbstractControl  { return this.editLinkGroup.get('linkOrder'); }
  get menuItem(): AbstractControl  { return this.editLinkGroup.get('menuItem'); }
  get url(): AbstractControl  { return this.editLinkGroup.get('url'); }
  get linkTarget(): AbstractControl  { return this.editLinkGroup.get('linkTarget'); }
  get linkGroupID(): AbstractControl { return this.editLinkGroup.get('linkGroupID'); }
  get linkID(): AbstractControl { return this.editLinkGroup.get('linkID'); }

  selectedLinkTarget: LinkTarget;
  selectedExternalGroup: any;

  constructor(
    private _fb: UntypedFormBuilder,
    private toastr: ToastrService,
    private translate: TranslateService
  ) {
    this.editLinkGroup = this._fb.group({
      linkID: [0],
      linkOrder: [''],
      menuItem: ['', [Validators.required]],
      url: ['', [Validators.required]],
      linkTarget: [''],
      linkGroupID:[''],
    });
  }

  ngOnInit() {
  }

  public show(externalLinksGroup: any,link?: any) {
    try {
      this.externalLinkGroups = externalLinksGroup;
      this.editLinkGroup.patchValue({
        //linkOrder: link.LinkOrder,
        menuItem: link.LinkTitle,
        url: link.LinkURL,
        linkTarget: link.LinkTarget,
        linkGroupID: link.LinkGroupID,
        linkID: link.LinkID
      });

      this.selectedLinkTarget = this.linkTargets.find(t => t.Value === link.LinkTarget);
      this.selectedExternalGroup = this.externalLinkGroups.find(t => t.LinkGroupID === link.LinkGroupID);
      this.editLinkModal.show();
    }
    catch (err) {
      this.toastr.error(this.translate.instant('langThereisanError'));
    }
  }

  public close() {
    this.editLinkModal.hide();
  }

  public saveAndClose() {
    if (!this.editLinkGroup.valid) {
      this.editLinkGroup.markAllAsTouched();
      this.editLinkGroup.updateValueAndValidity();
      return;
    }

    this.save.emit({
      LinkID : this.linkID.value,
      LinkOrder: this.linkOrder.value,
      LinkName: this.menuItem.value,
      LinkURL: this.url.value,
      LinkTarget: this.selectedLinkTarget.Value,
      LinkGroupID: this.selectedExternalGroup.LinkGroupID
    });
  }

  get linkTargetsOptions() {
    if (this.linkTargets) {
      return this.linkTargets.map(t => ({
        name: t.Text,
        value: t.Value,
      }));
    }
    return null;
  }
}

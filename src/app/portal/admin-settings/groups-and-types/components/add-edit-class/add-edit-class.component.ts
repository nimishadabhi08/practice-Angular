import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { TypeClass } from '../../account-types/models/response/class.model';
import { Subscription, timer } from 'rxjs';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { SharedService } from '../../../../../shared/shared.service';
import { Helpers } from '../../../../../core/helpers/customHelpers';

@Component({
  selector: 'add-edit-class',
  templateUrl: './add-edit-class.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditClassModal implements OnInit {
  @ViewChild('addEditClassModal', { static: true }) public addEditClassModal: ModalDirective;
  @ViewChild('searchIcon', { static: false }) searchIcon: ElementRef;
  @Output() public submit = new EventEmitter();
  actionsByElement = new Map<HTMLElement, Subscription>();
  public containerType: string;
  public isEdit: boolean;
  public classModel: TypeClass;
  public classGroup: UntypedFormGroup;
  public get className(): AbstractControl { return this.classGroup.get('className'); }
  public get description(): AbstractControl { return this.classGroup.get('description'); }
  public get icon(): AbstractControl { return this.classGroup.get('icon'); }
  ListAllInLeftMenuByDefault: boolean = false;
  selectedIcon: string;
  searchIconList: any = [];
  iconSelected: string;
  constructor(
    private _fb: UntypedFormBuilder,
    private loader: LoaderService,
    private sharedService: SharedService
  ) { }

  ngOnInit() {
    this.classGroup = this._fb.group({
      className: ['', [Validators.required, Validators.maxLength(256)]],
      description: [''],
      icon: ['', Validators.maxLength(256)]
    });
  }

  public show(containerType: string, typeClass?: TypeClass) {
    this.reset();

    this.containerType = containerType;
    if (typeClass && typeClass.ListAllInLeftMenuByDefault != null)
      this.ListAllInLeftMenuByDefault = typeClass.ListAllInLeftMenuByDefault;
    else
      this.ListAllInLeftMenuByDefault = true;
    if (typeClass) {
      this.isEdit = true;
      this.classModel = { ...typeClass };

      this.classGroup.patchValue({
        className: this.classModel.Name,
        description: this.classModel.Description,
        icon: this.classModel.Icon
      });
    }

    if (this.classModel && this.classModel.Icon)
      this.selectedIcon = this.getIcon(null, this.classModel.Icon);

    this.addEditClassModal.show();
  }

  private reset() {
    this.containerType = '';
    this.isEdit = false;
    this.classModel = null;
    this.classGroup.reset();
    this.searchIconList = [];
    this.searchIcon.nativeElement.value = '';
    this.selectedIcon = '';
  }

  public close() {
    this.addEditClassModal.hide();
  }

  public save(closeModal: boolean) {
    this.onSubmit(closeModal);
  }

  public async onSubmit(closeModal: boolean) {
    const classID = this.isEdit ? this.classModel.ClassID : 0;
    if (this.containerType == 'Account' || this.containerType == 'Agreement' || this.containerType == 'Configuration'
      || this.containerType == 'Contact' || this.containerType == 'Device' || this.containerType == 'Document' || this.containerType == 'KB') {
      this.submit.emit({ closeModal: closeModal, classGroup: this.classGroup, classID: classID, ListAllInLeftMenuByDefault: this.ListAllInLeftMenuByDefault });
    } else {
      this.submit.emit({ closeModal: closeModal, classGroup: this.classGroup, classID: classID });
    }
  }
  changeLeftMenuByDefault(event) {
    this.ListAllInLeftMenuByDefault = event.target.checked;
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(1000).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  handleSearchingIcon() {
    if (this.searchIcon.nativeElement.value) {
      this.loader.show();
      var body = { query: '{search(version: \"6.4.0\", query: \"' + this.searchIcon.nativeElement.value + '\") { id, label}}' }
      this.sharedService.getFontawesomeIcon(body).subscribe((response) => {
        this.searchIconList = response.data['search'];
        this.loader.hide();
      });
    }
    else {
      this.searchIconList
    }
  }

  getIcon(type, icon, isBrand = false) {
    if (isBrand)
      return 'fa-brands fa-' + icon;
    if (type)
      return type + ' fa-' + icon;
    if (icon) {
      if (icon.indexOf("fa ") > -1 || icon.indexOf("fas ") > -1 || icon.indexOf("far ") > -1) {
        return this.getIconFAS(icon);
      } else {
        return "fas " + this.getIconFAS(icon);
      }
    }
    else
      return ""
  }

  getIconFAS(icon) {
    return icon.replace('fa ', 'fas ');
  }

  public selectIcon(type, id, isBrand = false) {
    this.selectedIcon = this.getIcon(type, id, isBrand);
    this.classGroup.patchValue({
      icon: this.selectedIcon
    });
    this.searchIconList = [];
  }

  checkValueisBrand(inputValue) {
    var isvalueBrand = Helpers.brands.find((val) => inputValue.includes(val));
    if (isvalueBrand)
      return true;
    else
      return false;
  }
}

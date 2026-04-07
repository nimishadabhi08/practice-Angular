import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TagsService } from './tags.service';
import { TagModel } from './models/tag.model';
import { Observable, Subject } from 'rxjs';
import { debounceTime, finalize, mergeMap, take } from 'rxjs/operators';
import { TagColorModel } from './models/tag-color.model';
import { TagInstanceModel } from './models/tag-instance.model';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-add-tags',
  templateUrl: './add-tags.component.html',
  styleUrls: ['./add-tags.component.scss']
})
export class AddTagsComponent implements OnInit {
  @Input() tags: TagInstanceModel[]; 
  @Input() itemType: string;
  @Input() itemId: string;
  @Input() readonly: boolean = true;
  @Input() delpermissions: boolean = true;
  @Output() tagsChange = new EventEmitter();

  tagInput: string;
  tagEditorOpened: boolean = false;
  tags$: Observable<TagModel[]>;
  tagSearch = new Subject();
  colors: TagColorModel[];
  filteredTags: TagModel[];
  selectedColor: TagColorModel = null;
  hoveredTag: TagInstanceModel = null;
  loading: boolean = false;
  isAdding: boolean = false;
  isDark: boolean = false;
  openingEditor = false;

  constructor(
    private readonly _toastr: ToastrService,
    private tagsService: TagsService,
    private translate: TranslateService
  ) {
    this.tags$ = this.tagSearch.pipe(
      debounceTime(1000),
      mergeMap(() => this.tagsService.getTags(this.tagInput).pipe(
        finalize(() => this.loading = false),
      )),
    );
  }

  ngOnInit(): void {
    const body = document.getElementsByTagName('body');
    if (body && body.length > 0) {
      this.isDark = body[0].classList.contains('layout-dark');
    }

    this.tags$.subscribe((tags) => {
      this.filteredTags = tags;
    });
  }

  /**
   * Adds a new tag, creates and assign to the object.
   * 
   * @param name is the name of the new tag
   * @param color is the color object to assign to this tag
   */
  addTag(name: string, color: TagColorModel) {
    if (name == undefined || name == "") {
      this._toastr.error(this.translate.instant('langAddTagName'));
      return;
    }

    if (this.readonly === true) {
      return;
    }

    if (this.itemType && this.itemType) {
      this.isAdding = true;
      this.tagsService.createObjectTag(this.itemType, this.itemId, name, color.ColorID).pipe(
        take(1),
        finalize(() => this.isAdding = false),
      ).subscribe((newTag) => {
        this.tags = [...this.tags, newTag];
        this.tagInput = '';
        this.tagSearch.next();
      });
    }
  }

  /**
   * Assigns an existing tag to the object.
   * Only will add tags that are not part of the existing list.
   * 
   * @param tag is the tag to assign to this object
   */
  assignTag(tag: TagModel) {
    if (this.itemType && this.itemType && !this.tags.find(t => t.ObjectTagID === tag.ObjectTagID)) {
      this.isAdding = true;
      this.tagsService.addObjectTag(this.itemType, this.itemId, tag.ObjectTagName, tag.ObjectTagID, tag.ColorID).pipe(
        take(1),
        finalize(() => this.isAdding = false),
      ).subscribe((newTag) => {
        this.tags = [...this.tags, newTag];
        this.tagInput = '';
        this.tagSearch.next();
      });
    }
  }

  /**
   * Removes a tag from the given object.
   * 
   * @param tag is the tag to remove from the object
   */
  removeTag(tag: TagInstanceModel) {
    if (this.readonly === true) {
      return;
    }
    if (this.itemType && this.itemType) {
      this.tagsService.removeObjectTag(tag).pipe(
        take(1),
      ).subscribe(() => {
        this.tags = this.tags.filter(t => t.ObjectTagInstanceID !== tag.ObjectTagInstanceID);
        this.tagsChange.emit(this.tags);
      });
    }
  }

  openTagEditor() {
    this.tagEditorOpened = true;
    this.openingEditor = true;

    this.tagsService.getTagColors().subscribe((colors) => {
      this.colors = colors;
    });
  }

  closeTagEditor() {
    this.tagEditorOpened = false;
  }

  onTagInput() {
    if (this.tagInput && this.tagInput.length > 0) {
      this.loading = true;
      this.tagSearch.next();
    }
  }

  closeAll() {
    if (this.tagEditorOpened === true && this.openingEditor === false) {
      this.tagEditorOpened = false;
    }
    this.openingEditor = false;
  }

  selectColor(color: TagColorModel) {
    this.selectedColor = color;
  }

  clear() {
    this.tagInput = null;
    this.tagEditorOpened = false;
  }

  onTagHovered(tag: TagInstanceModel) {
    this.hoveredTag = tag;
  }

  onTagLeft(tag: TagInstanceModel) {
    this.hoveredTag = null;
  }
}

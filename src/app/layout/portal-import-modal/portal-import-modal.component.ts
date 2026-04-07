import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, OnDestroy } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap/modal';
import { LayoutService } from './../../layout/layout.service';
import { ImportType } from './models/import-type';
import { trigger, transition, style, animate } from '@angular/animations';
import { PortalModalStateService } from './services/portal-modal-state.service';
import { BehaviorSubject, Subscription } from 'rxjs';
import { SelectImportActionComponent } from './steps/select-import-action/select-import-action.component';
import { PortalImportService } from './services/portal-import.service';
import { Utilities } from '../../services/utilities';
import { LoaderService } from '../../components/loader/loader.service';

@Component({
  selector: 'app-portal-import-modal',
  templateUrl: './portal-import-modal.component.html',
  styleUrls: ['./portal-import-modal.component.scss'],
  animations: [
    trigger('slideX', [
      transition(':enter', [
        style({ transform: 'translateX(-100%)' }),
        animate('200ms ease-in', style({ transform: 'translateX(0%)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateX(-100%)' }))
      ])
    ]),
    trigger('slideXReverse', [
      transition(':enter', [
        style({ transform: 'translateX(100%)' }),
        animate('200ms ease-in', style({ transform: 'translateX(0%)' }))
      ]),
      transition(':leave', [
        animate('200ms ease-in', style({ transform: 'translateX(100%)' }))
      ])
    ])
  ]
})
export class PortalImportModalComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('menupopupFilterEl') menupopupFilterEl: ElementRef;
  @ViewChild('selectImportComponent', { static: true }) selectImportComponent: SelectImportActionComponent;

  step$: BehaviorSubject<number>;

  columns: Array<any> = [
    { field: 'ObjectType', header: 'Type', name: 'ObjectType', sort: 'asc', selected: true },
    { field: 'Object', header: 'Object', name: 'Object', selected: true },
    { field: 'Description', header: 'Description', name: 'Description', selected: true },
  ];

  _config: any = {
    paging: true,
    sorting: { columns: this.columns },
    filtering: { filterString: '' },
    className: ['account-table', 'table-striped', 'table-bordered']
  };

  filteredAccountList: any;

  objects: ImportType[];

  selectedType: ImportType;

  private _subscription = new Subscription();
  loading: boolean = false;

  constructor(
    private _modalRef: BsModalRef,
    private layoutService: LayoutService,
    private _portalImportService: PortalImportService,
    private _portalModalStateService: PortalModalStateService,
    private _utilities: Utilities,
    private loader: LoaderService,
  ) {

  }

  ngOnInit() {
    this.loader.show();
    this.getObjects();
    this.step$ = this._portalModalStateService.popupStep$;

    this._subscription.add(
      this._portalImportService
        .loginError$
        .subscribe(data => {
          this._modalRef.hide();
        })
    );

  }

  ngAfterViewInit() {
    setTimeout(() => this.menupopupFilterEl.nativeElement.focus());
  }

  ngOnDestroy() {
    this._subscription.unsubscribe();
  }

  closeModal() {
    this._modalRef.hide();
    this._portalModalStateService.popupStep$.next(0);
  }

  getObjects() {
    this.layoutService.getObjects()
      .subscribe(response => {
        this.objects = response;
        this.loader.hide();
      }, (error) => {
        this.loader.hide()
      });
  }

  setType($event: ImportType) {
    this.selectedType = $event;
  }

  public changeFilter(config: any) {
    this._config = config;
    try {

      if (this._config.filtering.filterString)
        this.selectImportComponent.showObjectLists = true;
      else
        this.selectImportComponent.showObjectLists = false;

      this.filteredAccountList = this._utilities.searchCombined(config, this.objects);
    } catch (err) {
      console.log('err: ', err);
    }
  }

  objectClick() {
      const element = document.querySelector('#main');
      element.scrollIntoView();
  }
}

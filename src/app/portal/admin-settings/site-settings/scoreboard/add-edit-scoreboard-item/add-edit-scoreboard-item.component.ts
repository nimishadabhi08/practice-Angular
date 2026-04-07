import { Component, OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter } from '@angular/core';
import { DatagridItem, ScoreBoardFileterDetails, ScoreBoardSecondaryFileterDetails, CompanyTypeGroup, RadioOption } from '../models/scoreboard.model';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';
import { ScoreboardItem } from '../models/scoreboard-item.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'add-edit-scoreboard-item',
  templateUrl: './add-edit-scoreboard-item.component.html',
  styleUrls: ['../../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class AddEditScoreboardItemComponent implements OnInit {
  private objectControlSubscription: Subscription = new Subscription();
  private method: string;
  private originalFilterByOptions: PrimeOption[];
  private originalSecondaryFilterByOptions: PrimeOption[];
  private _scoreboardId: number;

  @Output() public submit: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('addEditScoreboardItemModal', { static: true }) public addEditScoreboardItemModal: ModalDirective;
  public datagridItem: DatagridItem;
  public scoreboardItem: ScoreboardItem;
  public scoreboardItemGroup: UntypedFormGroup;
  public objectOptions: PrimeOption[];
  public filterByOptions: PrimeOption[];
  public secondaryFilterByOptions: PrimeOption[];
  public compareOptions: PrimeOption[];
  public filterLogicOptions: PrimeOption[];
  public companyTypGroupOptions: PrimeOption[];

  get name(): AbstractControl { return this.scoreboardItemGroup.get('name'); }
  get pointValue(): AbstractControl { return this.scoreboardItemGroup.get('pointValue'); }
  get compareValue(): AbstractControl { return this.scoreboardItemGroup.get('compareValue'); }
  get secondaryFilter(): AbstractControl { return this.scoreboardItemGroup.get('secondaryFilter'); }
  get filterBy(): AbstractControl { return this.scoreboardItemGroup.get('filterBy'); }

  constructor(
    private _fb: UntypedFormBuilder
  ) {
    this.scoreboardItemGroup = this._fb.group({
      name: ['', [Validators.required, Validators.maxLength(250)]],
      description: [''],
      pointValue: [1, [Validators.required, Validators.min(1), Validators.max(2147483647)]],
      object: [''],
      filterBy: [''],
      compare: [''],
      compareValue: ['', [Validators.required, Validators.maxLength(100)]],
      secondaryFilter: [false],
      secondaryFilterBy: [''],
      secondaryCompare: [''],
      secondaryCompareValue: [''],
      filterLogic: [''],
      companyTypeGroup: ['']
    });
  }

  ngOnInit() {
  }

  public show(
    filterDetails: ScoreBoardFileterDetails,
    secondaryFilterDetails: ScoreBoardSecondaryFileterDetails,
    datagridItem?: DatagridItem,
    scoreboardItem?: ScoreboardItem,
    companyTypeGroup?: CompanyTypeGroup, 
    scoreboardId?: number) {
      this._scoreboardId = scoreboardId ? scoreboardId : 1;
    this.reset(filterDetails, secondaryFilterDetails, datagridItem, scoreboardItem, companyTypeGroup);
    this.addEditScoreboardItemModal.show();
  }

  public close() {
    this.addEditScoreboardItemModal.hide();
  }

  public onSubmit() {
    this.submit.emit({
      method: this.method,
      scoreboardId: this.datagridItem ? this.datagridItem.Description.ScoreBoardID : this._scoreboardId,
      queryId: this.datagridItem ? this.datagridItem.QueryID : '',
      form: this.scoreboardItemGroup.value
    });
  }

  private reset(
    filterDetails: ScoreBoardFileterDetails,
    secondaryFilterDetails: ScoreBoardSecondaryFileterDetails,
    datagridItem?: DatagridItem,
    scoreboardItem?: ScoreboardItem,
    companyTypeGroup?: CompanyTypeGroup) {

    this.objectControlSubscription.unsubscribe();
    this.method = scoreboardItem ? 'Edit' : 'Add';

    this.scoreboardItemGroup.reset();
    this.objectOptions = [];
    this.originalFilterByOptions = [];    
    this.filterByOptions = [];
    this.secondaryFilterByOptions = [];
    this.originalSecondaryFilterByOptions = [];
    this.compareOptions = [];
    this.filterLogicOptions = [];
    this.companyTypGroupOptions = [];

    

    filterDetails.Object.Options[0].RadioOptions.forEach((i: RadioOption) => {
      this.objectOptions.push({
        label: i.Text,
        value: i.Value
      });
    });

    this.objectOptions.shift();

    

    filterDetails.FilterBy.Options[0].RadioOptions.forEach((i: RadioOption) => {
      this.originalFilterByOptions.push({
        label: i.Text,
        value: i.Value
      });
    });

    this.originalFilterByOptions.shift();

    secondaryFilterDetails.FilterBy.Options[0].RadioOptions.forEach((i: RadioOption) => {
      this.originalSecondaryFilterByOptions.push({
        label: i.Text,
        value: i.Value
      });
    });

    this.originalSecondaryFilterByOptions.shift();

    this.filterByOptions = [...this.originalFilterByOptions];
    this.secondaryFilterByOptions = [...this.originalSecondaryFilterByOptions];

    this.objectControlSubscription = this.scoreboardItemGroup.get('object').valueChanges.subscribe(value => {
      this.setUpFilterBy(value);
    });

    secondaryFilterDetails.Compare.Options[0].RadioOptions.forEach((i: RadioOption) => {
      this.compareOptions.push({
        label: i.Text,
        value: i.Value
      });
    });

    secondaryFilterDetails.FilterLogic.Options[0].RadioOptions.forEach((i: RadioOption) => {
      this.filterLogicOptions.push({
        label: i.Text,
        value: i.Value
      });
    });

    this.companyTypGroupOptions.push({
      label: "All Companies",
      value: ""
    });

    companyTypeGroup.Options[0].RadioOptions.forEach((i: RadioOption) => {
      if (i.Value != "") {
        this.companyTypGroupOptions.push({
          label: i.Text,
          value: i.Value
        });
      }
    });

    if (datagridItem) {
      this.datagridItem = datagridItem;
      this.scoreboardItem = scoreboardItem;

      if (scoreboardItem.companygrouptype == "")
        scoreboardItem.companygrouptype = "0";


      var useSecondaryFilter = false;

      if (scoreboardItem.filterTypesec || scoreboardItem.filterValuesec || scoreboardItem.filterLogic || scoreboardItem.compareTypesec) {
        useSecondaryFilter = true;
      }

      this.scoreboardItemGroup.patchValue({
        name: scoreboardItem.queryName,
        description: datagridItem.Description.Description,
        pointValue: scoreboardItem.pointValue,
        object: scoreboardItem.objectType,
        filterBy: scoreboardItem.filterType,
        compare: scoreboardItem.compareType,
        compareValue: scoreboardItem.filterValue,
        secondaryFilter: useSecondaryFilter,
        secondaryFilterBy: scoreboardItem.filterTypesec,
        secondaryCompare: scoreboardItem.compareTypesec,
        secondaryCompareValue: scoreboardItem.filterValuesec,
        filterLogic: scoreboardItem.filterLogic,
        companyTypeGroup: scoreboardItem.companygrouptype,
      });

      if (scoreboardItem.filterTypesec == null || scoreboardItem.filterTypesec == "")
      {
        this.scoreboardItemGroup.patchValue({
          secondaryFilterBy: this.secondaryFilterByOptions[0].value
        });
      }

      if (scoreboardItem.filterLogic == null || scoreboardItem.filterLogic == "") {
        this.scoreboardItemGroup.patchValue({
          filterLogic: this.filterLogicOptions[0].value
        });
      }

      if (scoreboardItem.compareTypesec == null || scoreboardItem.compareTypesec == "") {
        this.scoreboardItemGroup.patchValue({
          secondaryCompare: this.compareOptions[0].value
        });
      }

    } else {
      this.datagridItem = null;

      this.scoreboardItemGroup.patchValue({
        name: '',
        description: '',
        pointValue: 1,
        object: this.objectOptions[0].value,
        filterBy: this.filterByOptions[0].value,
        compare: this.compareOptions[0].value,
        compareValue: '',
        secondaryFilter: false,
        secondaryFilterBy: this.secondaryFilterByOptions[0].value,
        secondaryCompare: this.compareOptions[0].value,
        secondaryCompareValue: '',
        filterLogic: this.filterLogicOptions[0].value,
        companyTypeGroup: this.companyTypGroupOptions[0].value,
      });
    }
  }

  private setUpFilterBy(objectValue: string) {

    switch (objectValue) {
      case '':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'Service' && i.value !== 'SubType');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'SubType' && i.value !== 'Service');
        break;

      case 'Account':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'Service' && i.value !== 'SubType');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'SubType' && i.value !== 'Service');
        break;

      case 'Agreement':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'Service' && i.value !== 'Type');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'Service');
        break;

      case 'ConfigObject':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'Service' && i.value !== 'SubType');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'SubType' && i.value !== 'Service');
        break;

      case 'Contact':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'Service' && i.value !== 'SubType');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'SubType' && i.value !== 'Service');
        break;

      case 'Device':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'SubType');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'SubType');
        break;

      case 'Document':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'Service' && i.value !== 'SubType');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'SubType' && i.value !== 'Service');
        break;

      case 'Form':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'Service' && i.value !== 'SubType');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'SubType' && i.value !== 'Service');
        break;

      case 'KB':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'Service' && i.value !== 'Type');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'Service');
        break;

      case 'Network':
        this.filterByOptions = this.originalFilterByOptions.filter(i => i.value !== 'Service' && i.value !== 'SubType');
        this.secondaryFilterByOptions = this.originalSecondaryFilterByOptions.filter(i => i.value !== '' && i.value !== 'SubType' && i.value !== 'Service');
        break;

      default:
        break;
    }

    this.scoreboardItemGroup.patchValue({
      filterBy: this.filterByOptions[0].value,
      secondaryFilterBy: this.secondaryFilterByOptions[0].value
    });
  }

}

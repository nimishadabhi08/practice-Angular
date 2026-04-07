import { Component, OnInit, ViewEncapsulation, OnDestroy, ViewChild } from '@angular/core';
import { ConfigurationImportService } from './service/configuration-import.service';
import { finalize, takeUntil, map, flatMap } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { ConfigurationImportModel, FileRepository } from './models/configuration-import.model';
import { Subject, Subscription, timer, empty } from 'rxjs';
import { CreateRepositoryComponent } from './create-repository/create-repository.component';
import { ImportRulesModel, ImportRule, CompanyItem, ItemTypeItem } from './models/import-rules.model';
import { UntypedFormGroup, UntypedFormBuilder, Validators, AbstractControl } from '@angular/forms';
import { PrimeOption } from '../../../../shared/models/prime-option.model';
import { QueueModel, QueueListItem } from './models/queue.model';
import { LogsModel } from './models/logs.model';
import { ClausesComponent } from './clauses/clauses.component';
import { ClauseItem } from './models/clauses.model';
import { LoaderService } from '../../../../components/loader/loader.service';
import { SharedService } from '../../../../shared/shared.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-configuration-import',
  templateUrl: './configuration-import.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ConfigurationImportComponent implements OnInit, OnDestroy {
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  @ViewChild('createRepositoryModal', { static: true }) public createRepositoryModal: CreateRepositoryComponent;
  @ViewChild('clausesModal', { static: true }) public clausesModal: ClausesComponent;

  public configurationImportModel: ConfigurationImportModel;
  public importRulesModel: ImportRulesModel;
  public queueModel: QueueModel;
  public logsModel: LogsModel;

  public addRuleGroup: UntypedFormGroup;
  public itemTypeOptions: PrimeOption[];

  // Confirmation modal related variables
  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';
  private objectID: number;

  public addRuleBoxIsOpen: boolean;

  public isSearchItem: boolean = false;
  public isItemSearch: boolean = false;
  private actionsByElement = new Map<HTMLElement, Subscription>();
  public searchResult: any[] = [];

  selectedCompany: any;

  get ruleName(): AbstractControl { return this.addRuleGroup.get('ruleName'); }
  get item(): AbstractControl { return this.addRuleGroup.get('item'); }

  constructor(
    private _configurationImportService: ConfigurationImportService,
    private _toastr: ToastrService,
    private _fb: UntypedFormBuilder,
    private loader: LoaderService,
    private sharedService: SharedService,
    private translate : TranslateService
  ) {
    this.addRuleGroup = this._fb.group({
      ruleName: ['', [Validators.required, Validators.maxLength(50)]],
      ruleType: [''],
      import: [''],
      itemType: [''],
      item: [''],
      itemId: ['']
    });

    this.addRuleGroup.get('ruleType').valueChanges.pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(value => {
      if (value === '0') {
        this.addRuleGroup.get('item').setValidators(Validators.required);
        this.addRuleGroup.get('item').updateValueAndValidity();
      } else {
        this.addRuleGroup.get('item').clearValidators();
        this.addRuleGroup.get('item').updateValueAndValidity();
      }
    });

    this.getConfigurationImport();
  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  private getConfigurationImport() {
    this.loader.show();
    this._configurationImportService.getConfigurationImport().pipe(
      takeUntil(this._ngUnsubscribe),
      map(ci => {
        this.configurationImportModel = ci;
       // this.configurationImportModel.FileRepositories.FileRepositories.shift();
        this.sharedService.setAdminSettingsTitle(null, this.configurationImportModel.name);
      }),
      flatMap(() => this._configurationImportService.getImportRules()),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      this.importRulesModel = response;
      
      this.itemTypeOptions = [];
      this.importRulesModel.ItemType.Options[0].RadioOptions.forEach((item: ItemTypeItem) => {
        this.itemTypeOptions.push({
          label: item.ItemTypeName,
          value: item.ItemType
        });
      });

      this.addRuleGroup.patchValue({
        ruleType: this.importRulesModel.RuleType.Options[0].RadioOptions[0].Value,
        import: this.importRulesModel.Import.Options[0].RadioOptions[0].Value,
        itemType: this.itemTypeOptions[0].value
      });
    }, error => {
      this._toastr.error('Error while getting Configuration Import');
      throw error;
    });
  }

  private getImportRules() {
    this._configurationImportService.getImportRules().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.importRulesModel = response;
    }, error => {
      this._toastr.error('Error while getting Import Rules');
      throw error;
    });
  }

  public deleteFileRepository(item: FileRepository) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete File Repository ${item.Name}?`;
    this.confirmationMessageHeader = `Delete File Repository`;
    this.confirmationId = item.RepositoryID.toString();
    this.confirmationType = 'DeleteFileRepository';
    this.objectID = item.RepositoryID;
  }

  deleteImportRule(rule: ImportRule) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Import Rule ${rule.Name}?`;
    this.confirmationMessageHeader = `Delete Import Rule`;
    this.confirmationId = rule.ImportRuleID.toString();
    this.confirmationType = 'DeleteImportRule';
    this.objectID = rule.ImportRuleID;
  }

  public deleteFileFromQueue(item: QueueListItem) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete File ${item.FileName}?`;
    this.confirmationMessageHeader = `Delete File From Queue`;
    this.confirmationId = item.ImportFileFailedID.toString();
    this.confirmationType = 'DeleteFileFromQueue';
    this.objectID = item.ImportFileFailedID;
  }

  public deleteClause(item: ClauseItem) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Clause ${item.Type}?`;
    this.confirmationMessageHeader = `Delete Clause`;
    this.confirmationId = item.ClauseID.toString();
    this.confirmationType = 'DeleteClause';
    this.objectID = item.ClauseID;
  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'DeleteFileRepository': this.confirmDeleteFileRepository(id);
        break;

      case 'DeleteImportRule': this.confirmDeleteImportRule(id);
        break;

      case 'DeleteFileFromQueue': this.confirmDeleteFileFromQueue(id);
        break;

      case 'DeleteClause': this.confirmDeleteClause(id);
        break;
    }
  }

  private confirmDeleteFileRepository(id: string) {
    this._configurationImportService.deleteFileRepository(id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Status !== 'success') {
        this._toastr.error('Error while deleting File Repository');
      } else if (response && response.Status === 'success') {
        this.configurationImportModel.FileRepositories.FileRepositories =
          this.configurationImportModel.FileRepositories.FileRepositories.filter(i => i.RepositoryID !== Number(id));
        this._toastr.success('File Repository deleted successfully');
        this.closeConfirmation();
      }
    }, error => {
      this._toastr.error('Error while deleting File Repository');
      throw error;
    });
  }

  private confirmDeleteImportRule(id: string) {
    this._configurationImportService.deleteImportRule(id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Status !== 'success') {
        this._toastr.error('Error while deleting Import Rule');
      } else if (response && response.Status === 'success') {
        this.importRulesModel.RuleList = this.importRulesModel.RuleList.filter(i => i.ImportRuleID !== Number(id));
        this._toastr.success('Import Rule deleted successfully');
        this.closeConfirmation();
      }
    }, error => {
      this._toastr.error('Error while deleting Import Rule');
      throw error;
    });
  }

  private confirmDeleteFileFromQueue(id: string) {
    this._configurationImportService.deleteQueueFile(id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Status !== 'success') {
        this._toastr.error('Error while deleting File from Queue');
      } else if (response && response.Status === 'success') {
        this.queueModel.QueueList = this.queueModel.QueueList.filter(item => item.ImportFileFailedID !== Number(id));
        this._toastr.success('File deleted successfully');
        this.closeConfirmation();
      }
    }, error => {
      this._toastr.error('Error while deleting File from Queue');
      throw error;
    });
  }

  private confirmDeleteClause(id: string) {
    this._configurationImportService.deleteClause(id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Status !== 'success') {
        this._toastr.error('Error while deleting Clause');
      } else if (response && response.Status === 'success') {
        this.clausesModal.clausesModel.ClauseList = this.clausesModal.clausesModel.ClauseList.filter(item => item.ClauseID !== Number(id));
        this._toastr.success('Clause deleted successfully');
        this.closeConfirmation();
      }
    }, error => {
      this._toastr.error('Error while deleting Clause');
      throw error;
    });
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public useThisRepository(item: FileRepository) {
    this._configurationImportService.useThisRepository(item.RepositoryID).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success) {
        this._toastr.success(response.Message);
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while using Repository');
      throw error;
    });
  }

  public importConfigurations() {
    this._configurationImportService.importConfigurations().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success) {
        this._toastr.success(response.Message);
        const logsLink: HTMLElement = document.querySelector(`a[href="#tab-logs"]`);
        logsLink.click();
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while importing Configurations');
      throw error;
    });
  }

  public openCreateNewRepositoryModal() {
    this.createRepositoryModal.show(
      this.configurationImportModel.FileRepositories.Name,
      this.configurationImportModel.FileRepositories.Description,
      this.configurationImportModel.FileRepositories.Path,
      this.configurationImportModel.FileRepositories.FolderType,
      this.configurationImportModel.FileRepositories.AccessLevel,
      this.configurationImportModel.FileRepositories.Account);
  }

  public testRepository(event) {
    this._configurationImportService.testRepository(event).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success) {
        this._toastr.success(response.Message);
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while testing Repository');
      throw error;
    });
  }

  public createRepository(event) {
    this._configurationImportService.createRepository(event).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success) {
        this._toastr.success(response.Message);
        this.getConfigurationImport();
        this.createRepositoryModal.close();
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while creating Repository');
      throw error;
    });
  }

  public openAddRuleBox() {
    this.addRuleBoxIsOpen = true;
  }

  public closeAddRuleBox(value: boolean) {
    this.addRuleBoxIsOpen = !value;
  }

  public addRule() {
    if (this.addRuleGroup.invalid) {
      this.addRuleGroup.markAllAsTouched();
      this.addRuleGroup.updateValueAndValidity();
      return;
    }

    const data = {
      Data: {
        RuleName: this.addRuleGroup.value.ruleName,
        IsDynamic: this.addRuleGroup.value.ruleType === '1' ? true : false,
        ImportAsFile: this.addRuleGroup.value.import === '1' ? true : false,
        ClientID: this.selectedCompany && this.selectedCompany.clientId ? this.selectedCompany.clientId : '',
        ItemType: this.addRuleGroup.value.itemType,
        ItemID: this.addRuleGroup.value.ruleType === '1' ? '' : this.addRuleGroup.value.itemId
      }
    };

    this._configurationImportService.addImportRule(data).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success) {
        this._toastr.success(response.Message);
        this.getImportRules();
        this.ruleName.reset();
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while adding Import Rule');
      throw error;
    });
  }

  public getClauses(item: ImportRule) {
    this._configurationImportService.getClauses(item.ImportRuleID).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response) {
        this.clausesModal.show(item.Name, item.ImportRuleID, item.RuleType, response);
      }
    }, error => {
      this._toastr.error('Error while getting Clauses');
      throw error;
    });
  }

  public getQueue() {
    this._configurationImportService.getQueue().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.queueModel = response;
    }, error => {
      this._toastr.error('Error while getting Queue');
      throw error;
    });
  }

  public getLogs() {
    this._configurationImportService.getLogs().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.logsModel = response;
    }, error => {
      this._toastr.error('Error while getting Logs');
      throw error;
    });
  }

  public retryAllFiles() {
    this._configurationImportService.retryAllFilesInQueue().pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success) {
        this._toastr.success(response.Message);
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while Retry Importing All Files');
      throw error;
    });
  }

  public retryQueue(item: QueueListItem) {
    this._configurationImportService.retrySingleFileInQueue(item.ImportFileFailedID).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      if (response && response.Success) {
        this._toastr.success(response.Message);
      } else if (response && !response.Success) {
        this._toastr.error(response.Message);
      }
    }, error => {
      this._toastr.error('Error while Retry Importing File');
      throw error;
    });
  }

  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  public search(val) {
    this.isSearchItem = true;
    this._configurationImportService.itemSearch(val).subscribe(response => {
      if (response) {
        this.isSearchItem = false;
        this.searchResult = response;
      }
    });
  }

  selectItem(result) {
    console.log(result);
    this.addRuleGroup.patchValue({
      item: result.itemType + '-' + result.name,
      itemId: result.id
    });

    this.searchResult = [];
  }

  public addEditClause(event) {
    if (!event) {
      this._toastr.error('Error while saving Clause');
      console.log('The event cannot be null.');
      return;
    }

    const data = {
      Data: {
        RuleID: event.ruleId,
        ClauseID: event.clauseId ? event.clauseId : 0,
        ClauseType: event.form.type,
        ClauseCondition: event.form.condition,
        ClauseValue: event.form.value,
        ClauseValueType: event.form.valueType,
        IsRequired: event.form.required
      }
    };

    this.loader.show();
    this._configurationImportService.saveClause(data).pipe(
      takeUntil(this._ngUnsubscribe),
      map(response => {
        if (response && response.Success) {
          this._toastr.success(response.Message);
          return true;
        } else if (response && !response.Success) {
          this._toastr.error(response.Message);
        }
      }),
      flatMap((val) => {
        if (val) {
          return this._configurationImportService.getClauses(event.ruleId);
        }

        return empty();
      }),
      finalize(() => this.loader.hide())
    ).subscribe(response => {
      if (response && response.ClauseList) {
        this.clausesModal.addClauseGroup.reset();
        this.clausesModal.setUpInputs();
        this.clausesModal.clausesModel.ClauseList = response.ClauseList;
      }
    }, error => {
      this._toastr.error('Error while getting Clauses');
      throw error;
    });
  }

}

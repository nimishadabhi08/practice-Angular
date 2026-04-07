import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../../../../components/loader/loader.service';
import { KEYS } from '../../../../../services/keys';
import { LocalStoreManager } from '../../../../../services/local-store-manager.service';
import { Utilities } from '../../../../../services/utilities';
import { DirectionEnum } from '../../../../../shared/models/enums/direction.enum';
import { AddEditScoreboardItemComponent } from '../../scoreboard/add-edit-scoreboard-item/add-edit-scoreboard-item.component';
import { DatagridItem, ScoreboardModel } from '../../scoreboard/models/scoreboard.model';
import { ScoreboardService } from '../../scoreboard/service/scoreboard.service';
import { ScoreboardPostModel } from '../models/scoreboard-add.model';

@Component({
  selector: 'app-add-edit-scoreboard',
  templateUrl: './add-edit-scoreboard.component.html',
  styleUrls: ['./add-edit-scoreboard.component.scss']
})
export class AddEditScoreboardComponent implements OnInit {
  @ViewChild('addEditScoreboardModal', { static: true }) public modal: ModalDirective;
  @ViewChild('addEditScoreboardItemModal', { static: true }) public itemModal: AddEditScoreboardItemComponent;
  @Output() onUpdated = new EventEmitter<any>();
  current_user: any;
  directionEnum = DirectionEnum;

  isEdit: boolean;
  scoreboardId: string;

  scoreboardModel: ScoreboardModel;
  scoreboardItems: DatagridItem[];

  // Errors
  descriptionLengthError: boolean;

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  objectID: number;
  messageIsHTML: boolean;
  confirmationHeight: string = "";
  constructor(
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    private service: ScoreboardService,
    private utilities: Utilities,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
  }

  show(scoreboardId?: string): void {
    this.reset();

    if (scoreboardId) {
      this.scoreboardId = scoreboardId;
      this.isEdit = true;
      this.getScoreboard();
    }
    else {
      this.scoreboardModel = {} as ScoreboardModel;
      this.scoreboardItems = [];
    }

    this.modal.show();
  }

  public async getScoreboard() {
    try {
      this.scoreboardModel = await this.service.getScoreboard(this.scoreboardId).toPromise();
      this.scoreboardItems = this.scoreboardModel.datagrid;
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingScoreborarError'));
      throw error;
    }
  }

  public async getScoreboardItem() {
    try {
      const response = await this.service.getScoreboardItem(this.scoreboardId).toPromise();
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingFieldsError'));
      throw error;
    }
  }

  private reset() {
    this.isEdit = false;
    this.scoreboardId = null;
    const generalTabContent = document.getElementById('tab-General');
    const generalTab = document.getElementById('tabName-General');
    const scoreboardItemsTabContent = document.getElementById('tab-ScoreboardItems');
    const scoreboardItemsTab = document.getElementById('tabName-ScoreboardItems');
    if (generalTabContent && generalTab && scoreboardItemsTabContent && scoreboardItemsTab) {
      generalTabContent.className = 'tab-pane show active';
      generalTab.className = 'nav-link active';
      scoreboardItemsTabContent.className = 'tab-pane';
      scoreboardItemsTab.className = 'nav-link';
    }
  }

  public async onSubmit(closeModal: boolean) {
    try {
      const data: ScoreboardPostModel = {
        Data: {
          ScoreboardID: this.scoreboardId ? this.scoreboardId : '0',
          ScoreboardName: this.scoreboardModel.name,
          Description: this.scoreboardModel.description
        }
      };

      const response = await this.service.addEditScoreboard(data).toPromise();

      if (response.Success === true) {
        this.isEdit = true;

        if (response.ScoreboardID && this.scoreboardId !== response.ScoreboardID) {
          this.scoreboardId = response.ScoreboardID;
          this.getScoreboard();
        }

        this.toastr.success(response.Message);
        this.onUpdated.emit();

        if (closeModal) {
          this.close();
        }
      } else if (response.Success === false) {
        this.toastr.error(response.Error);
      } else {
        this.toastr.error(this.translate.instant('langSaveScoreboardError'));
      }


    } catch (error) {
      if (error.message === 'templateNameError') {
        this.toastr.error(this.translate.instant('langEnterScoreName'));
      } else {
        this.toastr.error(this.translate.instant('langSaveScoreboardError'));
      }

      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  public close() {
    this.modal.hide();
  }

  public saveAndClose() {
    this.onSubmit(true);
  }

  public addScoreboardItem() {
    this.itemModal.show(
      this.scoreboardModel.ScoreBoardFileterDetails,
      this.scoreboardModel.ScoreBoardSecondaryFileterDetails,
      null,
      null,
      this.scoreboardModel.CompanyTypeGroup,
      parseInt(this.scoreboardId)
    );
  }

  public deleteScoreboardItem(field) {
    this.isConfirmation = true;
    this.confirmationMessage = `
      <p class="text-center">Are you sure you want to delete Field ${field.Description.Description}?</p>
      <p class="text-center font-weight-bold">WARNING: All stored data associated with this field will be deleted from the Portal</p>`;
    this.confirmationMessageHeader = `Delete Field`;
    this.confirmationId = field.QueryID.toString();
    this.confirmationType = 'DeleteField';
    this.objectID = Number(field.QueryID);
    this.messageIsHTML = true;
    this.confirmationHeight = "auto";
  }

  private async confirmDeleteScoreboardItem(id: number, val?) {
    try {
      if (id) {

        const obj = {
          Data: {
            QueryId: id,
          }
        }

        const deleteFieldresponse = await this.service.deleteScoreboardItem(obj).toPromise();

        if (deleteFieldresponse.Success === true || deleteFieldresponse.Status === 'success') {
          var scoreItemIndex = this.scoreboardItems.findIndex((obj) => obj.QueryID == id);
          this.scoreboardItems.splice(scoreItemIndex, 1);
          this.toastr.success(deleteFieldresponse.Message);
          // this.scoreboardItems.forEach((section: ScoreboardItem) => {
          //   // section.Fields = section.Fields.filter((field: Field) => field.FieldID !== Number(id));
          // });
        } else {
          this.toastr.error(this.translate.instant('langDeleteFieldError'));
        }

      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langDeleteFieldError'));
      throw error;
    } finally {
      this.closeConfirmation();
    }
  }

  async editScoreboardItemConfirm(field) {
    // await this.confirmDeleteField(field.FieldID.toString(), true)
    await this.getScoreboard();
    // this.addEditFieldModal.close();
  }

  confirmationEvent(id: number) {
    switch (this.confirmationType) {
      case 'DeleteField': this.confirmDeleteScoreboardItem(id);
        break;
      case 'DeleteFieldOption': this.confirmDeleteScoreboardItem(id);
        break;
    }
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  public async movePosition(item: DatagridItem, direction: DirectionEnum) {
    if (direction === DirectionEnum.Previous
      && this.scoreboardModel.datagrid[0].QueryID === item.QueryID) {
      return;
    } else if (direction === DirectionEnum.Next
      && this.scoreboardModel.datagrid[this.scoreboardModel.datagrid.length - 1].QueryID === item.QueryID) {
      return;
    }

    const currentPosition: number =
      this.utilities.getElementPositionInArray(this.scoreboardModel.datagrid, 'QueryID', item.QueryID) + 1;
    const desiredPosition: number = direction === DirectionEnum.Previous ? currentPosition - 1 : currentPosition + 1;

    const data = {
      Data: {
        QueryID: item.QueryID,
        Scoreboard: item.Description.ScoreBoardID,
        OrderNumber: desiredPosition
      }
    };

    this.service.updateScoreboardItemOrder(data).subscribe(response => {
      if (response && response.Success === true) {
        this.toastr.success(response.Message);
        this.getScoreboard();
      } else if (response && response.Success === false) {
        this.toastr.error(response.Message);
      }
    }, error => {
      this.toastr.error(this.translate.instant('langChangingOrderError'));
      throw error;
    });
  }

  private getEditOrderData(templateId: number, sectionId: number, desiredPosition: number) {
    return {
      Data: {
        TemplateID: templateId,
        SectionID: sectionId,
        OrderNumber: desiredPosition
      }
    };
  }

  private recalculateScoreboardItemOrders(): void {
    // for (let i = 0; i < this.sectionsModel.Sections.length; i++) {
    //   const element = this.sectionsModel.Sections[i];
    //   element.OrderNumber = i + 1;
    // }
  }

  public editScoreboardItem(item) {
    this.service.getScoreboardItem(item.QueryID.toString()).subscribe(scoreboardItem => {
      this.itemModal.show(
        this.scoreboardModel.ScoreBoardFileterDetails,
        this.scoreboardModel.ScoreBoardSecondaryFileterDetails,
        item,
        scoreboardItem,
        this.scoreboardModel.CompanyTypeGroup);
    }, error => {
      this.toastr.error(this.translate.instant('langGettingScoreItemError'));
      throw error;
    });
  }

  public saveScoreboardItem(event: any) {
    var companyTypeGroup = "";

    if (event.form.companyTypeGroup != "0")
      companyTypeGroup = event.form.companyTypeGroup;

    const data = {
      Data: {
        Method: event.method,
        QueryID: event.queryId,
        QueryName: event.form.name,
        Description: event.form.description,
        ScoreboardID: event.scoreboardId,
        ObjectType: event.form.object,
        FilterType: event.form.filterBy,
        FilterValue: event.form.compareValue,
        CompareType: event.form.compare,
        FilterTypeSec: event.form.secondaryFilterBy,
        FilterValueSec: event.form.secondaryCompareValue,
        FilterLogic: event.form.filterLogic,
        CompareTypeSec: event.form.secondaryCompare,
        PointValue: event.form.pointValue,
        UseSecondaryFilter: event.form.secondaryFilter ? event.form.secondaryFilter : '',
        CompanyTypeGroup: companyTypeGroup
      }
    };

    this.service.saveScoreboardItem(data).subscribe(response => {
      if (response && response.Success === true) {
        this.toastr.success(response.Message);
        this.getScoreboard();
        this.itemModal.close();
      } else if (response && response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langSaveScoreItemError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langSaveScoreItemError'));
      throw error;
    });
  }

  public onDeleteFieldOption(data: any) {
    this.isConfirmation = true;
    this.confirmationMessage = `
      Are you sure you want to delete Field Option ${data.Value}? 
      The deletion will take effect immediately. 
      We will also delete it from all existing filled templates that contain that value.
    `;
    this.confirmationMessageHeader = `Delete Field Option`;
    this.confirmationId = data.Value;
    this.confirmationType = 'DeleteFieldOption';
    this.messageIsHTML = false;
    this.confirmationHeight = "";
  }

  public onEditScoreboardItem(event): void {
    this.loader.show();

    // const data = {
    //   ItemType: 'Template',
    //   Data: {
    //     FieldID: event.fieldId,
    //     OldValue: option.OriginalOption,
    //     NewValue: option.Option
    //   }
    // };

    // this.service.editFieldOption(data).pipe(
    //   finalize(() => this.loader.hide())
    // ).subscribe(response => {
    //   if (response.Success === true || response.Success === false) {
    //     this.toastr.success(response.Message);
    //     this.addEditFieldModal.addEditFieldModel.Options = 
    //       this.addEditFieldModal.addEditFieldModel.Options.map(o => {
    //         if (o.OriginalOption === option.OriginalOption) {
    //           o.OriginalOption = o.Option;
    //           o.Option = o.Option;
    //           o.IsEdit = false;
    //         }

    //         return o;
    //     });
    //   }
    // }, error => {
    //   this.toastr.error('Error while editing Field Option');
    //   throw error;
    // });

  }

}

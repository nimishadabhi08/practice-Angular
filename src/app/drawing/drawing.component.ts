import {
  Component,
  OnInit, ViewEncapsulation, ViewChild, OnDestroy, AfterViewChecked, Output, EventEmitter, Input
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import 'bootstrap/dist/js/bootstrap.bundle';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { SharedService } from '../shared/shared.service';
import { KEYS } from '../services/keys';
import { Subscription } from 'rxjs';
import * as CryptoJS from 'crypto-js';
import { LoaderService } from '../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import * as Drawing from '../shared/drawing/drawing.component';


declare let moment: any;
declare let jQuery: any;

@Component({
  selector: 'app-drawing-page',
  styleUrls: ['./drawing.style.scss'],
  templateUrl: './drawing.template.html',
  encapsulation: ViewEncapsulation.None
})

export class DrawingComponent implements OnInit {

  private paramsSub: Subscription;

  loading: boolean = false;
  itemType: string;
  itemId: string;
  displayType: string = "view";

  current_user: any;

  selectedDrawing: any;
  drawingId: number;
  fieldId: number;
  field: any;
  templateId: any;
  isRevision: boolean = false;

  type: string = "Object";

  @ViewChild('drawing') drawing: Drawing.DrawingComponent;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    protected sharedService: SharedService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.paramsSub = route.params.subscribe(params => {
      this.paramsSub = this.route.queryParams
        .subscribe(queryParams => {
          
          if (queryParams.displaytype) {
            this.displayType = queryParams.displaytype;
          }
          else {
            this.displayType = "view";
          }

          if (!this.current_user.addpermissions)
            this.displayType = "view";

          if (queryParams.revision)
            this.isRevision = queryParams.revision;

          if (queryParams.type) {
            this.type = queryParams.type
          }

          if (queryParams.templateid && queryParams.itemid && queryParams.itemtype) {
            this.type = "Template";
          }

          if (this.type == "Object") {
            this.drawingId = params['id'] ? this.getDrawingID(params['id']) : 0;
            if (this.isRevision)
              this.displayRevision();
            else
              this.displayDrawing();
          }
          else {
            this.fieldId = params['id'] ? this.getDrawingID(params['id']) : 0;
            // Find field from the template

            if (queryParams.templateid && queryParams.itemid && queryParams.itemtype) {
              this.itemId = queryParams.itemid;
              this.itemType = queryParams.itemtype;
              this.templateId = queryParams.templateid;
              var localStorageFieldId = 'field_' + this.templateId + "_" + this.itemType + "_" + this.itemId + "_" + this.fieldId;
              const field = localStorage.getItem(localStorageFieldId) != '' ? JSON.parse(localStorage.getItem(localStorageFieldId)) : undefined;
              if (field)
                this.field = field;
            }
          }

          
        });
    });

  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  ngOnInit(): void {
    jQuery("body").css("zoom", "100%");
  }

  updateDrawing(drawing) {
    
    this.loader.show();
    if (this.type == "Object") {
      this.selectedDrawing.Drawing = drawing.xml;
      this.sharedService.updateDrawing(this.selectedDrawing.DrawingId, "Drawing", this.selectedDrawing.Drawing).subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Save == 'Success') {
            this.toastr.success(this.translate.instant('langDrawingUpdated'));
            this.drawing.clearDraft();
          } else if (response.Save == 'Failed') {
            this.toastr.error(this.translate.instant('langDrawingUpdationFailed'));
          }
        }
      }, error => {
        this.loader.hide();
        console.log('error', error);
        this.toastr.error(this.translate.instant('langDrawingUpdationFailed'));
      });
    }
    else {
      const body = new URLSearchParams();
      body.set('field' + this.fieldId, drawing.xml);

      this.sharedService.saveTemplateDrawing(this.itemType, this.itemId, body).subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Save == 'Success') {
            this.field.value = drawing.xml;
            this.field.FieldValue = drawing.xml;
            var localStorageFieldId = 'field_' + this.templateId + "_" + this.itemType + "_" + this.itemId + "_" + this.fieldId;
            localStorage.setItem(localStorageFieldId, JSON.stringify(this.field));

            this.toastr.success(this.translate.instant('langDrawingUpdated'));
            
          } else if (response.Save == 'Failed') {
            this.toastr.error(this.translate.instant('langDrawingUpdationFailed'));
          }
        }
      }, error => {
        this.loader.hide();
        console.log('error', error);
        this.toastr.error(this.translate.instant('langDrawingUpdationFailed'));
      });
    }
  }

  onDrawingChange(drawing) {
    this.selectedDrawing.Drawing = drawing.xml;
  }

  displayRevision() {
    this.loader.show();
    this.sharedService.getDrawingRevisionByRevisionID(
      this.drawingId
    ).subscribe(response => {
      this.loader.hide();
      if (response) {
        this.itemId = response.ItemID;
        this.selectedDrawing = response;
      }
      else {
        this.toastr.error(this.translate.instant('langGettingRevisionDrawingError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingRevisionDrawingError'));
      this.loader.hide();
    });
  }

  displayDrawing() {
    this.loader.show();
    this.sharedService.getDrawing(
      this.drawingId
    ).subscribe(response => {
      this.loader.hide();
      if (response) {
        console.log(response);
        this.itemId = response.ItemID;
        this.selectedDrawing = response;
      }
      else {
        this.toastr.error(this.translate.instant('langGettingDrawingError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingDrawingError'));
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getDrawingID(id) {
    var result = atob(id).toString().split("_");
    if (result.length > 0)
      return Number(result[0]);
    return 0;
  }
}

import {
  Component,
  OnInit, ViewEncapsulation, ViewChild, OnDestroy, AfterViewChecked, Output, EventEmitter, Input,
  ElementRef,
  NgZone
} from '@angular/core';
import { Utilities } from './../../services/utilities';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../shared/shared.service';
import 'bootstrap/dist/js/bootstrap.bundle';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { interval, Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';

declare let moment: any;

@Component({
  selector: 'app-object-drawings',
  styleUrls: ['../../portal/portal.style.scss'],
  templateUrl: './object-drawings.template.html',
  encapsulation: ViewEncapsulation.None
})
export class ObjectDrawingsComponent implements OnInit {

  loading: boolean = false;
  @Input() itemType: string;
  @Input() itemId: string;
  @Input() displayType: string;
  @Input() public dateFormatForMoment: string;

  current_user: any;

  drawingValue: any;
  diagramName: string = '';
  diagramDescription: string = '';
  isAdd: boolean = false;
  isShowDeleted: boolean = false;

  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';

  selectedDrawing: any;
  drawingRevisionss: [];

  moment = moment;

  viewURL = "";

  @ViewChild('diagramModal', { static: true }) diagramModal: ModalDirective;
  @ViewChild('drawingRevisionssModal', { static: true }) drawingRevisionssModal: ModalDirective;
  @ViewChild('designIframe') designIframe!: ElementRef<HTMLIFrameElement>;
  private subscription: Subscription;

  private resizeSubject = new Subject<void>();
  private mutationObserver: MutationObserver | null = null;
  private lastHeight = 0;
  extraPadding = 100; 
  initialHeight = 500;

  constructor(
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    protected sharedService: SharedService,
    protected utilities: Utilities,
    private translate: TranslateService,
    private loader: LoaderService,
    private ngZone: NgZone
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.resizeSubject.subscribe(() => this.adjustIframeHeight());
  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  ngOnInit(): void {
    this.subscription = interval(2000) 
      .subscribe(() => {
        this.getDrawingIfUpdate();
      });
    this.getDiagrams();
  }


  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe(); 
    }
  }

  getDiagrams() {
    this.sharedService.getDrawings(
      this.itemType, this.itemId
    ).subscribe(response => {
      if (response) {
        this.loader.hide();
        this.drawingValue = response;

        if (this.drawingValue.length == 1) {
          if (["localhost", "127.0.0.1", ""].includes(window.location.hostname)) {
            this.viewURL = "/draw_drawing/" + this.getDrawingLink(this.drawingValue[0].DrawingId) + "?displaytype=view";
          }
          else {
            this.viewURL = "/v4/draw_drawing/" + this.getDrawingLink(this.drawingValue[0].DrawingId) + "?displaytype=view";
          }
        }
      }
      else {
        this.toastr.error(this.translate.instant('langGetDiagramsError'));
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  add() {
    this.reset();
    this.isAdd = true;
  }

  close() {
    this.isAdd = !this.isAdd;
  }

  reset() {
    this.diagramName = "";
    this.diagramDescription = "";
  }

  addNewDiagram() {
    if (this.diagramName == "")
      this.toastr.error(this.translate.instant('langPleaseProvideDiagramName'));
    else {
      const body: any = new URLSearchParams();
      body.set('Name', this.diagramName);
      body.set('Description', this.diagramDescription);
      body.set('DrawingID', 0);

      this.sharedService
        .saveDrawing(this.itemType, this.itemId, body).subscribe(response => {
          if (response) {
            this.loader.hide();
            this.toastr.success(this.translate.instant('langDrawingSaveSuccess'));
            this.isAdd = false;
            this.reset();
            this.drawingValue = response;
          }
        }, error => {
          this.loader.hide();
          this.toastr.error(error, null, { positionClass: 'toast-top-left' });
          throw error;
        });
    }
  }

  deleteDrawing(drawing) {
    this.isConfirmation = true;
    this.confirmationMessage = this.translate.instant('langDeleteDiagramConfirmation');
    this.confirmationMessageHeader = this.translate.instant('langDeleteDiagram');
    this.confirmationId = drawing.DrawingId;
    this.confirmationType = 'Drawing';
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Drawing': this.confirmDeleteDrawing(val); break;
    }
  }

  confirmDeleteDrawing(val: number) {
    if (val) {
      this.loader.show();
      this.sharedService.deleteDrawing(val).subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Status == true) {
            this.drawingValue = this.drawingValue.filter(x => x.DrawingId != val);
            this.toastr.success(this.translate.instant('langDrawingDeleteSuccess'));
          } else {
            this.toastr.error(response.Message);
          }

          this.closeConfirmation();
        }
        else {
          this.toastr.error(this.translate.instant('langDrawingDeleteFailed'));
        }
      }, error => {
        this.toastr.error(error);
      });
    } else {
      this.loader.hide();
      this.closeConfirmation();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  closeRevisionModal() {
    this.selectedDrawing = null;
    this.drawingRevisionssModal.hide();
  }

  displayRevisions(drawing) {
    this.loader.show();
    this.sharedService.getDrawingRevisions(
      drawing.DrawingId
    ).subscribe(response => {
      this.loader.hide();
      if (response) {
        this.selectedDrawing = drawing;
        this.drawingRevisionss = response;
        this.drawingRevisionssModal.show();
      }
      else {
        this.toastr.error(this.translate.instant('langGettingRevisionDiagramError'));
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getDrawingLink(DrawingID) {
    var id = DrawingID + "_" + Math.random();
    return btoa(id);
  }

  updateDrawing(field, drawing) {
    //this.loader.show();
    let value;
    if (field == 'DiagramName')
      value = drawing.Name;
    else
      value = drawing.Description;

    this.sharedService.updateDrawing(drawing.DrawingId, field, value).subscribe(response => {
      //this.loader.hide();
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langDrawingUpdated'));
        } else if (response.Save == 'Failed') {
          this.toastr.error(this.translate.instant('langDrawingUpdationFailed'));
        }
      }
    }, error => {
      //this.loader.hide();
      console.log('error', error);
      this.toastr.error(this.translate.instant('langDrawingUpdationFailed'));
    });

  }

  getviewURL(drawing) {
    return "/v4/draw_drawing/" + this.getDrawingLink(drawing.DrawingId) + "?displaytype=view";
  }

  getDrawingIfUpdate() {
    var isDrawingSave = localStorage.getItem('DrawingSave');
    if (isDrawingSave && isDrawingSave == 'true' && $('#tabDetail-Drawings').hasClass('active')) {
      localStorage.removeItem('DrawingSave');
      this.getDiagrams();
    }
  }

  private resetHeight() {
    if (this.designIframe?.nativeElement) {
      this.designIframe.nativeElement.style.height = `${this.initialHeight}px`;
    }
  }

  onIframeLoad() {
      if (this.designIframe?.nativeElement) {
        this.resetHeight()
        setTimeout(() => {
          this.setupIframeObservers();
        }, 100);
    }
  }

  private setupIframeObservers() {
    if (!this.designIframe?.nativeElement) return;

    const iframe = this.designIframe.nativeElement;
    const iframeWindow = iframe.contentWindow;
    if (!iframeWindow) return;

    this.ngZone.runOutsideAngular(() => {
      // Clean up existing observer before setting up a new one
      this.cleanupObservers();

      // Setup MutationObserver
      this.mutationObserver = new MutationObserver(() => {
        this.resizeSubject.next()
      });
      this.mutationObserver.observe(iframeWindow.document.body, {
        attributes: true,
        childList: true,
        subtree: true
      });

      // Initial height adjustment
      this.adjustIframeHeight();
    });
  }

  private adjustIframeHeight() {
    if (!this.designIframe?.nativeElement) return;

    const iframe = this.designIframe.nativeElement;
    const iframeWindow = iframe.contentWindow;
    if (!iframeWindow) return;

    const newHeight = iframeWindow.document.body.scrollHeight + this.extraPadding;

    // Only update if the height has changed significantly
    if (Math.abs(newHeight - this.lastHeight) > 50) {
      this.lastHeight = newHeight;
      iframe.style.height = `${newHeight}px`;
    }
  }

  private cleanupObservers() {
    if (this.mutationObserver) {
      this.mutationObserver.disconnect();
      this.mutationObserver = null;
    }
  }

}

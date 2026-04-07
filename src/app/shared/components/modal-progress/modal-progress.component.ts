import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { BsModalService, ModalDirective } from 'ngx-bootstrap/modal';
import { ModalsService } from '../../../core/services/modals/modals.service';

@Component({
  selector: 'app-modal-progress',
  templateUrl: './modal-progress.component.html',
  styleUrls: ['./modal-progress.component.scss']
})
export class ModalProgressComponent implements OnInit {
  @ViewChild('progressBarModal', { static: true }) public modal: ModalDirective;
  @Input() max: number;
  @Input() progress: number;
  @Input() description: string;
  @Input() title: string;
  @Input() cancelable: boolean = false;
  @Input() type: 'success' | 'info' | 'warning' | 'danger' = 'info';
  @Input() striped: boolean = true;
  @Input() animate: boolean = true;
  @Input() showPercentage: boolean = true;
  @Input() showCancelButton: boolean = true;

  // Button cancellation content
  @Input() cancelTitle: string;
  @Input() cancelText: string;
  @Input() cancelButton: string;

  @Output() cancel = new EventEmitter();

  config = {
    backdrop: true,
    ignoreBackdropClick: true,
    keyboard: false,
  };

  constructor(
    public bsModal: BsModalService,
    private modals: ModalsService,
  ) { }

  ngOnInit() {
  }

  public show(overrideConfig: any = {}): void {
    this.modal.config = { ...this.config, ...overrideConfig };
    this.modal.show();
  }

  public async close(shouldConfirm: boolean = true) {
    if (shouldConfirm && shouldConfirm === true) {
      const { result: response } = await this.modals.enqueue({
        title: this.cancelTitle,
        text: this.cancelText,
        icon: 'warning',
        confirmButtonText: this.cancelButton
      }).toPromise();
      if (response.isConfirmed) {
        this.cancel.emit();
        this.modal.hide();
      }
    }
    else {
      this.modal.hide();
    }
  }

  get percentage() {
    if (this.max && this.progress && this.max > 0) {
      return Math.round((this.progress / this.max) * 100);
    }
    else {
      return 0;
    }
  }
}
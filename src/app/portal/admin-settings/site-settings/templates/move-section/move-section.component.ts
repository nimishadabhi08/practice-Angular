import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { PrimeOption } from '../../../../../shared/models/prime-option.model';

@Component({
  selector: 'move-section',
  templateUrl: './move-section.component.html',
  styleUrls: ['./move-section.component.scss']
})
export class MoveSectionComponent implements OnInit {
  @ViewChild('modal', { static: true }) modal: ModalDirective;
  @Output() moveEvent: EventEmitter<any> = new EventEmitter<any>();
  private _sectionId: number;
  private _templateIdFrom: number;
  public sectionName: string;
  public templateOptions: PrimeOption[] = [];
  public templateIdTo: string;

  constructor() { }

  ngOnInit() {
  }

  public close(): void {
    this.modal.hide();
  }

  public show(sectionId: number, sectionName: string, templateIdFrom: number, templateOptions: PrimeOption[]): void {
    this._sectionId = sectionId;
    this.sectionName = sectionName;
    this._templateIdFrom = templateIdFrom;
    this.templateOptions = templateOptions;
    this.templateIdTo = templateOptions[0].value;
    this.modal.show();
  }

  public move(): void {
    this.moveEvent.emit({
      SectionIDMove: this._sectionId,
      TemplateIDFrom: this._templateIdFrom,
      TemplateIDTo: this.templateIdTo
    });
  }

}

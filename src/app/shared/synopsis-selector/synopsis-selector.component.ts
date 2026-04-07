import { Component, EventEmitter, OnInit, Output, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { SynopsisSelection } from '../models/synopsis-selection.model';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
import { Utilities } from '../../services/utilities';

@Component({
  selector: 'synopsis-selector',
  templateUrl: './synopsis-selector.component.html',
  styleUrls: ['./synopsis-selector.component.scss']
})
export class SynopsisSelectorComponent implements OnInit {
  @ViewChild('modal', { static: true }) modal: ModalDirective;
  @Output() selectSynopsisEvent: EventEmitter<any> = new EventEmitter<any>();
  public form: UntypedFormGroup;

  constructor(
    private _fb: UntypedFormBuilder,
    private _storageManager: LocalStoreManager,
    private _utilities: Utilities
  ) { 
    this.form = this._fb.group({
      gCompanies: [true],
      gAccounts: [true],      
      gAgreements: [true],      
      gContacts: [true],
      gDevices: [true],
      gDocuments: [true],
      gConfigurations: [true],      
      gSites: [true],
      gFacilities: [true],
      gIpnetworks: [true],
      gEstimatedUsers: [false],
      gCabinets: [false],
      accounts: [false],
      agreements: [false],
      contacts: [false],
      devices: [true],
      services: [true],
      documents: [false],
      configurations: [false],      
      kbs: [false],
      displayCounts: [false]
    });    
  }

  private setUpExistingSelection(clientId): void {
    const key = this._utilities.getSynopsisSelectorKeyByClientId(clientId);
    const selection = this._storageManager.getDataObject<SynopsisSelection>(key);
    if (selection) {
      this.form.patchValue({
        gCompanies: selection.gCompanies,
        gAccounts: selection.gAccounts,
        gAgreements: selection.gAgreements,
        gContacts: selection.gContacts,
        gDevices: selection.gDevices,
        gDocuments: selection.gDocuments,
        gConfigurations: selection.gConfigurations,
        gSites: selection.gSites,
        gFacilities: selection.gFacilities,
        gIpnetworks: selection.gIpnetworks,
        gCabinets: selection.gCabinets,
        accounts: selection.accounts,
        agreements: selection.agreements,
        contacts: selection.contacts,
        devices: selection.devices,
        services: selection.services,
        documents: selection.documents,
        configurations: selection.configurations,
        kbs: selection.kbs,
        displayCounts: selection.displayCounts,
        gEstimatedUsers: selection.gEstimatedUsers,
      });
    }
  }

  ngOnInit() {
  }

  public show(clientId): void {
    this.setUpExistingSelection(clientId);
    this.modal.show();
  }

  public close(): void {
    this.modal.hide();
  }

  public save(): void {
    this.selectSynopsisEvent.emit(this.form.value);
  }

}

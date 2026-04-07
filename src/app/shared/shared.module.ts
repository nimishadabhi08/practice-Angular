import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoaderComponent } from './loader/loader.component';
import { BsModalRef, ModalModule, } from 'ngx-bootstrap/modal';
import { DialogModule } from 'primeng/dialog';
import { AccordionModule } from 'primeng/accordion';
import { ConfirmationComponent } from './confirmation/confirmation.component';
import { CopyToClipboardModal } from './copy-to-clipboard-modal/copy-to-clipboard-modal';
import { CustomTemplateComponent } from './custom-template/custom-template.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NKDatetimeModule } from '../components/ng2-datetime/ng2-datetime';
import { EditKeysModalComponent } from './custom-template/edit-keys/edit-keys.component';
import { FileUploadModule } from 'primeng/fileupload';
import { ListFilesModalComponent } from './list-files/list-files.component';
import { EditFileComponent } from './list-files/edit-file/edit-file.component';
import { AddCredentialComponent } from './add-edit-credentials/add-edit-credentials.component';
import { ConfirmActiveComponent } from './list-files/confim-active-inactive/confim-active-inactive.component';
import { ShareCredentialComponent } from './share-credentials/share-credentials.component';
import { SharedService } from './shared.service';
import { AddFilesModalComponent } from './add-files/add-files.component';
import { DropdownModule } from 'primeng/dropdown';
import { ConfirmStatusComponent } from './confim-status/confim-status.component';
import { AccessListModalComponent } from './access-list/access-list.component';
import { PWDAccessListModalComponent } from './pwd-access-list/pwd-access-list.component';
import { PWDChangeListModalComponent } from './pwd-change-list/pwd-change-list.component';
import { DeleteObjectModalComponent } from './delete-object/delete-object.component';
import { GalleryComponent } from '../portal/gallery/gallery.component';
import { CustomizerComponent } from './customizer/customizer.component';
import { PerfectScrollbarModule } from 'ngx-perfect-scrollbar';
import { PERFECT_SCROLLBAR_CONFIG } from 'ngx-perfect-scrollbar';
import { PerfectScrollbarConfigInterface } from 'ngx-perfect-scrollbar';
import { IframeModalomponent } from './iframe-modal/iframe-modal.component';
import { PersonalKeyComponent } from './personal-key/personal-key.component';
import { MoveObjectsComponent } from './move-objects/move-objects.component';
import { GeneratePasswordComponent } from './generate-password/generate-password.component';
const DEFAULT_PERFECT_SCROLLBAR_CONFIG: PerfectScrollbarConfigInterface = {
  wheelPropagation: true,
};
import { PrintListModalComponent } from './print-list/print-list.component';
import { FileDropComponent } from './components/file-drop/file-drop.component';
import { SelectCompanyComponent } from './components/select-company/select-company.component';
import { RelationshipTableComponent } from './relationship-table/relationship-table.component';
import { EditSectionComponent } from './edit-section/edit-section.component';
import { PortalDetailsOptionsComponent } from './components/portal-details-options/portal-details-options.component';
import { ChangesComponent } from './changes/changes.component';
import { AddAddressComponent } from './add-address/add-address.component';
import { FileListItemComponent } from './file-list-item/file-list-item.component';
import { FilesTableComponent } from './files-table/files-table.component';
import { SafeHtmlPipe } from './../pipe/safehtml/safe-html';
import { EditNoteComponent } from './edit-note/edit-note.component';
import { FroalaEditorModule, FroalaViewModule } from 'angular-froala-wysiwyg';
import { MatSelectModule } from '@angular/material/select'
import { FullscreenOverlayContainer, OverlayContainer } from '@angular/cdk/overlay';
import { MatInputModule } from '@angular/material/input';
import { OverlayModule } from '@angular/cdk/overlay';
import { CriticalObjectsComponent } from './critical-objects/critical-objects.component';
import { AddEditCriticalObjectComponent } from './critical-objects/add-edit-critical-object/add-edit-critical-object.component';
import { InputSwitchModule } from 'primeng/inputswitch';
import { InteractionViewComponent } from './interaction-view/interaction-view.component';
import { InteractionEditComponent } from './interaction-edit/interaction-edit.component';
import { BreadcrumbComponent } from './breadcrumb/breadcrumb.component';
import { RouterModule } from '@angular/router';
import { ConnectwiseViewComponent } from './connectwise-view/connectwise-view.component';
import { TranslateModule, TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AdditionalCredentialComponent } from './additional-credentials/additional-credentials.component';
import { AddObjectFieldComponent } from './add-object-field/add-object-field.component';
import { AccessDeniedComponent } from './access-denied/access-denied.component';
import { TableModule } from 'primeng/table';
import { PaginatorModule } from 'primeng/paginator';
import { FileOpenSelectionComponent } from './file-open-selection/file-open-selection.component';
import { DisplayPasswordsUnmaskedComponent } from './display-passwords-unmasked/display-passwords-unmasked.component';
import { OnlyNumberPipe } from './pipes/onlynumber.pipe';
import { SynopsisSelectorComponent } from './synopsis-selector/synopsis-selector.component';
import { AddRelationshipComponent } from './add-relationship/add-relationship.component';
import { CheckboxModule } from 'primeng/checkbox';
import { CreatedModifiedFooterComponent } from './created-modified-footer/created-modified-footer.component';
import { ErrorStatusComponent } from './error-status/error-status.component';
import { EditObjectFileComponent } from './edit-object-file/edit-object-file.component';
import { BsDropdownModule } from 'ngx-bootstrap/dropdown';
import { TooltipModule } from 'ngx-bootstrap/tooltip';
import { PopoverModule } from 'ngx-bootstrap/popover';
import { MobileTabSelectorComponent } from './mobile-tab-selector/mobile-tab-selector.component';
import { MatMenuModule } from '@angular/material/menu';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { PipesModule } from '../feature-modules/pipes/pipes.module';
import { MiniSearchBarComponent } from './mini-search-bar/mini-search-bar.component';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { StarRatingComponent } from './star-rating/star-rating.component';
import { SafeUrlPipe } from './pipes/safe-url.pipe';
import { SheetComponent } from './sheet/sheet.component';
import { ObjectSheetsComponent } from './object-sheets/object-sheets.component';
import { VmListingComponent } from '../portal/devices/vm-listing/vm-listing.component';
import { VmDetailsModal } from './vm-details-modal/vm-details-modal.component';
import { AddNewOptionComponent } from './custom-template/add-new-option/add-new-option.component';

import { CredentialsTabComponent } from './tabs/credentials-tab/credentials-tab.component';
import { CredentialsViewTabComponent } from './tabs/credentials-view-tab/credentials-view-tab.component';
import { RenameCredentialTypeComponent } from './rename-credential-type/rename-credential-type.component';
import { SelectModule } from '../components/ng-select/ng-select.module';
import { ModalProgressComponent } from './components/modal-progress/modal-progress.component';
import { ProgressbarModule } from 'ngx-bootstrap/progressbar';
import { ShimmeringLoaderModule } from '../components/shimmering-loader/shimmering-loader.module';
import { ClickOutsideDirective } from './utils/click-outside.directive';
import { FolderTabComponent } from './tabs/folder-tab/folder-tab.component';
import { FolderViewTabComponent } from './tabs/folder-view-tab/folder-view-tab.component';
import { CodeCopyPipe } from '../pipe/code-copy.pipe';
import { RelationshipDiagramComponent } from './relationship-diagram/relationship-diagram.component';
import { SearchResultComponent } from './../layout/sidebar/search-result/search-result.component';
import { ImageFullscreenViewerModule } from '../components/image-fullscreen-viewer/image-fullscreen-viewer.module';
import { FullscreenImagesPipe } from './pipes/fullscreen-images.pipe';
import { DriveExplorerComponent } from './drive-explorer/drive-explorer.component';
import { DriveService } from './drive-explorer/service/drive.service';
import { TableFilteringModule } from '../components/table-filtering/table-filtering.module';
import { MultiSelectModule } from 'primeng/multiselect';
import { CalendarModule } from 'primeng/calendar';
import { SearchBarComponent } from './search-bar/search-bar.component';
import { CompanySearchBarComponent } from './company-search-bar/company-search-bar.component';
import { ContactSearchBarComponent } from './contact-search-bar/contact-search-bar.component';
import { HelpLinkModule } from '../components/help-link/help-link.module';
import { ModalsModule } from '../core/services/modals/modals.module';
import { SortingTableCell, SortingTableComponent } from './sorting-table/sorting-table.component';
import { AddTagsComponent } from './add-tags/add-tags.component';
import { RelatedFormsTableComponent } from './related-forms/related-forms.component';
import { AddInteractionComponent } from './modals/add-interaction/add-interaction.component';
import { AddInteractionService } from './modals/add-interaction/add-interaction.service';
import { LinksPipe } from './pipes/links.pipe';
import { UnescapePipe } from './pipes/unescape.pipe';
import { DetailedNotesComponent } from './detailed-notes/detailed-notes.component';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NoteRevisionsComponent } from './note-revisions/note-revisions.component';

import { ObjectDrawingsComponent } from './object-drawings/object-drawings.component';
import { DrawingComponent } from './drawing/drawing.component';

import { IntegrationStateComponent } from './integration-state/integration-state.component';

import { TemplateRelationshipTableComponent } from './template-relationship-table/template-relationship-table.component';
import { NgxMaterialTimepickerModule } from 'ngx-material-timepicker';
import { TimePickerComponent } from './time-picker/time-picker.component';

import { FavIconTitleComponent } from './fav-icon-title/fav-icon-title.component';
import { LinksTitlePipe } from '../../app/pipe/linkstitle.pipe';



import { AutoTaskComponent } from './../portal/admin-settings/site-settings/integrations/autotask/autotask.component';
import { AutoTaskService } from './../portal/admin-settings/site-settings/integrations/autotask/service/autotask.service';
import { ConnectWiseComponent } from './../portal/admin-settings/site-settings/integrations/connectwise/connectwise.component';
import { ConnectWiseService } from './../portal/admin-settings/site-settings/integrations/connectwise/service/connectwise.service';
import { CloneObjectComponent } from './clone-object/clone-object.component';
import { _translateModule } from './pipes/Translate/_translate.module';

import { DuoAuthComponent } from './duo-auth/duo-auth.component';
import { ImportFormsComponent } from './import-forms/import-forms.component';
import { ImportFormsService } from './import-forms/service/import-forms.service';
import { ExpirationNotificationComponent } from './expiration-notification/expiration-notification.component';
import { ImportTemplateComponent } from './import-template/import-template.component';
import { ImportTemplatesService } from './import-template/service/import-templates.service';
import { ColorPickerModule } from 'primeng/colorpicker';
import { SharedServiceForEditor } from '../services/shared.service';
import { SetDefaultColumnComponent } from './set-default-columns/set-default-columns.component';
import { ReviewInteractionModal } from './review-interaction/review-interaction.component';
import { CompareChangesComponent } from './compare-changes/compare-changes.component';
import { FullscreenObjectImagesPipe } from './pipes/fullscreen-image-object.pipe';
import { CompanyViewAllComponent } from './company-search-bar/company-view-all/company-view-all.component';
import { AiSearchSupportComponent } from './ai-search-support/ai-search-support.component';
import { EntitySearchBarComponent } from './entity-search-bar/entity-search-bar.component';
import { ReportOptionModal } from './report-option/report-option.component';

@NgModule({
    declarations: [
        LoaderComponent,
        ConfirmationComponent,
        CopyToClipboardModal,
        CustomTemplateComponent,
        EditKeysModalComponent,
        ListFilesModalComponent,
        EditFileComponent,
        AddCredentialComponent,
        ConfirmActiveComponent,
        ShareCredentialComponent,
        AddFilesModalComponent,
        ConfirmStatusComponent,
        AccessListModalComponent,
        PWDAccessListModalComponent,
        PWDChangeListModalComponent,
        DeleteObjectModalComponent,
        GalleryComponent,
        CustomizerComponent,
        CriticalObjectsComponent,
        AddEditCriticalObjectComponent,
        PrintListModalComponent,
        FileDropComponent,
        SelectCompanyComponent,
        RelationshipTableComponent,
        PortalDetailsOptionsComponent,
        EditSectionComponent,
        ChangesComponent,
        AddAddressComponent,
        FileListItemComponent,
        FilesTableComponent,
        SafeHtmlPipe,
        FileListItemComponent,
        FilesTableComponent,
        EditNoteComponent,
        IframeModalomponent,
        PersonalKeyComponent,
        InteractionViewComponent,
        InteractionEditComponent,
        BreadcrumbComponent,
        ConnectwiseViewComponent,
        MoveObjectsComponent,
        DuoAuthComponent,
        AdditionalCredentialComponent,
        AddObjectFieldComponent,
        GeneratePasswordComponent,
        AccessDeniedComponent,
        FileOpenSelectionComponent,
        DisplayPasswordsUnmaskedComponent,
        OnlyNumberPipe,
        SynopsisSelectorComponent,
        AddRelationshipComponent,
        CreatedModifiedFooterComponent,
        ErrorStatusComponent,
        EditObjectFileComponent,
        MobileTabSelectorComponent,
        MiniSearchBarComponent,
        StarRatingComponent,
        SafeUrlPipe,
        SheetComponent,
        ObjectSheetsComponent,
        VmListingComponent,
        VmDetailsModal,
        AddNewOptionComponent,
        CredentialsTabComponent,
        CredentialsViewTabComponent,
        RenameCredentialTypeComponent,
        ModalProgressComponent,
        ClickOutsideDirective,
        FolderTabComponent,
        FolderViewTabComponent,
        CodeCopyPipe,
        RelationshipDiagramComponent,
        SearchResultComponent,
        FullscreenImagesPipe,
        FullscreenObjectImagesPipe,
        RelationshipDiagramComponent,
        SortingTableComponent,
        SortingTableCell,
        DriveExplorerComponent,
        AddTagsComponent,
        RelatedFormsTableComponent,
        SearchBarComponent,
        CompanySearchBarComponent,
        CompanyViewAllComponent,
        ContactSearchBarComponent,
        DetailedNotesComponent,
        NoteRevisionsComponent,
        AddInteractionComponent,
        LinksPipe,
        UnescapePipe,
        DetailedNotesComponent,
        ObjectDrawingsComponent,
        DrawingComponent,
        IntegrationStateComponent,
        TemplateRelationshipTableComponent,
        AutoTaskComponent,
        ConnectWiseComponent,
        CloneObjectComponent,
        TimePickerComponent,
        FavIconTitleComponent,
        LinksTitlePipe,
        ImportFormsComponent,
        ExpirationNotificationComponent,
        ImportTemplateComponent,
        SetDefaultColumnComponent,
        ReviewInteractionModal,
        CompareChangesComponent,
        AiSearchSupportComponent,
        EntitySearchBarComponent,
        ReportOptionModal
    ],
    imports: [
        CommonModule,
        FormsModule,
        ModalModule.forRoot(),
        DialogModule,
        NKDatetimeModule,
        FileUploadModule,
        DropdownModule,
        PerfectScrollbarModule,
        ReactiveFormsModule,
        BsDropdownModule,
        AccordionModule,
        FroalaEditorModule.forRoot(),
        FroalaViewModule.forRoot(),
        MatSelectModule,
        OverlayModule,
        TooltipModule.forRoot(),
        InputSwitchModule,
        RouterModule,
        PopoverModule.forRoot(),
        TableModule,
        PaginatorModule,
        SelectModule,
        CheckboxModule,
        PipesModule,
        MatMenuModule,
        MatInputModule,
        AutoCompleteModule,
        TranslateModule.forChild(),
        ProgressbarModule.forRoot(),
        DragDropModule,
        ShimmeringLoaderModule,
        ImageFullscreenViewerModule,
        ModalsModule,
        TableFilteringModule,
        MultiSelectModule,
        HelpLinkModule,
        CalendarModule,
        MatFormFieldModule,
        MatDatepickerModule,
        MatDatepickerModule,
        NgxMaterialTimepickerModule,
        _translateModule,
        ColorPickerModule
    ],
    exports: [
        LoaderComponent,
        ConfirmationComponent,
        CopyToClipboardModal,
        CustomTemplateComponent,
        NKDatetimeModule,
        EditKeysModalComponent,
        ListFilesModalComponent,
        EditFileComponent,
        AddCredentialComponent,
        ConfirmActiveComponent,
        ShareCredentialComponent,
        AddFilesModalComponent,
        DropdownModule,
        ConfirmStatusComponent,
        AccessListModalComponent,
        PWDAccessListModalComponent,
        PWDChangeListModalComponent,
        DeleteObjectModalComponent,
        GalleryComponent,
        CustomizerComponent,
        PerfectScrollbarModule,
        CriticalObjectsComponent,
        AddEditCriticalObjectComponent,
        PrintListModalComponent,
        FileDropComponent,
        SelectCompanyComponent,
        FormsModule,
        ReactiveFormsModule,
        RelationshipTableComponent,
        PortalDetailsOptionsComponent,
        EditSectionComponent,
        AccordionModule,
        ChangesComponent,
        AddAddressComponent,
        FileListItemComponent,
        FilesTableComponent,
        SafeHtmlPipe,
        FileListItemComponent,
        FilesTableComponent,
        EditNoteComponent,
        IframeModalomponent,
        ErrorStatusComponent,
        PersonalKeyComponent,
        InteractionViewComponent,
        InteractionEditComponent,
        BreadcrumbComponent,
        ConnectwiseViewComponent,
        MoveObjectsComponent,
        DuoAuthComponent,
        AdditionalCredentialComponent,
        GeneratePasswordComponent,
        AccessDeniedComponent,
        FileOpenSelectionComponent,
        DisplayPasswordsUnmaskedComponent,
        OnlyNumberPipe,
        SynopsisSelectorComponent,
        AddRelationshipComponent,
        CreatedModifiedFooterComponent,
        EditObjectFileComponent,
        PipesModule,
        MatMenuModule,
        MobileTabSelectorComponent,
        MiniSearchBarComponent,
        StarRatingComponent,
        SheetComponent,
        ObjectSheetsComponent,
        VmListingComponent,
        VmDetailsModal,
        MatInputModule,
        CredentialsTabComponent,
        CredentialsViewTabComponent,
        ModalProgressComponent,
        ClickOutsideDirective,
        FolderTabComponent,
        FolderViewTabComponent,
        FullscreenImagesPipe,
        FullscreenObjectImagesPipe,
        CodeCopyPipe,
        RelationshipDiagramComponent,
        SearchResultComponent,
        SortingTableComponent,
        SortingTableCell,
        DriveExplorerComponent,
        AddTagsComponent,
        FileDropComponent,
        RelatedFormsTableComponent,
        SearchBarComponent,
        CompanySearchBarComponent,
        CompanyViewAllComponent,
        ContactSearchBarComponent,
        AddInteractionComponent,
        AddObjectFieldComponent,
        NoteRevisionsComponent,
        LinksPipe,
        UnescapePipe,
        DetailedNotesComponent,
        ObjectDrawingsComponent,
        DrawingComponent,
        IntegrationStateComponent,
        TemplateRelationshipTableComponent,
        AutoTaskComponent,
        ConnectWiseComponent,
        TimePickerComponent,
        FavIconTitleComponent,
        LinksTitlePipe,
        ImportFormsComponent,
        ExpirationNotificationComponent,
        ImportTemplateComponent,
        SetDefaultColumnComponent,
        ReviewInteractionModal,
        AiSearchSupportComponent,
        EntitySearchBarComponent,
        ReportOptionModal
    ],
    providers: [
        BsModalRef,
        SharedService,
        EditKeysModalComponent,
        ListFilesModalComponent,
        EditFileComponent,
        AddCredentialComponent,
        ConfirmActiveComponent,
        ShareCredentialComponent,
        AddFilesModalComponent,
        ConfirmStatusComponent,
        AccessListModalComponent,
        PWDAccessListModalComponent,
        DeleteObjectModalComponent,
        IntegrationStateComponent,
        DriveService,
        {
            provide: PERFECT_SCROLLBAR_CONFIG,
            useValue: DEFAULT_PERFECT_SCROLLBAR_CONFIG
        },
        PrintListModalComponent,
        TranslateService,
        {
            provide: OverlayContainer,
            useClass: FullscreenOverlayContainer
        },
        AddInteractionService,
        ImportFormsService,
        ImportTemplatesService,
        SharedServiceForEditor,
      ReviewInteractionModal,
      ReportOptionModal
    ],
    schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SharedModule {
}

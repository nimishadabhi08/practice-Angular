import { Routes, RouterModule } from '@angular/router';
import { DocumentComponent } from './documents/documents.component';
import { KBListComponent } from './kbList/kbList.component';
import { FormsComponent } from './forms/forms.component';
import { DetailsDocumentComponent } from './documents/details-document/details-document.component';
import { DetailsKbListComponent } from './kbList/details-kbList/details-kbList.component';
import { UploadLinkComponent } from './upload/uploadlink.component';
import { CredentialComponent } from './credential/credential.component';
import { AddForm } from './forms/add-form-instance/add-form.component';
import { AddEditFormModal } from './forms/add-edit-form-instance/add-edit-forms.component';

export const ROUTES: Routes = [
  { path: 'uploadlink', component: UploadLinkComponent, pathMatch: 'full', data: { title: 'Upload' } },
  { path: 'documents/details', component: DetailsDocumentComponent, pathMatch: 'full', data: { title: 'Document Details' } },
  { path: 'kbs/details', component: DetailsKbListComponent, pathMatch: 'full', data: { title: 'KB Details' } },
  { path: 'kbs', component: KBListComponent, pathMatch: 'full', data: { title: 'Public KBs' } },
  { path: 'kbs/:id/:kbid', component: DetailsKbListComponent, pathMatch: 'full', data: { title: 'KB Details' } },
  { path: 'forms', component: FormsComponent, pathMatch: 'full', data: { title: 'Public Forms' } },
  { path: 'forms/add-form', component: AddForm, pathMatch: 'full', data: { title: 'Fill Form' } },
  { path: 'forms/details', component: AddForm, pathMatch: 'full', data: { title: 'Fill Form' } },
  { path: 'forms/edit-form', component: AddEditFormModal, pathMatch: 'full', data: { title: 'Fill Form' } },
  { path: 'documents', component: DocumentComponent, pathMatch: 'full', data: { title: 'Public Document' } },
  { path: 'password', component: CredentialComponent, pathMatch: 'full', data: { title: 'Shared Credentials' } },
];



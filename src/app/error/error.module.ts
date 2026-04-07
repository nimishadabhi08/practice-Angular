import { CommonModule } from "@angular/common";
import { HttpClientModule } from "@angular/common/http";
import { NgModule } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { BrowserModule } from "@angular/platform-browser";
import { BrowserAnimationsModule } from "@angular/platform-browser/animations";
import { RouterModule } from "@angular/router";
import { BsModalRef, ModalModule } from "ngx-bootstrap/modal";
import { ToastrModule } from "ngx-toastr";
import { FileUploadModule } from "primeng/fileupload";
import { ModalsModule } from "../core/services/modals/modals.module";
import { _translateModule } from "../shared/pipes/Translate/_translate.module";
import { ROUTES } from "./error.routes";
import { ErrorComponent } from "./error.component";


@NgModule({
    imports: [
    FileUploadModule,
    RouterModule,
    ModalModule.forChild(),
    FormsModule,
    CommonModule,
    _translateModule,
    ROUTES
    ],
    declarations: [
      ErrorComponent
    ],
    providers: [
        BsModalRef,
  ],
  exports: [ErrorComponent]
 
})

export class ErrorModule {
}

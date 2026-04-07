import { UntypedFormGroup } from '@angular/forms';
import { EventEmitter, Output, Input, Directive } from '@angular/core';

@Directive()
export class EditAreaBase {

    protected form: UntypedFormGroup;

    @Input() keepOpen: boolean;

    @Output() onSave: EventEmitter<string> = new EventEmitter();

    @Output() onCancel: EventEmitter<void> = new EventEmitter();

    public edit: boolean;

    public disabled: boolean;

    constructor() { }

    ngOnInit() {
    }

    protected postEnableAction() {

    }

    protected setFormValue(any?) {

    };

    enable(value?: any) {
        this.edit = true;
        this.disabled = false;
        this.setFormValue(value);

        setTimeout(() => {
            this.postEnableAction();
        });

    }

    disableForm() {
        this.disabled = true;
        this.form.disable();
    }

    hide() {
        this.edit = false;
        this.form.enable();
        this.disabled = false;
    }

    save() {
        this.onSave.emit(this.form.value);
    }

    cancel() {
        this.onCancel.emit();
        this.form.reset();
        this.hide();
    }
}

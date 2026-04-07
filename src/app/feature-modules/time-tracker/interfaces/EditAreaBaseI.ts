import { UntypedFormGroup } from '@angular/forms';

export interface EditAreaBaseI {
    postEnableAction: Function;
    setFormValue: Function;
    form: UntypedFormGroup;
}

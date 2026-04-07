export class FormDataFromJson {
    private _formData = new URLSearchParams();

    constructor(data: Object) {
        for (let k in data) {
            this._formData.set(k, data[k]);
        }
    }

    toString() {
        return this._formData.toString();
    }
}

export class ImportRequest {
  constructor(
    public type: string,
    public file: File,
    public overwrite: boolean,
    public isCompanyImport: boolean = false
  ) {

  }
}

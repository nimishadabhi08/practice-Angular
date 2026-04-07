import { Component, OnInit, HostListener, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'app-file-drop',
  templateUrl: './file-drop.component.html',
  styleUrls: ['./file-drop.component.scss']
})
export class FileDropComponent implements OnInit {
  @Output() dropped = new EventEmitter<File>(); 

  @Input() accept: string;

  @Input() uploading: boolean;

  public dragOverActive: boolean;

  public dragOverInvalid: boolean;

  public selectedFile: File;
  public selectedFiles : File[];
  public currentFileIndex : any= 0;
  
  @Input() allowMultiple: boolean=false;

  @HostListener('dragover', ['$event']) dragOver(event) {
    event.preventDefault();
    event.stopPropagation();

    const file = event.dataTransfer.items[0];

    if (this._fileAllowed(file)) {
      this.dragOverActive = true;
    } else {
      this.dragOverInvalid = true;
    }

  }

  @HostListener('dragleave', ['$event']) dragLeave(event) {
    event.preventDefault();
    event.stopPropagation();

    this.dragOverActive = false;
    this.dragOverInvalid = false;
  }


  @HostListener('drop', ['$event']) onDrop(event) {
    event.preventDefault();
    event.stopPropagation();

    this.onFileChange(event.dataTransfer.files);

    this.dragOverActive = false;
    this.dragOverInvalid = false;
  }

  private _validMimeTypes: string[] = ['application/vnd.ms-excel', 'application/msword', 'text/html', 'text/log'];

  constructor() { }

  ngOnInit() {
  }

  doFileUpload(){
    if(this.currentFileIndex < this.selectedFiles.length){
    
      var file = this.selectedFiles[this.currentFileIndex];
      let reader = new FileReader();

    // if (file && this._fileAllowed(file)) {
      if (file) {
        this.selectedFile = file;
        reader.readAsDataURL(file);
        reader.onload = () => {
          this.dropped.emit(file);
          this.currentFileIndex = this.currentFileIndex + 1;
          this.doFileUpload();
        };
      }
    }
    else
    {
      this.currentFileIndex = 0;
    }
  }

  onFileChange(files) {
    this.selectedFiles = files;
      let reader = new FileReader();
      if (this.selectedFiles.length > 0) {
        this.currentFileIndex = 0;
        this.doFileUpload();
      } else {
        this.cancelFile();
        this.dropped.emit(null);
      }
  }

  cancelFile() {
    this.selectedFile = null;
    this.dropped.emit(null);
  }

  private _fileAllowed(file: File): boolean {
    const type = file.type;
    console.log(type)
    const fileAllowed = !type || this._validMimeTypes.find(t => t.toLowerCase() === type.toLowerCase());

    return !!fileAllowed;
  }
}

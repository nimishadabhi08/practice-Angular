import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CollectionViewer, SelectionChange, DataSource } from '@angular/cdk/collections';
import { FlatTreeControl } from '@angular/cdk/tree';
import { BehaviorSubject, merge, Observable } from 'rxjs';
import { finalize, map, take } from 'rxjs/operators';
import { FileRepositoriesService } from '../file-repositories.service';
import { FileRepositoryNode } from '../models/file-repository-node.model';
import { FileRepositoryContent } from '../models/file-repository-content.model';
import { FileContentType } from '../models/file-content-type.enum';
import { ToastrService } from 'ngx-toastr';
import { TranslateService } from '@ngx-translate/core';

export class DynamicFlatNode {
  constructor(public item: FileRepositoryNode, public level = 1, public expandable = false,
              public isLoading = false) {}
}

export class DynamicDataSource implements DataSource<DynamicFlatNode> {
  dataChange = new BehaviorSubject<DynamicFlatNode[]>([]);

  get data(): DynamicFlatNode[] { return this.dataChange.value; }
  set data(value: DynamicFlatNode[]) {
    this._treeControl.dataNodes = value;
    this.dataChange.next(value);
  }

  constructor(
    private _treeControl: FlatTreeControl<DynamicFlatNode>,
    private fileRepositoryService: FileRepositoriesService,
  ) {}

  connect(collectionViewer: CollectionViewer): Observable<DynamicFlatNode[]> {
    this._treeControl.expansionModel.changed.subscribe(change => {
      if ((change as SelectionChange<DynamicFlatNode>).added ||
        (change as SelectionChange<DynamicFlatNode>).removed) {
        this.handleTreeControl(change as SelectionChange<DynamicFlatNode>);
      }
    });

    return merge(collectionViewer.viewChange, this.dataChange).pipe(map(() => this.data));
  }

  disconnect(collectionViewer: CollectionViewer): void {}

  /** Handle expand/collapse behaviors */
  handleTreeControl(change: SelectionChange<DynamicFlatNode>) {
    if (change.added) {
      change.added.forEach(node => this.toggleNode(node, true));
    }
    if (change.removed) {
      change.removed.slice().reverse().forEach(node => this.toggleNode(node, false));
    }
  }

  /**
   * Toggle the node, remove from display list
   */
  async toggleNode(node: DynamicFlatNode, expand: boolean) {
    const index = this.data.indexOf(node);
    
    if (expand) {
      node.isLoading = true;
      this.dataChange.next(this.data);

      const children = await this.fileRepositoryService.getNodeDirectory(node.item.URL).toPromise();
      
      if (!children || index < 0) { // If no children, or cannot find the node, no op
        return;
      }

      let nodes;
      if (children.length === 0) {
        nodes = [
          new DynamicFlatNode({
            Name: '',
            Type: FileContentType.NONE,
            URL: '',
          }, node.level + 1, false)
        ];
      }
      else {
        nodes = children.map(name =>
          new DynamicFlatNode(name, node.level + 1, true)
        );
      }
      this.data.splice(index + 1, 0, ...nodes);
    } else {
      let count = 0;
      for (let i = index + 1; i < this.data.length
        && this.data[i].level > node.level; i++, count++) {}
      this.data.splice(index + 1, count);
    }

    // notify the change
    this.dataChange.next(this.data);
    node.isLoading = false;
  }
}

@Component({
  selector: 'app-details-file-repository',
  templateUrl: './details-file-repository.component.html',
  styleUrls: ['./details-file-repository.component.scss']
})
export class DetailsFileRepositoryComponent implements OnInit {
  repositoryFolder: FileRepositoryContent;
  treeControl: FlatTreeControl<DynamicFlatNode>;
  dataSource: DynamicDataSource;
  getLevel = (node: DynamicFlatNode) => node.level;
  isExpandable = (node: DynamicFlatNode) => node.expandable;
  hasChild = (_: number, _nodeData: DynamicFlatNode) => _nodeData.expandable;

  constructor(
    private route: ActivatedRoute,
    private fileRepositoryService: FileRepositoriesService,
    private toastr: ToastrService,
    private translate:TranslateService
  ) {
    
  }

  async ngOnInit() {
    this.treeControl = new FlatTreeControl<DynamicFlatNode>(this.getLevel, this.isExpandable);
    this.dataSource = new DynamicDataSource(this.treeControl, this.fileRepositoryService);

    const params = this.route.snapshot.params;
    if (params && params.id) {
      const res = await this.fileRepositoryService.getDirectory(params.id).toPromise();
      this.repositoryFolder = res.response;
      this.dataSource.data = res.nodes.map(d => new DynamicFlatNode(d, 1, true, false));
    }
  }

  /**
   * Callback event when a node has been clicked.
   * 
   * @param node is the clicked node
   */
  onNodeClick(node: DynamicFlatNode) {
    const { item } = node;
    if (item.Type === FileContentType.FILE) {
      this.setNodeLoading(item, true);

      this.fileRepositoryService.downloadFile(item.Name, item.URL).pipe(
        take(1),
        finalize(() => this.setNodeLoading(item, false)),
      ).subscribe(() => {
        this.toastr.success(this.translate.instant('langFile')+` ${item.Name}`+this.translate.instant('langDownload'));
      },
      (err) => {
        console.error(err);
      });
    }
  }

  /**
   * Sets a node as a downloading state.
   * 
   * @param item is the item that holds the node
   * @param isLoading indicates if it will show the download animation
   */
  setNodeLoading(item: FileRepositoryNode, isLoading: boolean) {
    for (const node of this.dataSource.data) {
      if (node.item.Id === item.Id) {
        node.isLoading = isLoading;
      }
    }
  }
}

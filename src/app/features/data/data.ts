import { AfterViewInit, Component, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconButton } from '@angular/material/button';
import {
  MAT_FORM_FIELD_DEFAULT_OPTIONS,
  MatFormField,
  MatLabel,
  MatPrefix,
} from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatSelectionList, MatListOption } from '@angular/material/list';
import { MAT_PAGINATOR_DEFAULT_OPTIONS, MatPaginator } from '@angular/material/paginator';
import { MatSort, MatSortHeader } from '@angular/material/sort';
import {
  MatTableDataSource,
  MatTable,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderCellDef,
  MatCell,
  MatCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef,
  MatNoDataRow,
} from '@angular/material/table';
import {
  MatTree,
  MatTreeNode,
  MatTreeNodeDef,
  MatTreeNodePadding,
  MatTreeNodeToggle,
} from '@angular/material/tree';
import { formFieldDefaults, paginatorDefaults } from '../../core/design-system';

interface ExampleRow {
  name: string;
  category: string;
  status: string;
}
interface ExampleNode {
  name: string;
  children?: ExampleNode[];
}

@Component({
  selector: 'app-data',
  providers: [
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: formFieldDefaults },
    { provide: MAT_PAGINATOR_DEFAULT_OPTIONS, useValue: paginatorDefaults },
  ],
  imports: [
    FormsModule,
    MatIconButton,

    MatFormField,
    MatLabel,
    MatPrefix,
    MatIcon,
    MatInput,
    MatSelectionList,
    MatListOption,
    MatPaginator,
    MatSort,
    MatSortHeader,
    MatTable,
    MatColumnDef,
    MatHeaderCell,
    MatHeaderCellDef,
    MatCell,
    MatCellDef,
    MatHeaderRow,
    MatHeaderRowDef,
    MatRow,
    MatRowDef,
    MatNoDataRow,
    MatTree,
    MatTreeNode,
    MatTreeNodeDef,
    MatTreeNodePadding,
    MatTreeNodeToggle,
  ],
  templateUrl: './data.html',
})
export class Data implements AfterViewInit {
  protected readonly columns = ['name', 'category', 'status'];
  protected readonly rows = new MatTableDataSource<ExampleRow>([
    { name: 'Typography', category: 'Foundation', status: 'Ready' },
    { name: 'Buttons', category: 'Action', status: 'Ready' },
    { name: 'Inputs', category: 'Form', status: 'Ready' },
    { name: 'Cards', category: 'Layout', status: 'Ready' },
    { name: 'Navigation', category: 'Layout', status: 'Ready' },
    { name: 'Tables', category: 'Data', status: 'Ready' },
    { name: 'Dialogs', category: 'Feedback', status: 'Ready' },
    { name: 'Progress', category: 'Feedback', status: 'Ready' },
  ]);
  private readonly sort = viewChild.required(MatSort);
  private readonly paginator = viewChild.required(MatPaginator);
  protected readonly selected = signal<string[]>(['Typography']);
  protected readonly tree: ExampleNode[] = [
    {
      name: 'Foundations',
      children: [{ name: 'Color' }, { name: 'Typography' }, { name: 'Shape' }],
    },
    {
      name: 'Components',
      children: [{ name: 'Actions' }, { name: 'Inputs' }, { name: 'Navigation' }],
    },
  ];
  protected readonly childrenAccessor = (node: ExampleNode) => node.children ?? [];
  protected readonly hasChildren = (_: number, node: ExampleNode) => !!node.children?.length;

  ngAfterViewInit(): void {
    this.rows.sort = this.sort();
    this.rows.paginator = this.paginator();
  }

  protected filter(value: string): void {
    this.rows.filter = value.trim().toLowerCase();
    this.rows.paginator?.firstPage();
  }
}

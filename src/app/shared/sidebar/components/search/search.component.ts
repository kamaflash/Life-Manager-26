import { Component } from '@angular/core';
import { TableAction, TableColumn, TableConfig, TableComponent } from '../../../table/table.component';

@Component({
  selector: 'app-search',
  imports: [TableComponent],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss'
})
export class SearchComponent {
 columns: TableColumn[] = [
    { key: 'id', label: 'ID', type: 'number', sortable: true, filterable: true, width: '80px' },
    { key: 'name', label: 'Nombre', type: 'text', sortable: true, filterable: true },
    { key: 'email', label: 'Email', type: 'text', filterable: true },
    { key: 'role', label: 'Rol', type: 'badge', filterable: true },
    { key: 'status', label: 'Estado', type: 'status', sortable: true, filterable: true },
    { key: 'createdAt', label: 'Fecha Creación', type: 'date', sortable: true },
    { key: 'active', label: 'Activo', type: 'boolean' }
  ];

  // Datos de ejemplo
  users = [
    {
      id: 1,
      name: 'Juan Pérez',
      email: 'juan@email.com',
      role: { type: 'primary', label: 'Admin' },
      status: 'active',
      createdAt: '2024-01-15',
      active: true
    },
    {
      id: 2,
      name: 'María López',
      email: 'maria@email.com',
      role: { type: 'secondary', label: 'Usuario' },
      status: 'pending',
      createdAt: '2024-01-20',
      active: true
    },
    // ... más datos
  ];

  // Acciones disponibles
  actions: TableAction[] = [
    { id: 'edit', label: 'Editar', icon: 'edit', color: 'primary' },
    { id: 'delete', label: 'Eliminar', icon: 'delete', color: 'danger' },
    { id: 'view', label: 'Ver', icon: 'visibility', color: 'info' }
  ];

  // Configuración de la tabla
  tableConfig: TableConfig = {
    viewMode: 'table',
    itemsPerPage: 50,
    showFilters: true,
    showSearch: true,
    showActions: true,
    selectable: true,
    stickyHeader: true
  };

  onRowClick(row: any) {
    console.log('Fila clickeada:', row);
  }

  onActionClick(event: {action: TableAction, row: any}) {
    console.log('Acción:', event.action.id, 'en fila:', event.row);

    switch (event.action.id) {
      case 'edit':
        this.editUser(event.row);
        break;
      case 'delete':
        this.deleteUser(event.row);
        break;
    }
  }

  loadMoreData() {
    console.log('Cargando más datos...');
    // Aquí cargarías más datos de tu API
  }

  onSelectionChange(selectedRows: any[]) {
    console.log('Filas seleccionadas:', selectedRows.length);
  }

  onBulkAction(selectedIds: any[]) {
    console.log('Acción masiva en:', selectedIds);
  }

  editUser(user: any) {
    // Lógica para editar usuario
  }

  deleteUser(user: any) {
    // Lógica para eliminar usuario
  }
}

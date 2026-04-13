import {
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick,
} from '@angular/core/testing';
import {
  TableComponent,
  TableColumn,
  TableAction,
  TableConfig,
} from './table.component';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

fdescribe('TableComponent', () => {
  let component: TableComponent;
  let fixture: ComponentFixture<TableComponent>;

  // Datos de ejemplo
  const mockColumns: TableColumn[] = [
    {
      key: 'id',
      label: 'ID',
      sortable: true,
      filterable: true,
      width: '80px',
      type: 'number',
    },
    {
      key: 'name',
      label: 'Nombre',
      sortable: true,
      filterable: true,
      type: 'text',
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      filterable: true,
      type: 'text',
    },
    {
      key: 'status',
      label: 'Estado',
      sortable: true,
      filterable: true,
      type: 'status',
    },
    { key: 'skills', label: 'Habilidades', type: 'skills', filterable: false },
    { key: 'active', label: 'Activo', type: 'boolean', sortable: true },
    { key: 'createdAt', label: 'Fecha', type: 'date', sortable: true },
  ];

  const mockData = [
    {
      id: 1,
      name: 'Juan Pérez',
      email: 'juan@example.com',
      status: 'active',
      skills: ['Angular', 'TypeScript'],
      active: true,
      createdAt: new Date('2024-01-15'),
    },
    {
      id: 2,
      name: 'María López',
      email: 'maria@example.com',
      status: 'inactive',
      skills: ['React', 'JavaScript'],
      active: false,
      createdAt: new Date('2024-02-20'),
    },
    {
      id: 3,
      name: 'Carlos Ruiz',
      email: 'carlos@example.com',
      status: 'pending',
      skills: ['Vue', 'CSS'],
      active: true,
      createdAt: new Date('2024-03-10'),
    },
    {
      id: 4,
      name: 'Ana García',
      email: 'ana@example.com',
      status: 'active',
      skills: ['Node', 'Express'],
      active: true,
      createdAt: new Date('2024-04-05'),
    },
  ];

  const mockActions: TableAction[] = [
    { id: 'edit', label: 'Editar', icon: 'edit', color: 'primary' },
    {
      id: 'delete',
      label: 'Eliminar',
      icon: 'delete',
      color: 'danger',
      condition: (row) => row.active,
    },
  ];

  const defaultConfig: TableConfig = {
    viewMode: 'table',
    itemsPerPage: 10,
    showFilters: true,
    showSearch: true,
    showActions: true,
    selectable: true,
    stickyHeader: true,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableComponent, CommonModule, FormsModule],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TableComponent);
    component = fixture.componentInstance;

    // Asignar inputs
    component.columns = mockColumns;
    component.data = mockData;
    component.actions = mockActions;
    component.config = { ...defaultConfig };
    component.totalItems = mockData.length;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with correct data', () => {
    expect(component.originalData).toEqual(mockData);
    expect(component.filteredData).toEqual(mockData);
    expect(component.totalItemsData).toBe(mockData.length);
  });

  it('should have visible columns based on hiddenColumns', () => {
    component.hiddenColumns = ['email'];
    fixture.detectChanges();
    const visibleKeys = component.visibleColumns.map((c) => c.key);
    expect(visibleKeys).not.toContain('email');
    expect(visibleKeys).toContain('id');
    expect(visibleKeys).toContain('name');
  });

  describe('Search functionality', () => {
    it('should filter data by search query', fakeAsync(() => {
      component.onSearchChange('juan');
      tick(400);
      expect(component.filteredData.length).toBe(1);
      expect(component.filteredData[0].name).toBe('Juan Pérez');
    }));

    it('should clear search and reset data', fakeAsync(() => {
      component.onSearchChange('juan');
      tick(400);
      component.clearSearch();
      expect(component.searchQuery).toBe('');
      expect(component.filteredData.length).toBe(mockData.length);
    }));

    it('should handle search with no results', fakeAsync(() => {
      component.onSearchChange('xyz');
      tick(400);
      expect(component.filteredData.length).toBe(0);
    }));
  });

  describe('Filtering', () => {
    it('should filter by column text', () => {
      component.applyFilter('name', 'María');
      expect(component.filteredData.length).toBe(1);
      expect(component.filteredData[0].name).toBe('María López');
    });

    it('should toggle filter values correctly', () => {
      component.toggleFilterValue('status', 'active');
      expect(component.selectedFilterValues['status'].has('active')).toBeTrue();
      expect(component.activeFilters['status']).toBeTrue();
      expect(component.filteredData.length).toBe(2); // Juan y Ana

      component.toggleFilterValue('status', 'active');
      expect(
        component.selectedFilterValues['status'].has('active'),
      ).toBeFalse();
      expect(component.filteredData.length).toBe(mockData.length);
    });

    it('should apply multiple filter values', () => {
      component.toggleFilterValue('status', 'active');
      component.toggleFilterValue('status', 'pending');
      expect(component.filteredData.length).toBe(3); // active(2) + pending(1)
    });

    it('should clear all filters', () => {
      component.searchQuery = 'test';
      component.columnFilters = { name: 'María' };
      component.activeFilters = { status: true };
      component.selectedFilterValues = { status: new Set(['active']) };
      component.filteredData = [];

      component.clearAllFilters();
      expect(component.searchQuery).toBe('');
      expect(component.columnFilters).toEqual({});
      expect(component.activeFilters).toEqual({});
      expect(component.selectedFilterValues).toEqual({});
      expect(component.filteredData).toEqual(mockData);
    });
  });

  describe('Sorting', () => {
    it('should sort by column ascending', () => {
      component.sortBy('name');
      expect(component.sortColumn).toBe('name');
      expect(component.sortDirection).toBe('asc');
      expect(component.filteredData[0].name).toBe('Ana García');
      expect(component.filteredData[3].name).toBe('María López');
    });

    it('should toggle sort direction on same column', () => {
      component.sortBy('name');
      component.sortBy('name');
      expect(component.sortDirection).toBe('desc');
      expect(component.filteredData[0].name).toBe('María López');
      expect(component.filteredData[3].name).toBe('Ana García');
    });

    it('should sort numbers correctly', () => {
      component.sortBy('id');
      expect(component.filteredData[0].id).toBe(1);
      expect(component.filteredData[3].id).toBe(4);
    });
  });

  describe('Selection', () => {
    it('should toggle single row selection', () => {
      const row = mockData[0];
      component.toggleRowSelection(row, 0, new Event('change'));
      expect(component.selectedRows.has(row.id)).toBeTrue();

      component.toggleRowSelection(row, 0, new Event('change'));
      expect(component.selectedRows.has(row.id)).toBeFalse();
    });

    it('should select all rows', () => {
      const event = { target: { checked: true } } as any;
      component.toggleSelectAll(event);
      expect(component.allSelected).toBeTrue();
      expect(component.selectedRows.size).toBe(mockData.length);

      // Deseleccionar todos
      event.target.checked = false;
      component.toggleSelectAll(event);
      expect(component.allSelected).toBeFalse();
      expect(component.selectedRows.size).toBe(0);
    });

    it('should emit selectionChange', () => {
      spyOn(component.selectionChange, 'emit');
      const row = mockData[0];
      component.toggleRowSelection(row, 0, new Event('change'));
      expect(component.selectionChange.emit).toHaveBeenCalledWith([row]);
    });
  });

  describe('Actions', () => {
    it('should get row actions based on condition', () => {
      const activeRow = mockData[0]; // active = true
      const inactiveRow = mockData[1]; // active = false

      const actionsForActive = component.getRowActions(activeRow);
      expect(actionsForActive.length).toBe(2); // edit and delete

      const actionsForInactive = component.getRowActions(inactiveRow);
      expect(actionsForInactive.length).toBe(1); // only edit
    });

    it('should emit actionClick when action is clicked', () => {
      spyOn(component.actionClick, 'emit');
      const row = mockData[0];
      const action = mockActions[0];
      const event = new Event('click');

      component.onActionClick(action, row, event);
      expect(component.actionClick.emit).toHaveBeenCalledWith({ action, row });
    });
  });

  describe('View mode', () => {
    it('should change view mode to cards', () => {
      component.setViewMode('cards');
      expect(component.config.viewMode).toBe('cards');
    });

    it('should change view mode to table', () => {
      component.setViewMode('cards');
      component.setViewMode('table');
      expect(component.config.viewMode).toBe('table');
    });
  });

  describe('Column visibility', () => {
    it('should toggle column visibility', () => {
      component.toggleColumnVisibility('email');
      expect(component.hiddenColumns).toContain('email');
      expect(component.visibleColumns.map((c) => c.key)).not.toContain('email');

      component.toggleColumnVisibility('email');
      expect(component.hiddenColumns).not.toContain('email');
      expect(component.visibleColumns.map((c) => c.key)).toContain('email');
    });
  });

  describe('Row click', () => {
    it('should emit rowClick on row click', () => {
      spyOn(component.rowClick, 'emit');
      const row = mockData[0];
      component.onRowClick(row);
      expect(component.rowClick.emit).toHaveBeenCalledWith(row);
    });

    it('should not emit rowClick when clicking on checkbox or action button', () => {
      spyOn(component.rowClick, 'emit');
      const row = mockData[0];

      // Simular click en checkbox
      const checkboxEvent = {
        target: { closest: () => ({ className: 'checkbox-wrapper' }) },
      } as any;
      component.onRowClick(row, checkboxEvent);
      expect(component.rowClick.emit).not.toHaveBeenCalled();

      // Simular click en acción
      const actionEvent = {
        target: { closest: () => ({ className: 'action-btn' }) },
      } as any;
      component.onRowClick(row, actionEvent);
      expect(component.rowClick.emit).not.toHaveBeenCalled();
    });
  });

  describe('Formatting utilities', () => {
    it('should format date', () => {
      const date = new Date('2024-01-15');
      expect(component.formatDate(date)).toBe('15/1/2024'); // locale dependiente
    });

    it('should format number', () => {
      expect(component.formatNumber(1234)).toBe('1234');
    });

    it('should get status label', () => {
      expect(component.getStatusLabel('active')).toBe('Activo');
      expect(component.getStatusLabel('inactive')).toBe('Inactivo');
      expect(component.getStatusLabel('unknown')).toBe('unknown');
    });

    it('should get skill color', () => {
      const skill = 'Angular';
      const column = mockColumns.find((c) => c.key === 'skills')!;
      const color = component.getSkillColor(skill, column);
      expect(color).toContain('linear-gradient'); // por defecto
    });
  });

  describe('Dynamic column generation', () => {
    it('should generate columns from sample object', () => {
      const sample = { code: 'A1', name: 'Curso', price: 99.99, active: true };
      const columns = component.generateDynamicColumns(sample);

      expect(columns.length).toBe(4);
      expect(columns[0].key).toBe('code');
      expect(columns[1].key).toBe('name');
      expect(columns[2].key).toBe('price');
      expect(columns[3].key).toBe('active');
    });

    it('should exclude specified keys', () => {
      const sample = { id: 1, name: 'test', secret: 'hidden' };
      const columns = component.generateDynamicColumns(sample, {
        excludeKeys: ['secret'],
      });
      expect(columns.map((c) => c.key)).toEqual(['id', 'name']);
    });

    it('should apply custom labels', () => {
      const sample = { code: 'A1' };
      const columns = component.generateDynamicColumns(sample, {
        customLabels: { code: 'Código' },
      });
      expect(columns[0].label).toBe('Código');
    });

    it('should infer types correctly', () => {
      const sample = {
        age: 25,
        active: true,
        birth: new Date(),
        tags: ['js'],
        status: 'active',
      };
      const columns = component.generateDynamicColumns(sample);
      expect(columns.find((c) => c.key === 'age')?.type).toBe('number');
      expect(columns.find((c) => c.key === 'active')?.type).toBe('boolean');
      expect(columns.find((c) => c.key === 'birth')?.type).toBe('date');
      expect(columns.find((c) => c.key === 'tags')?.type).toBe('skills');
      expect(columns.find((c) => c.key === 'status')?.type).toBe('status');
    });
  });

  describe('UI state toggles', () => {
    it('should toggle filter dropdown', () => {
      component.toggleFilterDropdown('name');
      expect(component.openFilter).toBe('name');
      component.toggleFilterDropdown('name');
      expect(component.openFilter).toBe('');
    });

    it('should toggle sort dropdown', () => {
      component.toggleSortDropdown();
      expect(component.showSortDropdown).toBeTrue();
      component.toggleSortDropdown();
      expect(component.showSortDropdown).toBeFalse();
    });

    it('should toggle column dropdown', () => {
      component.toggleColumnDropdown();
      expect(component.showColumnDropdown).toBeTrue();
      component.toggleColumnDropdown();
      expect(component.showColumnDropdown).toBeFalse();
    });
  });

  describe('Data update', () => {
    it('should update data externally', () => {
      const newData = [{ id: 5, name: 'Nuevo' }];
      component.updateData(newData);
      expect(component.originalData).toEqual(newData);
      expect(component.filteredData).toEqual(newData);
      expect(component.totalItemsData).toBe(1);
    });
  });

  describe('onExtraButtonClick', () => {
    it('should set loading true and emit onPlusData', () => {
      spyOn(component.onPlusData, 'emit');
      component.onExtraButtonClick();
      expect(component.loading).toBeTrue();
      expect(component.onPlusData.emit).toHaveBeenCalledWith(1);
    });
  });

  describe('getUniqueValues', () => {
    it('should return unique values for a column', () => {
      const values = component.getUniqueValues('status');
      expect(values.sort()).toEqual(['active', 'inactive', 'pending']);
    });
  });

  describe('getValueCount', () => {
    it('should count occurrences of a value', () => {
      expect(component.getValueCount('status', 'active')).toBe(2);
    });
  });

  describe('isFilterValueSelected', () => {
    it('should return true if value is selected', () => {
      component.selectedFilterValues['status'] = new Set(['active']);
      expect(component.isFilterValueSelected('status', 'active')).toBeTrue();
      expect(component.isFilterValueSelected('status', 'inactive')).toBeFalse();
    });
  });

  describe('getColumnLabel', () => {
    it('should return column label or key', () => {
      expect(component.getColumnLabel('name')).toBe('Nombre');
      expect(component.getColumnLabel('unknown')).toBe('unknown');
    });
  });

  describe('getCardTitle', () => {
    it('should return first text column value', () => {
      const row = mockData[0];
      expect(component.getCardTitle(row)).toBe('Juan Pérez');
    });

    it('should return fallback if no text column', () => {
      component.columns = [{ key: 'id', label: 'ID', type: 'number' }];
      expect(component.getCardTitle({ id: 1 })).toBe('Elemento');
    });
  });

  describe('getStatusColumn', () => {
    it('should return status column if exists', () => {
      const statusCol = component.getStatusColumn();
      expect(statusCol?.key).toBe('status');
    });

    it('should return undefined if no status column', () => {
      component.columns = [];
      expect(component.getStatusColumn()).toBeUndefined();
    });
  });

  describe('Helper functions', () => {
    it('should format cell value', () => {
      const col = mockColumns[0];
      expect(component.formatCellValue(123, col)).toBe('123');
    });

    it('should check if value is array', () => {
      expect(component.isArray([1, 2])).toBeTrue();
      expect(component.isArray('string')).toBeFalse();
    });
  });

  describe('Lifecycle', () => {
    it('should unsubscribe on destroy', () => {
      spyOn(component['destroy$'], 'next');
      spyOn(component['destroy$'], 'complete');
      component.ngOnDestroy();
      expect(component['destroy$'].next).toHaveBeenCalled();
      expect(component['destroy$'].complete).toHaveBeenCalled();
    });
  });
});

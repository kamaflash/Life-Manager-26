import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  type?:
    | 'text'
    | 'number'
    | 'date'
    | 'boolean'
    | 'status'
    | 'action'
    | 'badge'
    | 'skills';
  align?: 'left' | 'center' | 'right';
  render?: (value: any, row: any) => any;
  hideInCardView?: boolean;
  skillColors?: Record<string, string>; // Colores personalizados para habilidades
}

export interface TableAction {
  id: string;
  label: string;
  icon: string;
  color?: 'primary' | 'danger' | 'warning' | 'success' | 'info';
  condition?: (row: any) => boolean;
  disabled?: (row: any) => boolean;
  onClick?: (row: any) => void; // O callback?
}

export interface TableConfig {
  viewMode: 'table' | 'cards';
  itemsPerPage?: number;
  showFilters: boolean;
  showSearch: boolean;
  showActions: boolean;
  selectable: boolean;
  stickyHeader: boolean;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Controles superiores -->
    @if (config.showSearch || config.showFilters) {
      <div class="table-controls">
        <div class="controls-left">
          <!-- Búsqueda global -->
          @if (config.showSearch) {
            <div class="search-container">
              <div class="search-input-wrapper">
                <span class="search-icon material-icons">search</span>
                <input
                  type="text"
                  [(ngModel)]="searchQuery"
                  (ngModelChange)="onSearchChange($event)"
                  placeholder="Buscar en todos los campos..."
                  class="search-input"
                />
                @if (searchQuery) {
                  <button class="search-clear-btn" (click)="clearSearch()">
                    <span class="material-icons">close</span>
                  </button>
                }
              </div>
            </div>
          }

          <!-- Filtros rápidos -->
          @if (config.showFilters && filteredColumns.length > 0) {
            <div class="quick-filters">
              @for (column of filteredColumns; track column.key) {
                <div class="filter-dropdown">
                  <button
                    class="filter-btn"
                    [class.active]="activeFilters[column.key]"
                    (click)="toggleFilterDropdown(column.key)"
                  >
                    <span>{{ column.label }}</span>
                    <span class="material-icons">arrow_drop_down</span>
                  </button>

                  @if (openFilter === column.key) {
                    <div class="filter-dropdown-content">
                      <div class="filter-options">
                        <input
                          type="text"
                          [(ngModel)]="columnFilters[column.key]"
                          (ngModelChange)="applyFilter(column.key, $event)"
                          placeholder="Filtrar {{ column.label }}..."
                          class="filter-input"
                        />
                        @if (getUniqueValues(column.key).length > 0) {
                          <div class="filter-values">
                            @for (
                              value of getUniqueValues(column.key);
                              track value
                            ) {
                              <div
                                class="filter-value"
                                (click)="toggleFilterValue(column.key, value)"
                              >
                                <span
                                  class="filter-checkbox"
                                  [class.checked]="
                                    isFilterValueSelected(column.key, value)
                                  "
                                >
                                  <span class="material-icons">check</span>
                                </span>
                                <span class="filter-value-text">{{
                                  formatValue(value, column)
                                }}</span>
                                <span class="filter-value-count">{{
                                  getValueCount(column.key, value)
                                }}</span>
                              </div>
                            }
                          </div>
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </div>
          }
        </div>

        <!-- Controles derecho -->
        <div class="controls-right">
          <!-- Cambiar vista -->
          <div class="view-toggle">
            <button
              class="view-btn"
              [class.active]="config.viewMode === 'table'"
              (click)="setViewMode('table')"
              title="Vista tabla"
            >
              <span class="material-icons">table_rows</span>
            </button>
            <button
              class="view-btn"
              [class.active]="config.viewMode === 'cards'"
              (click)="setViewMode('cards')"
              title="Vista tarjetas"
            >
              <span class="material-icons">grid_view</span>
            </button>
          </div>

          <!-- Ordenamiento -->
          @if (sortableColumns.length > 0) {
            <div class="sort-dropdown">
              <button class="sort-btn" (click)="toggleSortDropdown()">
                <span class="material-icons">sort</span>
                @if (sortColumn) {
                  <span>{{ getColumnLabel(sortColumn) }}</span>
                }
                <span class="material-icons">{{
                  sortDirection === 'asc' ? 'arrow_upward' : 'arrow_downward'
                }}</span>
              </button>
              @if (showSortDropdown) {
                <div class="sort-dropdown-content">
                  <div class="sort-options">
                    @for (column of sortableColumns; track column.key) {
                      <div class="sort-option" (click)="sortBy(column.key)">
                        <span class="sort-label">{{ column.label }}</span>
                        <span class="sort-icons">
                          <span
                            class="material-icons"
                            [class.active]="
                              sortColumn === column.key &&
                              sortDirection === 'asc'
                            "
                            >arrow_upward</span
                          >
                          <span
                            class="material-icons"
                            [class.active]="
                              sortColumn === column.key &&
                              sortDirection === 'desc'
                            "
                            >arrow_downward</span
                          >
                        </span>
                      </div>
                    }
                  </div>
                </div>
              }
            </div>
          }

          <!-- Mostrar/ocultar columnas -->
          <div class="column-toggle">
            <button class="column-btn" (click)="toggleColumnDropdown()">
              <span class="material-icons">view_column</span>
            </button>
            @if (showColumnDropdown) {
              <div class="column-dropdown-content">
                <div class="column-options">
                  @for (column of columns; track column.key) {
                    <div class="column-option">
                      <label class="column-checkbox">
                        <input
                          type="checkbox"
                          [checked]="!hiddenColumns.includes(column.key)"
                          (change)="toggleColumnVisibility(column.key)"
                        />
                        <span class="checkbox-visual"></span>
                        <span class="column-label">{{ column.label }}</span>
                      </label>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    }

    <!-- Vista tabla -->
    @if (config.viewMode === 'table') {
      <div
        class="table-view"
        #tableContainer
        [class.sticky-header]="config.stickyHeader"
      >
        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr>
                <!-- Checkbox selección multiple -->
                @if (config.selectable) {
                  <th class="select-col">
                    <label class="checkbox-wrapper">
                      <input
                        type="checkbox"
                        [checked]="allSelected"
                        (change)="toggleSelectAll($event)"
                      />
                      <span class="checkbox-visual"></span>
                    </label>
                  </th>
                }

                <!-- Columnas -->
                @for (column of visibleColumns; track column.key) {
                  <th
                    [style.width]="column.width"
                    [class.sortable]="column.sortable"
                    [class.active]="sortColumn === column.key"
                    (click)="column.sortable ? sortBy(column.key) : null"
                  >
                    <div
                      class="th-content"
                      [class]="'align-' + (column.align || 'center')"
                    >
                      <span>{{ column.label }}</span>
                      @if (column.sortable) {
                        <span class="sort-indicator">
                          @if (sortColumn === column.key) {
                            <span class="material-icons">
                              {{
                                sortDirection === 'asc'
                                  ? 'arrow_upward'
                                  : 'arrow_downward'
                              }}
                            </span>
                          }
                        </span>
                      }
                    </div>
                  </th>
                }

                <!-- Columna acciones -->
                @if (config.showActions && actions.length > 0) {
                  <th class="actions-col">Acciones</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (
                row of filteredData;
                track row.id || $index;
                let i = $index
              ) {
                <tr
                  [class.selected]="selectedRows.has(row.id || i)"
                  [class.even]="i % 2 === 0"
                  (click)="onRowClick(row, $event)"
                >
                  <!-- Checkbox -->
                  @if (config.selectable) {
                    <td class="select-col">
                      <label
                        class="checkbox-wrapper"
                        (click)="$event.stopPropagation()"
                      >
                        <input
                          type="checkbox"
                          [checked]="selectedRows.has(row.id || i)"
                          (change)="toggleRowSelection(row, i, $event)"
                        />
                        <span class="checkbox-visual"></span>
                      </label>
                    </td>
                  }

                  <!-- Celdas de datos -->
                  @for (column of visibleColumns; track column.key) {
                    <td [class]="'align-' + (column.align || 'center')">
                      <div class="cell-content">
                        @switch (column.type) {
                          @case ('text') {
                            <div
                              class="cell-content"
                              [class.align-left]="column.align === 'left'"
                              [class.align-center]="column.align === 'center'"
                              [class.align-right]="column.align === 'right'"
                            >
                              @if (column.render) {
                                <span
                                  [innerHTML]="
                                    column.render(row[column.key], row)
                                  "
                                ></span>
                              } @else {
                                {{ row[column.key] }}
                              }
                            </div>
                          }
                          @case ('number') {
                            <div
                              class="cell-content"
                              [class.align-left]="column.align === 'left'"
                              [class.align-center]="column.align === 'center'"
                              [class.align-right]="column.align === 'right'"
                            >
                              <span class="number-cell">
                                @if (column.render) {
                                  {{ column.render(row[column.key], row) }}
                                } @else {
                                  {{ formatNumber(row[column.key]) }}
                                }
                              </span>
                            </div>
                          }
                          @case ('date') {
                            <span class="date-cell">
                              @if (column.render) {
                                {{ column.render(row[column.key], row) }}
                              } @else {
                                {{ formatDate(row[column.key]) }}
                              }
                            </span>
                          }
                          @case ('boolean') {
                            <span class="boolean-cell">
                              <span
                                class="boolean-icon"
                                [class.true]="row[column.key]"
                              >
                                <span class="material-icons">
                                  {{
                                    row[column.key] ? 'check_circle' : 'cancel'
                                  }}
                                </span>
                              </span>
                            </span>
                          }
                          @case ('status') {
                            <span class="status-cell">
                              <span
                                class="status-badge"
                                [class]="
                                  'status-' + (row[column.key] || 'default')
                                "
                              >
                                {{ getStatusLabel(row[column.key]) }}
                              </span>
                            </span>
                          }
                          @case ('badge') {
                            <span class="badge-cell">
                              @if (column.render) {
                                <ng-container
                                  *ngIf="
                                    column.render(
                                      row[column.key],
                                      row
                                    ) as badgeData
                                  "
                                >
                                  <span
                                    class="badge"
                                    [ngClass]="badgeData.class"
                                  >
                                    {{ badgeData.text }}
                                  </span>
                                </ng-container>
                              } @else {
                                <span
                                  class="badge"
                                  [class]="
                                    'badge-' +
                                    (row[column.key]?.type || 'default')
                                  "
                                >
                                  {{
                                    row[column.key]?.label || row[column.key]
                                  }}
                                </span>
                              }
                            </span>
                          }
                          @case ('skills') {
                            <span class="skills-cell">
                              <div class="skills-container">
                                @if (isArray(row[column.key])) {
                                  @for (skill of row[column.key]; track skill) {
                                    <span
                                      class="skill-badge"
                                      [style.background-color]="
                                        getSkillColor(skill, column)
                                      "
                                    >
                                      {{ skill }}
                                    </span>
                                  }
                                } @else if (row[column.key]) {
                                  <span
                                    class="skill-badge"
                                    [style.background-color]="
                                      getSkillColor(row[column.key], column)
                                    "
                                  >
                                    {{ row[column.key] }}
                                  </span>
                                }
                              </div>
                            </span>
                          }
                          @default {
                            <span>
                              {{
                                column.render
                                  ? column.render(row[column.key], row)
                                  : row[column.key]
                              }}
                            </span>
                          }
                        }
                      </div>
                    </td>
                  }

                  <!-- Acciones -->
                  @if (config.showActions && actions.length > 0) {
                    <td class="actions-col">
                      <div class="action-buttons">
                        @for (action of getRowActions(row); track action.id) {
                          <button
                            class="action-btn"
                            [class]="'action-' + (action.color || 'primary')"
                            [title]="action.label"
                            [disabled]="action.disabled && action.disabled(row)"
                            (click)="onActionClick(action, row, $event)"
                          >
                            <span class="material-icons">{{
                              action.icon
                            }}</span>
                          </button>
                        }
                      </div>
                    </td>
                  }
                </tr>
              }

              <!-- Sin datos -->
              @if (filteredData.length === 0) {
                <tr>
                  <td [colSpan]="columnCount" class="no-data">
                    <div class="no-data-content">
                      <span class="material-icons">search_off</span>
                      <p>No se encontraron resultados</p>
                      @if (searchQuery || hasActiveFilters) {
                        <button
                          class="clear-all-btn"
                          (click)="clearAllFilters()"
                        >
                          Limpiar filtros
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Indicador de carga -->
        @if (loading) {
          <div class="loading-indicator">
            <div class="spinner"></div>
            <span>Cargando más datos...</span>
          </div>
        }
        <!-- Botón extra cuando hay 10 o más registros -->
        @if (data.length < totalItems) {
          <div class="table-extra-button">
            <button class="extra-btn" (click)="onExtraButtonClick()">
              Ver más resultados
            </button>
          </div>
        }
      </div>
    }

    <!-- Vista tarjetas -->
    <!-- Vista tarjetas -->
    <!-- Vista tarjetas - ESTILO CERTIFICACIONES -->
@if (config.viewMode === 'cards') {
  <div class="cards-view" #cardsContainer>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      @for (row of filteredData; track row.id || $index; let i = $index) {
        <div
          class="theme-card rounded-xl border theme-border overflow-hidden hover:shadow-lg transition-all cursor-pointer"
          [class.theme-card--selected]="selectedRows.has(row.id || i)"
          (click)="onCardClick(row, $event)"
        >
          <!-- Cabecera con imagen opcional -->
          @if (getCardImage(row)) {
            <div class="relative h-32 overflow-hidden bg-gradient-to-r from-gray-900 to-gray-800">
              <img
                [src]="getCardImage(row)"
                [alt]="getCardTitle(row)"
                class="w-full h-full object-cover"
              />
              <!-- Badge de selección si está seleccionado -->
              @if (config.selectable && selectedRows.has(row.id || i)) {
                <div class="absolute top-2 right-2">
                  <span class="material-icons text-white bg-green-500 rounded-full p-1">check_circle</span>
                </div>
              }
            </div>
          }

          <!-- Cabecera de la tarjeta -->
          <div class="p-4 border-b theme-border">
            <div class="flex items-start justify-between gap-2">
              <div class="flex items-center gap-3 min-w-0 flex-1">
                <!-- Ícono del emisor/tipo -->
                <div class="w-10 h-10 rounded-lg theme-gradient flex items-center justify-center flex-shrink-0">
                  <span class="material-icons text-white">{{ getCardIcon(row) }}</span>
                </div>
                <div class="min-w-0 flex-1">
                  <h4 class="font-semibold theme-text text-sm truncate">{{ getCardTitle(row) }}</h4>
                  <p class="text-xs theme-muted truncate">{{ getCardSubtitle(row) }}</p>
                </div>
              </div>
              @if (config.selectable) {
                <label class="checkbox-wrapper flex-shrink-0" (click)="$event.stopPropagation()">
                  <input
                    type="checkbox"
                    [checked]="selectedRows.has(row.id || i)"
                    (change)="toggleRowSelection(row, i, $event)"
                  />
                  <span class="checkbox-visual"></span>
                </label>
              }
            </div>
          </div>

          <!-- Contenido de la tarjeta -->
          <div class="p-4 space-y-3">
            <!-- Badges de estado/tipo -->
            <div class="flex flex-wrap gap-1.5">
              @for (badge of getCardBadges(row); track badge.text) {
                <span
                  class="px-2 py-0.5 rounded-full text-[10px] font-medium"
                  [ngClass]="badge.class"
                >
                  {{ badge.text }}
                </span>
              }
            </div>

            <!-- Campos dinámicos -->
            @for (column of visibleColumns; track column.key) {
              @if (!column.hideInCardView && !isExcludedFromCard(column.key)) {
                <div class="flex justify-between items-center text-xs">
                  <span class="theme-muted">{{ column.label }}</span>
                  <span class="theme-text font-medium">
                    <!-- Skills -->
                    @if (column.type === 'skills') {
                      <div class="flex flex-wrap gap-1 justify-end">
                        @if (isArray(row[column.key])) {
                          @for (skill of row[column.key].slice(0, 2); track skill) {
                            <span
                              class="px-1.5 py-0.5 rounded text-[9px] theme-bg theme-muted"
                              [style.background-color]="getSkillColor(skill, column)"
                            >
                              {{ skill }}
                            </span>
                          }
                          @if (row[column.key].length > 2) {
                            <span class="px-1.5 py-0.5 rounded text-[9px] theme-bg theme-muted">
                              +{{ row[column.key].length - 2 }}
                            </span>
                          }
                        }
                      </div>
                    }
                    <!-- Badge con render -->
                    @else if (column.type === 'badge' && column.render) {
                      @let badgeData = column.render(row[column.key], row);
                      @if (badgeData) {
                        <span class="px-1.5 py-0.5 rounded text-[10px]" [ngClass]="badgeData.class">
                          {{ badgeData.text }}
                        </span>
                      }
                    }
                    <!-- Fechas con ícono -->
                    @else if (column.type === 'date') {
                      <span class="flex items-center gap-1">
                        <span class="material-icons text-xs">event</span>
                        {{ formatCellValue(row[column.key], column) }}
                      </span>
                    }
                    <!-- Números con formato -->
                    @else if (column.type === 'number') {
                      <span class="font-semibold" [class.theme-status-good-text]="isPositiveValue(row[column.key])">
                        {{ formatCellValue(row[column.key], column) }}
                      </span>
                    }
                    <!-- Booleanos -->
                    @else if (column.type === 'boolean') {
                      <span class="flex items-center gap-1">
                        <span class="material-icons text-sm" [class.theme-status-good-text]="row[column.key]" [class.theme-muted]="!row[column.key]">
                          {{ row[column.key] ? 'check_circle' : 'cancel' }}
                        </span>
                      </span>
                    }
                    <!-- Texto normal -->
                    @else {
                      @if (column.render) {
                        <span [innerHTML]="column.render(row[column.key], row)"></span>
                      } @else {
                        {{ formatCellValue(row[column.key], column) }}
                      }
                    }
                  </span>
                </div>
              }
            }

            <!-- Progreso (si existe campo de progreso) -->
            @if (getProgressValue(row) !== null) {
              <div class="mt-2">
                <div class="flex justify-between text-[10px] mb-1">
                  <span class="theme-muted">Progreso</span>
                  <span class="theme-text">{{ getProgressValue(row) }}%</span>
                </div>
                <div class="theme-progress-bg rounded-full h-1.5 overflow-hidden">
                  <div
                    class="h-full rounded-full transition-all"
                    [ngClass]="getProgressBarClass(getProgressValue(row) || 0)"
                    [style.width.%]="getProgressValue(row)"
                  ></div>
                </div>
              </div>
            }
          </div>

          <!-- Footer con acciones -->
          @if (config.showActions && actions.length > 0) {
            <div class="p-3 border-t theme-border">
              <div class="flex gap-2 justify-end">
                @for (action of getRowActions(row); track action.id) {
                  <button
                    class="px-2 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1"
                    [class]="getActionButtonClass(action.color || 'primary')"
                    [disabled]="action.disabled && action.disabled(row)"
                    (click)="onActionClick(action, row, $event)"
                  >
                    <span class="material-icons text-sm">{{ action.icon }}</span>
                    <span class="hidden sm:inline">{{ action.label }}</span>
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- Sin datos -->
      @if (filteredData.length === 0) {
        <div class="glass-empty col-span-full">
          <div class="glass-empty__content">
            <span class="material-icons">search_off</span>
            <p>No se encontraron resultados</p>
            @if (searchQuery || hasActiveFilters) {
              <button class="glass-empty__btn" (click)="clearAllFilters()">
                Limpiar filtros
              </button>
            }
          </div>
        </div>
      }
    </div>

    <!-- Indicador de carga -->
    @if (loading) {
      <div class="glass-loading mt-4">
        <div class="glass-loading__spinner"></div>
        <span>Cargando más datos...</span>
      </div>
    }

    <!-- Botón extra -->
    @if (data.length < totalItems) {
      <div class="flex justify-center mt-6">
        <button class="extra-btn" (click)="onExtraButtonClick()">
          Ver más resultados
        </button>
      </div>
    }
  </div>
}

    <!-- Resumen y estadísticas -->
    @if (filteredData.length > 0) {
      <div class="table-footer">
        <div class="footer-left">
          <span class="item-count">
            Mostrando {{ filteredData.length }} de {{ totalItems }} elementos
            @if (searchQuery || hasActiveFilters) {
              <span class="filtered-count">
                (filtrado de {{ originalData.length }} elementos)
              </span>
            }
          </span>

          @if (config.selectable && selectedRows.size > 0) {
            <span class="selected-count">
              {{ selectedRows.size }} elementos seleccionados
            </span>
          }
        </div>

        <div class="footer-right">
          @if (selectedRows.size > 0) {
            <button class="bulk-action-btn">
              <span class="material-icons">playlist_add_check</span>
              Acción masiva
            </button>
          }
        </div>
      </div>
    }
  `,
})
export class TableComponent
  implements OnInit, AfterViewInit, OnDestroy, OnChanges
{
  @Input() columns: TableColumn[] = [];
  @Input() pageSelect = 0;
  @Input() data: any[] = [];
  @Input() actions: TableAction[] = [];
  @Input() config: TableConfig = {
    viewMode: 'table',
    itemsPerPage: 10,
    showFilters: true,
    showSearch: true,
    showActions: true,
    selectable: true,
    stickyHeader: true,
  };
  @Input() totalItems = 0;
  @Input() dataType?: string;

  // Eventos para backend
  @Output() rowClick = new EventEmitter<any>();
  @Output() actionClick = new EventEmitter<{ action: TableAction; row: any }>();
  @Output() loadMore = new EventEmitter<void>();
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() onBulkAction = new EventEmitter<any[]>();
  @Output() onPlusData = new EventEmitter<number>();

  // 🔥 NUEVOS: Eventos para backend
  @Output() sortChange = new EventEmitter<{
    sortBy: string;
    sortDir: string;
  }>();
  @Output() filterChange = new EventEmitter<Record<string, any>>();
  @Output() searchChange = new EventEmitter<string>();
  @Output() pageChange = new EventEmitter<number>();

  @ViewChild('tableContainer') tableContainer!: ElementRef;
  @ViewChild('cardsContainer') cardsContainer!: ElementRef;

  // Filtros y búsqueda
  searchQuery = '';
  columnFilters: Record<string, string> = {};
  activeFilters: Record<string, boolean> = {};
  selectedFilterValues: Record<string, Set<any>> = {};

  // Ordenamiento
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Estado UI
  openFilter = '';
  showSortDropdown = false;
  showColumnDropdown = false;
  hiddenColumns: string[] = [];
  loading = false;
  allSelected = false;

  // Selección
  selectedRows = new Set<string | number>();

  // Datos procesados
  originalData: any[] = [];
  filteredData: any[] = [];
  totalItemsData = 0;

  // Observables
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();
  private observer?: IntersectionObserver;

  private defaultSkillColors: Record<string, string> = {
    Angular: 'linear-gradient(135deg, #dd0031, #c3002f)',
    React: 'linear-gradient(135deg, #61dafb, #21a1f1)',
    'Vue.js': 'linear-gradient(135deg, #42b883, #35495e)',
    Vue: 'linear-gradient(135deg, #42b883, #35495e)',
    JavaScript: 'linear-gradient(135deg, #f7df1e, #d6ba00)',
    TypeScript: 'linear-gradient(135deg, #3178c6, #235a97)',
    HTML: 'linear-gradient(135deg, #e34c26, #c44121)',
    CSS: 'linear-gradient(135deg, #264de4, #1d3bb8)',
    'Node.js': 'linear-gradient(135deg, #339933, #267326)',
    Node: 'linear-gradient(135deg, #339933, #267326)',
    Python: 'linear-gradient(135deg, #3776ab, #2d618d)',
    Java: 'linear-gradient(135deg, #007396, #005a75)',
    SQL: 'linear-gradient(135deg, #336791, #2a577a)',
    Git: 'linear-gradient(135deg, #f1502f, #d14023)',
    Docker: 'linear-gradient(135deg, #2496ed, #1d7bc4)',
    AWS: 'linear-gradient(135deg, #ff9900, #e68900)',
  };

  ngOnInit() {
    this.initializeTable();
    this.setupSearchDebounce();
    this.loadConfiguration();
  }

  ngAfterViewInit() {
    this.setupInfiniteScroll();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.observer) {
      this.observer.disconnect();
    }
    this.searchSubject.complete();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['data']) {
      this.data = changes['data'].currentValue;
      this.filteredData = this.data;
      this.loading = false;
    }
    if (changes['pageSelect']) {
      this.pageSelect = changes['pageSelect'].currentValue;
    }
  }

  private initializeTable() {
    this.originalData = [...this.data];
    this.filteredData = [...this.data];
    this.totalItemsData = this.data.length;
    this.hiddenColumns = this.columns
      .filter((col) => col.hideInCardView)
      .map((col) => col.key);
    this.columns.forEach((col) => {
      if (col.filterable) {
        this.selectedFilterValues[col.key] = new Set();
      }
    });
  }

  private setupSearchDebounce() {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe({
        next: (query) => {
          // 🔥 Emitir evento para backend
          this.searchChange.emit(query);
          this.applySearch(query);
        },
        error: (error) => {
          console.error('Error in search:', error);
        },
      });
  }

  onSearchChange(query: string) {
    this.searchSubject.next(query);
  }

  clearSearch() {
    this.searchQuery = '';
    this.searchChange.emit('');
    this.applySearch('');
  }

  private setupInfiniteScroll() {
    const options = { root: null, rootMargin: '100px', threshold: 0.1 };
    this.observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !this.loading) {
          this.loadMoreData();
        }
      });
    }, options);

    setTimeout(() => {
      const observerTarget = document.createElement('div');
      observerTarget.className = 'scroll-observer';
      const container =
        this.config.viewMode === 'table'
          ? this.tableContainer?.nativeElement
          : this.cardsContainer?.nativeElement;
      if (container) {
        container.appendChild(observerTarget);
        this.observer?.observe(observerTarget);
      }
    });
  }

  get visibleColumns(): TableColumn[] {
    return this.columns.filter((col) => !this.hiddenColumns.includes(col.key));
  }

  get columnCount(): number {
    return (
      this.visibleColumns.length +
      (this.config.selectable ? 1 : 0) +
      (this.config.showActions && this.actions.length > 0 ? 1 : 0)
    );
  }

  get sortableColumns(): TableColumn[] {
    return this.columns.filter((col) => col.sortable);
  }

  get filteredColumns(): TableColumn[] {
    return this.columns.filter((col) => col.filterable);
  }

  get hasActiveFilters(): boolean {
    return (
      Object.keys(this.activeFilters).length > 0 ||
      Object.values(this.selectedFilterValues).some((set) => set.size > 0)
    );
  }

  private applySearch(query: string) {
    if (!query.trim()) {
      this.filteredData = this.applyFilters(this.originalData);
      return;
    }
    const searchLower = query.toLowerCase();
    const filtered = this.originalData.filter((row) => {
      return this.columns.some((column) => {
        const value = row[column.key];
        if (value == null) return false;
        return String(value).toLowerCase().includes(searchLower);
      });
    });
    this.filteredData = this.applyFilters(filtered);
  }

  applyFilter(columnKey: string, value: string) {
    this.columnFilters[columnKey] = value;
    this.emitFiltersToBackend();
    this.filteredData = this.applyFilters(this.originalData);
  }

  toggleFilterValue(columnKey: string, value: any) {
    if (!this.selectedFilterValues[columnKey]) {
      this.selectedFilterValues[columnKey] = new Set();
    }
    const filterSet = this.selectedFilterValues[columnKey];
    if (filterSet.has(value)) {
      filterSet.delete(value);
    } else {
      filterSet.add(value);
    }
    this.activeFilters[columnKey] = filterSet.size > 0;
    this.emitFiltersToBackend();
    this.filteredData = this.applyFilters(this.originalData);
  }

  private emitFiltersToBackend() {
    const filters: Record<string, any> = {};
    Object.keys(this.columnFilters).forEach((key) => {
      if (this.columnFilters[key]) {
        filters[key] = this.columnFilters[key];
      }
    });
    Object.keys(this.selectedFilterValues).forEach((key) => {
      if (this.selectedFilterValues[key]?.size > 0) {
        filters[key] = Array.from(this.selectedFilterValues[key]);
      }
    });
    this.filterChange.emit(filters);
  }

  private applyFilters(data: any[]): any[] {
    let filtered = [...data];
    if (this.searchQuery.trim()) {
      const searchLower = this.searchQuery.toLowerCase();
      filtered = filtered.filter((row) => {
        return this.columns.some((column) => {
          const value = row[column.key];
          if (value == null) return false;
          return String(value).toLowerCase().includes(searchLower);
        });
      });
    }
    Object.keys(this.selectedFilterValues).forEach((columnKey) => {
      const filterSet = this.selectedFilterValues[columnKey];
      if (filterSet.size > 0) {
        filtered = filtered.filter((row) => filterSet.has(row[columnKey]));
      }
    });
    Object.keys(this.columnFilters).forEach((columnKey) => {
      const filterText = this.columnFilters[columnKey];
      if (filterText?.trim()) {
        const filterLower = filterText.toLowerCase();
        filtered = filtered.filter((row) => {
          const value = row[columnKey];
          if (value == null) return false;
          return String(value).toLowerCase().includes(filterLower);
        });
      }
    });
    if (this.sortColumn) {
      filtered.sort((a, b) => {
        const aValue = a[this.sortColumn];
        const bValue = b[this.sortColumn];
        if (aValue === bValue) return 0;
        const comparison = aValue < bValue ? -1 : 1;
        return this.sortDirection === 'asc' ? comparison : -comparison;
      });
    }
    return filtered;
  }

  // 🔥 Método de ordenamiento modificado para emitir evento al backend
  sortBy(columnKey: string) {
    if (this.sortColumn === columnKey) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = columnKey;
      this.sortDirection = 'asc';
    }
    // Emitir evento para backend
    this.sortChange.emit({
      sortBy: this.sortColumn,
      sortDir: this.sortDirection,
    });
    this.filteredData = this.applyFilters(this.filteredData);
    this.showSortDropdown = false;
  }

  toggleFilterDropdown(columnKey: string) {
    this.openFilter = this.openFilter === columnKey ? '' : columnKey;
    this.showSortDropdown = false;
    this.showColumnDropdown = false;
  }

  toggleSortDropdown() {
    this.showSortDropdown = !this.showSortDropdown;
    this.openFilter = '';
    this.showColumnDropdown = false;
  }

  toggleColumnDropdown() {
    this.showColumnDropdown = !this.showColumnDropdown;
    this.openFilter = '';
    this.showSortDropdown = false;
  }

  setViewMode(mode: 'table' | 'cards') {
    this.config.viewMode = mode;
    if (this.observer) {
      this.observer.disconnect();
      setTimeout(() => this.setupInfiniteScroll());
    }
  }

  toggleColumnVisibility(columnKey: string) {
    const index = this.hiddenColumns.indexOf(columnKey);
    if (index > -1) {
      this.hiddenColumns.splice(index, 1);
    } else {
      this.hiddenColumns.push(columnKey);
    }
  }

  toggleSelectAll(event: Event) {
    const checked = (event.target as HTMLInputElement).checked;
    this.allSelected = checked;
    if (checked) {
      this.filteredData.forEach((row, index) => {
        this.selectedRows.add(row.id || index);
      });
    } else {
      this.selectedRows.clear();
    }
    this.emitSelectionChange();
  }

  toggleRowSelection(row: any, index: number, event: Event) {
    const id = row.id || index;
    if (this.selectedRows.has(id)) {
      this.selectedRows.delete(id);
    } else {
      this.selectedRows.add(id);
    }
    this.allSelected = this.selectedRows.size === this.filteredData.length;
    this.emitSelectionChange();
  }

  private emitSelectionChange() {
    const selectedData = this.filteredData.filter((row, index) =>
      this.selectedRows.has(row.id || index),
    );
    this.selectionChange.emit(selectedData);
  }

  formatValue(value: any, column: TableColumn): string {
    if (value == null) return '-';
    switch (column.type) {
      case 'date':
        return this.formatDate(value);
      case 'number':
        return this.formatNumber(value);
      case 'boolean':
        return value ? 'Sí' : 'No';
      default:
        return String(value);
    }
  }

  formatCellValue(value: any, column: TableColumn): string {
    if (column.render) {
      return column.render(value, {});
    }
    return this.formatValue(value, column);
  }

  formatDate(value: any): string {
    if (!value) return '-';
    const date = new Date(value);
    return date.toLocaleDateString();
  }

  formatNumber(value: any): string {
    if (value == null) return '-';
    return new Intl.NumberFormat().format(value);
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      active: 'Activo',
      inactive: 'Inactivo',
      pending: 'Pendiente',
      completed: 'Completado',
      failed: 'Fallido',
      success: 'Éxito',
      warning: 'Advertencia',
      error: 'Error',
    };
    return labels[status] || status || 'Desconocido';
  }

  getSkillColor(skill: string, column: TableColumn): string {
    if (column.skillColors && column.skillColors[skill]) {
      return column.skillColors[skill];
    }
    if (this.defaultSkillColors[skill]) {
      return this.defaultSkillColors[skill];
    }
    return this.generateColorFromString(skill);
  }

  private generateColorFromString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    const saturation = 70 + Math.abs(hash % 20);
    const lightness = 45 + Math.abs(hash % 15);
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }

  getUniqueValues(columnKey: string): any[] {
    const values = new Set();
    this.originalData.forEach((row) => {
      if (row[columnKey] != null) {
        values.add(row[columnKey]);
      }
    });
    return Array.from(values).slice(0, 20);
  }

  getValueCount(columnKey: string, value: any): number {
    return this.originalData.filter((row) => row[columnKey] === value).length;
  }

  isFilterValueSelected(columnKey: string, value: any): boolean {
    return this.selectedFilterValues[columnKey]?.has(value) || false;
  }

  getColumnLabel(columnKey: string): string {
    const column = this.columns.find((col) => col.key === columnKey);
    return column?.label || columnKey;
  }

  getRowActions(row: any): TableAction[] {
    return this.actions.filter((action) => {
      if (action.condition && !action.condition(row)) return false;
      return true;
    });
  }

  getCardTitle(row: any): string {
    const titleColumn = this.columns.find(
      (col) => col.type === 'text' && !col.hideInCardView,
    );
    return titleColumn ? row[titleColumn.key] : 'Elemento';
  }

  getStatusColumn(): TableColumn | undefined {
    return this.columns.find((col) => col.type === 'status');
  }

  onRowClick(row: any, event?: MouseEvent) {
    if (event && (event.target as HTMLElement).closest('.checkbox-wrapper'))
      return;
    if (event && (event.target as HTMLElement).closest('.action-btn')) return;
    if (event && (event.target as HTMLElement).closest('.skill-badge')) return;
    this.rowClick.emit(row);
  }

  onCardClick(row: any, event: MouseEvent) {
    if ((event.target as HTMLElement).closest('.checkbox-wrapper')) return;
    if ((event.target as HTMLElement).closest('.card-action-btn')) return;
    if ((event.target as HTMLElement).closest('.skill-badge')) return;
    this.rowClick.emit(row);
  }

  onActionClick(action: TableAction, row: any, event: Event) {
    event.stopPropagation();
    this.actionClick.emit({ action, row });
  }

  clearAllFilters() {
    this.searchQuery = '';
    this.columnFilters = {};
    this.activeFilters = {};
    this.selectedFilterValues = {};
    this.filterChange.emit({});
    this.searchChange.emit('');
    this.filteredData = [...this.originalData];
  }

  private loadMoreData() {
    if (this.loading) return;
    this.loadMore.emit();
    setTimeout(() => {
      this.loading = false;
    }, 1000);
  }

  updateData(newData: any[]) {
    this.originalData = [...newData];
    this.filteredData = this.applyFilters(this.originalData);
    this.totalItemsData = newData.length;
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }

  private loadConfiguration() {
    if (
      (!this.columns || this.columns.length === 0) &&
      this.dataType &&
      this.data.length > 0
    ) {
      switch (this.dataType) {
        case 'courses':
          this.loadCourseConfiguration();
          break;
      }
    }
  }

  private loadCourseConfiguration() {
    if (!this.columns || this.columns.length === 0) {
      const sample = this.data[0];
      this.columns = this.generateDynamicColumns(sample, {
        excludeKeys: ['xp', 'level', 'decayRate'],
        customLabels: {
          code: 'Código del Curso',
          name: 'Nombre Completo',
          active: 'Estado Activo',
        },
        customTypes: { difficulty: 'badge', category: 'badge' },
      });
    }
  }

  generateDynamicColumns(
    sampleObject: any,
    options?: {
      excludeKeys?: string[];
      customLabels?: Record<string, string>;
      customTypes?: Record<string, TableColumn['type']>;
      customWidths?: Record<string, string>;
    },
  ): TableColumn[] {
    const {
      excludeKeys = [],
      customLabels = {},
      customTypes = {},
      customWidths = {},
    } = options || {};
    const columns: TableColumn[] = [];
    Object.keys(sampleObject).forEach((key) => {
      if (excludeKeys.includes(key)) return;
      const value = sampleObject[key];
      const column: TableColumn = {
        key,
        label: customLabels[key] || this.formatKeyToLabel(key),
        type: customTypes[key] || this.inferType(value, key),
        sortable: this.isSortable(value, key),
        filterable: this.isFilterable(value, key),
        width: customWidths[key] || this.inferWidth(value, key),
        align: this.inferAlignment(value, key),
        hideInCardView: this.shouldHideInCardView(key, value),
      };
      if (!column.render) {
        column.render = this.getDefaultRenderer(key, column.type);
      }
      columns.push(column);
    });
    return columns;
  }

  private formatKeyToLabel(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/_/g, ' ')
      .replace(/^./, (str) => str.toUpperCase())
      .trim();
  }

  private inferType(value: any, key: string): TableColumn['type'] {
    if (key.toLowerCase().includes('status')) return 'status';
    if (
      key.toLowerCase().includes('active') ||
      key.toLowerCase().includes('enabled')
    )
      return 'boolean';
    if (typeof value === 'number') {
      if (
        key.toLowerCase().includes('date') ||
        key.toLowerCase().includes('time')
      )
        return 'date';
      return 'number';
    }
    if (typeof value === 'boolean') return 'boolean';
    if (value instanceof Date || this.isValidDate(value)) return 'date';
    if (Array.isArray(value)) {
      if (value.length > 0 && typeof value[0] === 'string') return 'skills';
      return 'text';
    }
    return 'text';
  }

  private isValidDate(value: any): boolean {
    if (!value) return false;
    try {
      const date = new Date(value);
      return !isNaN(date.getTime());
    } catch {
      return false;
    }
  }

  private isSortable(value: any, key: string): boolean {
    if (Array.isArray(value)) return false;
    if (value && typeof value === 'object') return false;
    return true;
  }

  private isFilterable(value: any, key: string): boolean {
    if (Array.isArray(value)) return false;
    if (value && typeof value === 'object') return false;
    return true;
  }

  private inferWidth(value: any, key: string): string {
    if (typeof value === 'number') return '100px';
    if (typeof value === 'boolean') return '80px';
    if (this.inferType(value, key) === 'date') return '150px';
    if (Array.isArray(value)) return '200px';
    if (key.length > 10) return '200px';
    return '150px';
  }

  private inferAlignment(value: any, key: string): 'left' | 'center' | 'right' {
    if (typeof value === 'number') return 'right';
    if (typeof value === 'boolean') return 'center';
    return 'left';
  }

  private shouldHideInCardView(key: string, value: any): boolean {
    const hiddenKeys = ['id', 'description', 'details', 'content'];
    return (
      hiddenKeys.includes(key) ||
      (typeof value === 'string' && value.length > 100) ||
      Array.isArray(value)
    );
  }

  private getDefaultRenderer(key: string, type: TableColumn['type']) {
    switch (type) {
      case 'date':
        return (value: any) => {
          if (!value) return '-';
          try {
            return new Date(value).toLocaleDateString('es-ES', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            });
          } catch {
            return value;
          }
        };
      case 'number':
        return (value: any) => {
          if (value === null || value === undefined) return '-';
          if (
            key.toLowerCase().includes('cost') ||
            key.toLowerCase().includes('price')
          ) {
            return `$${parseFloat(value).toFixed(2)}`;
          }
          if (
            key.toLowerCase().includes('percent') ||
            key.toLowerCase().includes('rate')
          ) {
            return `${value}%`;
          }
          return new Intl.NumberFormat('es-ES').format(value);
        };
      case 'boolean':
        return (value: any) => {
          if (value === null || value === undefined) return '-';
          return value ? 'Sí' : 'No';
        };
      case 'status':
        return (value: any) => {
          const statusMap: Record<string, string> = {
            active: 'Activo',
            inactive: 'Inactivo',
            pending: 'Pendiente',
            completed: 'Completado',
            failed: 'Fallido',
          };
          return statusMap[value] || value;
        };
      case 'skills':
        return (value: any) => {
          if (Array.isArray(value)) {
            return (
              value.slice(0, 3).join(', ') + (value.length > 3 ? '...' : '')
            );
          }
          return value;
        };
      default:
        return (value: any) => {
          if (Array.isArray(value)) {
            return (
              value.slice(0, 3).join(', ') + (value.length > 3 ? '...' : '')
            );
          }
          return value;
        };
    }
  }

  onExtraButtonClick() {
    this.loading = true;
    this.onPlusData.emit(1);
  }

  // Obtiene la imagen de la tarjeta (busca en múltiples propiedades posibles)
  getCardImage(row: any): string | null {
    // Buscar en diferentes propiedades comunes de imagen
    if (row.img) return row.img;
    if (row.product?.img) return row.product.img;
    if (row.product?.photo) return row.product.photo;
    if (row.product?.picture) return row.product.picture;
    if (row.product?.avatar) return row.product.avatar;
    if (row.icon && row.icon.startsWith('http')) return row.icon;
    if (row.thumbnail) return row.thumbnail;

    return null;
  }

  // Agregar estos métodos a tu TableComponent

// Obtener ícono para la tarjeta basado en el tipo de datos
getCardIcon(row: any): string {
  // Buscar en propiedades comunes de ícono
  if (row.icon && typeof row.icon === 'string') return row.icon;
  if (row.type) {
    const iconMap: Record<string, string> = {
      course: 'school',
      certification: 'verified',
      job: 'work',
      product: 'shopping_cart',
      building: 'business',
      default: 'inventory_2'
    };
    return iconMap[row.type] ;
  }
  // Buscar primera columna de tipo text para inferir
  const textColumn = this.columns.find(col => col.type === 'text');
  if (textColumn && row[textColumn.key]) {
    return 'description';
  }
  return 'inventory_2';
}

// Obtener subtítulo de la tarjeta
getCardSubtitle(row: any): string {
  // Buscar campos comunes para subtítulo
  if (row.issuer) return row.issuer;
  if (row.company) return row.company;
  if (row.author) return row.author;
  if (row.category) return row.category;
  if (row.status) return this.getStatusLabel(row.status);

  // Buscar segunda columna de tipo text
  const textColumns = this.columns.filter(col => col.type === 'text');
  if (textColumns.length > 1 && row[textColumns[1].key]) {
    return row[textColumns[1].key];
  }
  return '';
}

// Obtener badges para mostrar en la tarjeta
getCardBadges(row: any): Array<{ text: string; class: string }> {
  const badges: Array<{ text: string; class: string }> = [];

  // Badge de estado si existe
  const statusColumn = this.columns.find(col => col.type === 'status');
  if (statusColumn && row[statusColumn.key]) {
    const status = row[statusColumn.key];
    badges.push({
      text: this.getStatusLabel(status),
      class: this.getStatusBadgeClass(status)
    });
  }

  // Badge de categoría/tipo
  const categoryColumns = ['category', 'type', 'level', 'difficulty'];
  for (const catKey of categoryColumns) {
    if (row[catKey]) {
      badges.push({
        text: row[catKey],
        class: 'theme-tag-info'
      });
      break;
    }
  }

  return badges;
}

// Obtener clase del badge según estado
getStatusBadgeClass(status: string): string {
  const classes: Record<string, string> = {
    active: 'theme-status-good',
    inactive: 'theme-status-bad',
    pending: 'theme-status-warning',
    completed: 'theme-status-good',
    in_progress: 'theme-status-info',
    expired: 'theme-status-bad'
  };
  return classes[status] || 'theme-status-info';
}

// Obtener valor de progreso (busca campos comunes)
getProgressValue(row: any): number | null {
  if (row.progress !== undefined) return row.progress;
  if (row.percentage !== undefined) return row.percentage;
  if (row.completion !== undefined) return row.completion;
  if (row.validity !== undefined) return row.validity;
  return null;
}

// Obtener clase de la barra de progreso
getProgressBarClass(progress: number): string {
  if (progress >= 75) return 'theme-progress-excellent';
  if (progress >= 50) return 'theme-progress-good';
  if (progress >= 25) return 'theme-progress-warning';
  return 'theme-progress-bad';
}

// Verificar si el valor es positivo (para números)
isPositiveValue(value: any): boolean {
  if (typeof value === 'number') return value > 0;
  if (typeof value === 'string') {
    const num = parseFloat(value);
    return !isNaN(num) && num > 0;
  }
  return false;
}

// Verificar si una columna debe ser excluida de la tarjeta
isExcludedFromCard(key: string): boolean {
  const excludeKeys = ['id', 'createdAt', 'updatedAt', 'deletedAt'];
  return excludeKeys.includes(key);
}

// Obtener clase del botón de acción
getActionButtonClass(color: string): string {
  const classes: Record<string, string> = {
    primary: 'theme-btn',
    danger: 'theme-status-bad-text bg-red-500/10 hover:bg-red-500/20',
    warning: 'theme-status-warning-text bg-yellow-500/10 hover:bg-yellow-500/20',
    success: 'theme-status-good-text bg-green-500/10 hover:bg-green-500/20',
    info: 'theme-status-info-text bg-blue-500/10 hover:bg-blue-500/20'
  };
  return classes[color] ;
}
}

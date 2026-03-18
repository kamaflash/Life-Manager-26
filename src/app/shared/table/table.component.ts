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
  skillColors?: { [key: string]: string }; // Colores personalizados para habilidades
}

export interface TableAction {
  id: string;
  label: string;
  icon: string;
  color?: 'primary' | 'danger' | 'warning' | 'success' | 'info';
  condition?: (row: any) => boolean;
  disabled?: (row: any) => boolean;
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
                            <span>
                              @if (column.render) {
                                <span
                                  [innerHTML]="
                                    column.render(row[column.key], row)
                                  "
                                ></span>
                              } @else {
                                {{ row[column.key] }}
                              }
                            </span>
                          }
                          @case ('number') {
                            <span class="number-cell">
                              @if (column.render) {
                                {{ column.render(row[column.key], row) }}
                              } @else {
                                {{ formatNumber(row[column.key]) }}
                              }
                            </span>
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
                            <span class="action-label">{{ action.label }}</span>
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
@if (config.viewMode === 'cards') {
  <div class="cards-view" #cardsContainer>
    <div class="cards-grid">
      @for (row of filteredData; track row.id || $index; let i = $index) {
        <div
          class="auth-card"
          [class.selected]="selectedRows.has(row.id || i)"
          (click)="onCardClick(row, $event)"
        >
          <!-- Cabecera de la tarjeta -->
          <div class="card-header">
            @if (config.selectable) {
              <label class="checkbox-wrapper" (click)="$event.stopPropagation()">
                <input
                  type="checkbox"
                  [checked]="selectedRows.has(row.id || i)"
                  (change)="toggleRowSelection(row, i, $event)"
                />
                <span class="checkbox-visual"></span>
              </label>
            }
            <h3 class="card-title">{{ getCardTitle(row) }}</h3>
          </div>

          <!-- Contenido de la tarjeta -->
          <div class="card-content">
            <div class="card-fields">
              @for (column of visibleColumns; track column.key) {
                @if (!column.hideInCardView) {
                  <div class="card-field">
                    <span class="field-label">{{ column.label }}:</span>
                    <span class="field-value">
                      <!-- Skills -->
                      @if (column.type === 'skills') {
                        <div class="skills-container">
                          @if (isArray(row[column.key])) {
                            @for (skill of row[column.key]; track skill) {
                              <span
                                class="skill-badge"
                                [style.background-color]="getSkillColor(skill, column)"
                              >
                                {{ skill }}
                              </span>
                            }
                          } @else if (row[column.key]) {
                            <span
                              class="skill-badge"
                              [style.background-color]="getSkillColor(row[column.key], column)"
                            >
                              {{ row[column.key] }}
                            </span>
                          }
                        </div>
                      }

                      <!-- Badge con render (envuelto en badge-cell) -->
                      @else if (column.type === 'badge' && column.render) {
                        <span class="badge-cell">
                          <ng-container *ngIf="column.render(row[column.key], row) as badgeData">
                            <span class="badge" [ngClass]="badgeData.class">
                              {{ badgeData.text }}
                            </span>
                          </ng-container>
                        </span>
                      }

                      <!-- Texto con render (para iconos) -->
                      @else if (column.type === 'text' && column.render) {
                        <span class="icon-text" [innerHTML]="column.render(row[column.key], row)"></span>
                      }

                      <!-- Resto de casos: render por defecto o valor directo -->
                      @else {
                        {{ column.render ? column.render(row[column.key], row) : formatCellValue(row[column.key], column) }}
                      }
                    </span>
                  </div>
                }
              }
            </div>
          </div>

          <!-- Pie de tarjeta con acciones -->
          @if (config.showActions && actions.length > 0) {
            <div class="card-footer">
              <div class="card-actions">
                @for (action of getRowActions(row); track action.id) {
                  <button
                    class="card-action-btn"
                    [class]="'action-' + (action.color || 'primary')"
                    [title]="action.label"
                    [disabled]="action.disabled && action.disabled(row)"
                    (click)="onActionClick(action, row, $event)"
                  >
                    <span class="material-icons">{{ action.icon }}</span>
                    @if (action.label.length < 15) {
                      <span>{{ action.label }}</span>
                    }
                  </button>
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- Sin datos -->
      @if (filteredData.length === 0) {
        <div class="no-data-cards">
          <div class="no-data-content">
            <span class="material-icons">search_off</span>
            <p>No se encontraron resultados</p>
            @if (searchQuery || hasActiveFilters) {
              <button class="clear-all-btn" (click)="clearAllFilters()">
                Limpiar filtros
              </button>
            }
          </div>
        </div>
      }
    </div>

    <!-- Indicador de carga -->
    @if (loading) {
      <div class="loading-indicator">
        <div class="spinner"></div>
        <span>Cargando más datos...</span>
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
  styles: [
    `
      /* Variables del theme */
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }

      /* Controles superiores */
      .table-controls {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        margin-bottom: 1rem;
        flex-wrap: wrap;
        gap: 1rem;
      }

      .controls-left {
        display: flex;
        flex: 1;
        min-width: 300px;
        gap: 0.75rem;
        flex-wrap: wrap;
      }

      .controls-right {
        display: flex;
        gap: 0.5rem;
        align-items: center;
      }

      /* Búsqueda */
      .search-container {
        flex: 1;
        min-width: 250px;
      }

      .search-input-wrapper {
        position: relative;
        display: flex;
        align-items: center;
      }

      .search-icon {
        position: absolute;
        left: 0.75rem;
        color: var(--muted);
        font-size: 1.25rem;
      }

      .search-input {
        width: 100%;
        padding: 0.5rem 2.5rem 0.5rem 2.5rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.875rem;
        transition: all 0.2s ease;
      }

      .search-input:focus {
        outline: none;
        border-color: var(--muted);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
      }

      .search-input::placeholder {
        color: var(--muted);
      }

      .search-clear-btn {
        position: absolute;
        right: 0.5rem;
        background: transparent;
        border: none;
        color: var(--muted);
        cursor: pointer;
        padding: 0.25rem;
        border-radius: 0.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .search-clear-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      /* Filtros rápidos */
      .quick-filters {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .filter-dropdown {
        position: relative;
      }

      .filter-btn {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.5rem 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;
      }

      .filter-btn:hover {
        background: var(--btn-bg-hover);
      }

      .filter-btn.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
      }

      .filter-dropdown-content {
        position: absolute;
        top: calc(100% + 0.25rem);
        left: 0;
        min-width: 250px;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        box-shadow: 0 10px 25px rgba(2, 6, 23, 0.3);
        z-index: 100;
        padding: 0.75rem;
      }

      .filter-input {
        width: 100%;
        padding: 0.5rem 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.375rem;
        color: var(--text);
        font-size: 0.875rem;
        margin-bottom: 0.75rem;
      }

      .filter-values {
        max-height: 200px;
        overflow-y: auto;
      }

      .filter-value {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem;
        border-radius: 0.375rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .filter-value:hover {
        background: var(--dropdown-hover);
      }

      .filter-checkbox {
        width: 18px;
        height: 18px;
        border: 2px solid var(--btn-primary-border);
        border-radius: 0.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
        flex-shrink: 0;
      }

      .filter-checkbox.checked {
        background: var(--header-grad);
        border-color: transparent;
      }

      .filter-checkbox .material-icons {
        font-size: 14px;
        color: white;
        opacity: 0;
        transition: opacity 0.2s ease;
      }

      .filter-checkbox.checked .material-icons {
        opacity: 1;
      }

      .filter-value-text {
        flex: 1;
        font-size: 0.875rem;
        color: var(--text);
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .filter-value-count {
        font-size: 0.75rem;
        color: var(--muted);
        background: var(--btn-bg);
        padding: 0.125rem 0.375rem;
        border-radius: 0.75rem;
      }

      /* Botones de vista */
      .view-toggle {
        display: flex;
        gap: 0.125rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.125rem;
      }

      .view-btn {
        padding: 0.5rem;
        background: transparent;
        border: none;
        border-radius: 0.375rem;
        color: var(--muted);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .view-btn:hover {
        color: var(--text);
        background: var(--btn-bg-hover);
      }

      .view-btn.active {
        background: var(--header-grad);
        color: white;
      }

      /* Dropdowns */
      .sort-dropdown,
      .column-toggle {
        position: relative;
      }

      .sort-btn,
      .column-btn {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.5rem 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .sort-btn:hover,
      .column-btn:hover {
        background: var(--btn-bg-hover);
      }

      .sort-dropdown-content,
      .column-dropdown-content {
        position: absolute;
        top: calc(100% + 0.25rem);
        right: 0;
        min-width: 200px;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        box-shadow: 0 10px 25px rgba(2, 6, 23, 0.3);
        z-index: 100;
        padding: 0.75rem;
      }

      .sort-options,
      .column-options {
        max-height: 300px;
        overflow-y: auto;
      }

      .sort-option {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem;
        border-radius: 0.375rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .sort-option:hover {
        background: var(--dropdown-hover);
      }

      .sort-label {
        font-size: 0.875rem;
        color: var(--text);
      }

      .sort-icons {
        display: flex;
        gap: 0.25rem;
      }

      .sort-icons .material-icons {
        font-size: 16px;
        color: var(--muted);
      }

      .sort-icons .material-icons.active {
        color: var(--text);
      }

      .column-option {
        padding: 0.5rem;
      }

      .column-checkbox {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
      }

      .column-checkbox input {
        display: none;
      }

      .column-checkbox .checkbox-visual {
        width: 16px;
        height: 16px;
        border: 2px solid var(--btn-primary-border);
        border-radius: 0.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .column-checkbox input:checked + .checkbox-visual {
        background: var(--header-grad);
        border-color: transparent;
      }

      .column-checkbox input:checked + .checkbox-visual::after {
        content: '';
        width: 8px;
        height: 8px;
        background: white;
        border-radius: 1px;
      }

      .column-label {
        font-size: 0.875rem;
        color: var(--text);
      }

      /* Vista tabla */
      .table-view {
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
        background: var(--dropdown-bg);
        position: relative;
      }

      .table-view.sticky-header thead {
        position: sticky;
        top: 0;
        z-index: 10;
      }

      .table-responsive {
        overflow-x: auto;
      }

      .data-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.875rem;
      }

      .data-table thead {
        background: var(--btn-bg);
        border-bottom: 2px solid var(--btn-primary-border);
      }

      .data-table th {
        padding: 0.75rem 1rem;
        font-weight: 600;
        text-align: left;
        color: var(--text);
        white-space: nowrap;
        position: relative;
      }

      .data-table th.sortable {
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .data-table th.sortable:hover {
        background: var(--btn-bg-hover);
      }

      .data-table th.active {
        background: var(--header-grad);
        color: white;
      }

      .th-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .th-content.align-center {
        justify-content: center;
      }

      .th-content.align-right {
        justify-content: flex-end;
      }

      .sort-indicator {
        display: flex;
        align-items: center;
      }

      .data-table tbody tr {
        border-bottom: 1px solid var(--btn-primary-border);
        transition: all 0.2s ease;
        cursor: pointer;
      }

      .data-table tbody tr:hover {
        background: var(--dropdown-hover);
      }

      .data-table tbody tr.selected {
        background: rgba(99, 102, 241, 0.1);
      }

      .data-table td {
        padding: 0.75rem 1rem;
        color: var(--text);
        vertical-align: middle;
      }

      .data-table td.align-center {
        text-align: center;
      }

      .data-table td.align-center .cell-content {
        justify-content: center;
      }

      .data-table td.align-right .cell-content {
        justify-content: flex-end;
      }

      .data-table td.align-left .cell-content {
        justify-content: flex-start;
      }

      .cell-content > span {
        display: inline-flex;
        align-items: center;
      }

      .data-table td.align-right {
        text-align: right;
      }

      .select-col {
        width: 40px;
        text-align: center;
      }

      .checkbox-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      }

      .checkbox-wrapper input {
        display: none;
      }

      .checkbox-wrapper .checkbox-visual {
        width: 18px;
        height: 18px;
        border: 2px solid var(--btn-primary-border);
        border-radius: 0.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .checkbox-wrapper input:checked + .checkbox-visual {
        background: var(--header-grad);
        border-color: transparent;
      }

      .checkbox-wrapper input:checked + .checkbox-visual::after {
        content: '';
        width: 10px;
        height: 10px;
        background: white;
        border-radius: 2px;
      }

      .cell-content {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
      }

      .date-cell {
        white-space: nowrap;
      }

      .boolean-cell .boolean-icon {
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      .boolean-cell .boolean-icon.true {
        background: rgba(34, 197, 94, 0.1);
        color: #22c55e;
      }

      .status-cell .status-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .status-default {
        background: var(--btn-bg);
        color: var(--text);
      }

      .status-success {
        background: rgba(34, 197, 94, 0.2);
        color: #22c55e;
      }

      .status-warning {
        background: rgba(245, 158, 11, 0.2);
        color: #f59e0b;
      }

      .status-error {
        background: rgba(239, 68, 68, 0.2);
        color: #ef4444;
      }

      .status-info {
        background: rgba(59, 130, 246, 0.2);
        color: #3b82f6;
      }

      .badge-cell .badge {
        display: inline-block;
        padding: 0.25rem 0.5rem;
        border-radius: 0.375rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .badge-default {
        background: var(--btn-bg);
        color: var(--text);
      }

      .badge-primary {
        background: var(--header-grad);
        color: white;
      }

      .badge-secondary {
        background: rgba(100, 116, 139, 0.2);
        color: #64748b;
      }

      /* Skills Badges */
      .skills-cell {
        padding: 0.5rem 0;
      }

      .skills-container {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
        align-items: center;
      }

      .skill-badge {
        display: inline-block;
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.7rem;
        font-weight: 500;
        color: white;
        white-space: nowrap;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
        transition: all 0.2s ease;
      }

      .skill-badge:hover {
        transform: translateY(-1px);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.15);
      }

      /* Colores por defecto para habilidades */
      .skill-angular {
        background: linear-gradient(135deg, #dd0031, #c3002f);
      }

      .skill-react {
        background: linear-gradient(135deg, #61dafb, #21a1f1);
      }

      .skill-vue {
        background: linear-gradient(135deg, #42b883, #35495e);
      }

      .skill-javascript {
        background: linear-gradient(135deg, #f7df1e, #d6ba00);
        color: #333;
      }

      .skill-typescript {
        background: linear-gradient(135deg, #3178c6, #235a97);
      }

      .skill-node {
        background: linear-gradient(135deg, #339933, #267326);
      }

      .skill-python {
        background: linear-gradient(135deg, #3776ab, #2d618d);
      }

      .skill-java {
        background: linear-gradient(135deg, #007396, #005a75);
      }

      .skill-html {
        background: linear-gradient(135deg, #e34c26, #c44121);
      }

      .skill-css {
        background: linear-gradient(135deg, #264de4, #1d3bb8);
      }

      .skill-sql {
        background: linear-gradient(135deg, #336791, #2a577a);
      }

      .skill-git {
        background: linear-gradient(135deg, #f1502f, #d14023);
      }

      .skill-docker {
        background: linear-gradient(135deg, #2496ed, #1d7bc4);
      }

      .skill-aws {
        background: linear-gradient(135deg, #ff9900, #e68900);
      }

      .actions-col {
        width: 150px;
      }

      .action-buttons {
        display: flex;
        gap: 0.25rem;
        flex-wrap: wrap;
      }

      .action-btn {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0.5rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.375rem;
        color: var(--text);
        font-size: 0.75rem;
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;
      }

      .action-btn:hover:not(:disabled) {
        background: var(--btn-bg-hover);
        transform: translateY(-1px);
      }

      .action-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .action-primary {
        background: rgba(99, 102, 241, 0.1);
        border-color: rgba(99, 102, 241, 0.2);
        color: #6366f1;
      }

      .action-danger {
        background: rgba(239, 68, 68, 0.1);
        border-color: rgba(239, 68, 68, 0.2);
        color: #ef4444;
      }

      .action-success {
        background: rgba(34, 197, 94, 0.1);
        border-color: rgba(34, 197, 94, 0.2);
        color: #22c55e;
      }

      .action-warning {
        background: rgba(245, 158, 11, 0.1);
        border-color: rgba(245, 158, 11, 0.2);
        color: #f59e0b;
      }

      .action-info {
        background: rgba(59, 130, 246, 0.1);
        border-color: rgba(59, 130, 246, 0.2);
        color: #3b82f6;
      }

      .action-label {
        display: none;
      }

      @media (min-width: 768px) {
        .action-label {
          display: inline;
        }
      }

      .no-data {
        text-align: center;
        padding: 3rem 1rem;
      }

      .no-data-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        color: var(--muted);
      }

      .no-data-content .material-icons {
        font-size: 3rem;
        opacity: 0.5;
      }

      .clear-all-btn {
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .clear-all-btn:hover {
        background: var(--btn-bg-hover);
      }

      /* Vista tarjetas */
      .cards-view {
        padding: 1rem;
      }

      .cards-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1rem;
      }

      .data-card {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
        transition: all 0.3s ease;
        position: relative;
        cursor: pointer;
      }

      .data-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 25px rgba(2, 6, 23, 0.15);
      }

      .data-card.selected {
        border-color: #6366f1;
        box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
      }

      .card-header {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 1rem;
        padding-bottom: 0.75rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .card-title {
        flex: 1;
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .card-content {
        margin-bottom: 1rem;
      }

      .card-fields {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .card-field {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .card-field.hidden {
        display: none;
      }

      .field-label {
        font-weight: 600;
        color: var(--text);
        font-size: 0.875rem;
        flex-shrink: 0;
      }

      .field-value {
        color: var(--text);
        opacity: 0.9;
        font-size: 0.875rem;
        text-align: right;
        word-break: break-word;
        flex: 1;
        min-width: 0;
      }

      .field-value .skills-container {
        justify-content: flex-end;
      }

      .card-footer {
        padding-top: 0.75rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      .card-actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .card-action-btn {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.375rem 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.75rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .card-action-btn:hover:not(:disabled) {
        background: var(--btn-bg-hover);
        transform: translateY(-1px);
      }

      .card-action-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .no-data-cards {
        grid-column: 1 / -1;
        text-align: center;
        padding: 3rem 1rem;
      }

      /* Indicador de carga */
      .loading-indicator {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        color: var(--muted);
      }

      .spinner {
        width: 40px;
        height: 40px;
        border: 3px solid var(--btn-primary-border);
        border-top-color: var(--header-grad);
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 1rem;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      /* Footer */
      .table-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        margin-top: 1rem;
        flex-wrap: wrap;
        gap: 1rem;
      }

      .footer-left {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .item-count,
      .selected-count {
        font-size: 0.875rem;
        color: var(--text);
      }

      .filtered-count {
        color: var(--muted);
        font-size: 0.75rem;
      }

      .bulk-action-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        background: var(--header-grad);
        color: white;
        border: none;
        border-radius: 0.5rem;
        font-size: 0.875rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .bulk-action-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
      }

      /* Scroll infinito */
      .scroll-observer {
        height: 20px;
        width: 100%;
      }
      .table-extra-button {
        display: flex;
        justify-content: center;
        padding: 16px;
      }

      .extra-btn {
        cursor: pointer;
        font-weight: 600;
        color: var(--text);
        transition: 0.2s ease;
      }

      .extra-btn:hover {
        font-weight: 620;
        color: var(--muted);
      }
      /* Responsive */
      @media (max-width: 768px) {
        .table-controls {
          flex-direction: column;
          align-items: stretch;
        }

        .controls-left,
        .controls-right {
          width: 100%;
        }

        .controls-right {
          justify-content: flex-end;
        }

        .cards-grid {
          grid-template-columns: 1fr;
        }

        .data-table th,
        .data-table td {
          padding: 0.5rem;
        }

        .action-label {
          display: none;
        }

        .table-footer {
          flex-direction: column;
          text-align: center;
        }

        .skills-container {
          justify-content: flex-start !important;
        }

        .field-value .skills-container {
          justify-content: flex-end !important;
        }
      }
    `,
  ],
})
export class TableComponent
  implements OnInit, AfterViewInit, OnDestroy, OnChanges
{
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
  @Input() columns: TableColumn[] = [];
  @Input() pageSelect: number = 0;
  @Input() data: any[] = [];
  @Input() actions: TableAction[] = [];
  @Input() config: TableConfig = {
    viewMode: 'table',
    itemsPerPage: 50,
    showFilters: true,
    showSearch: true,
    showActions: true,
    selectable: true,
    stickyHeader: true,
  };

  @Output() rowClick = new EventEmitter<any>();
  @Output() actionClick = new EventEmitter<{ action: TableAction; row: any }>();
  @Output() loadMore = new EventEmitter<void>();
  @Output() selectionChange = new EventEmitter<any[]>();
  @Output() onBulkAction = new EventEmitter<any[]>();
  @Output() onPlusData = new EventEmitter<number>();

  @ViewChild('tableContainer') tableContainer!: ElementRef;
  @ViewChild('cardsContainer') cardsContainer!: ElementRef;

  // Filtros y búsqueda
  searchQuery: string = '';
  columnFilters: { [key: string]: string } = {};
  activeFilters: { [key: string]: boolean } = {};
  selectedFilterValues: { [key: string]: Set<any> } = {};

  // Ordenamiento
  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Estado UI
  openFilter: string = '';
  showSortDropdown: boolean = false;
  showColumnDropdown: boolean = false;
  hiddenColumns: string[] = [];
  loading: boolean = false;
  allSelected: boolean = false;

  // Selección
  selectedRows = new Set<string | number>();

  // Datos procesados
  originalData: any[] = [];
  filteredData: any[] = [];
  @Input() totalItems: number = 0;
  totalItemsData: number = 0;
  // Observables
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();
  private observer?: IntersectionObserver;

  // Mapeo de colores para habilidades comunes
  private defaultSkillColors: { [key: string]: string } = {
    // Frontend
    Angular: 'linear-gradient(135deg, #dd0031, #c3002f)',
    React: 'linear-gradient(135deg, #61dafb, #21a1f1)',
    'Vue.js': 'linear-gradient(135deg, #42b883, #35495e)',
    Vue: 'linear-gradient(135deg, #42b883, #35495e)',
    JavaScript: 'linear-gradient(135deg, #f7df1e, #d6ba00)',
    TypeScript: 'linear-gradient(135deg, #3178c6, #235a97)',
    HTML: 'linear-gradient(135deg, #e34c26, #c44121)',
    CSS: 'linear-gradient(135deg, #264de4, #1d3bb8)',
    SASS: 'linear-gradient(135deg, #cc6699, #b35989)',
    Bootstrap: 'linear-gradient(135deg, #7952b3, #65479d)',
    'Tailwind CSS': 'linear-gradient(135deg, #38b2ac, #319795)',

    // Backend
    'Node.js': 'linear-gradient(135deg, #339933, #267326)',
    Node: 'linear-gradient(135deg, #339933, #267326)',
    Python: 'linear-gradient(135deg, #3776ab, #2d618d)',
    Java: 'linear-gradient(135deg, #007396, #005a75)',
    'C#': 'linear-gradient(135deg, #239120, #1c7a1a)',
    PHP: 'linear-gradient(135deg, #777bb4, #65699c)',
    Ruby: 'linear-gradient(135deg, #cc342d, #b32c26)',
    Go: 'linear-gradient(135deg, #00add8, #0093b8)',
    Rust: 'linear-gradient(135deg, #dea584, #c99470)',

    // Bases de datos
    SQL: 'linear-gradient(135deg, #336791, #2a577a)',
    MySQL: 'linear-gradient(135deg, #4479a1, #38678a)',
    PostgreSQL: 'linear-gradient(135deg, #336791, #2a577a)',
    MongoDB: 'linear-gradient(135deg, #47a248, #3d8b3e)',
    Redis: 'linear-gradient(135deg, #d82c20, #c2261b)',

    // DevOps
    Git: 'linear-gradient(135deg, #f1502f, #d14023)',
    Docker: 'linear-gradient(135deg, #2496ed, #1d7bc4)',
    Kubernetes: 'linear-gradient(135deg, #326ce5, #2a5bc4)',
    AWS: 'linear-gradient(135deg, #ff9900, #e68900)',
    Azure: 'linear-gradient(135deg, #0089d6, #0074b8)',
    GCP: 'linear-gradient(135deg, #4285f4, #3367d6)',

    // Testing
    Jest: 'linear-gradient(135deg, #c21325, #a81020)',
    Cypress: 'linear-gradient(135deg, #17202c, #0f151f)',
    Testing: 'linear-gradient(135deg, #8a4182, #74376d)',

    // Otros
    Agile: 'linear-gradient(135deg, #0d9d57, #0b874a)',
    Scrum: 'linear-gradient(135deg, #0d9d57, #0b874a)',
    'CI/CD': 'linear-gradient(135deg, #2496ed, #1d7bc4)',
    Microservicios: 'linear-gradient(135deg, #ff6b6b, #e55a5a)',
    'REST API': 'linear-gradient(135deg, #ff6b6b, #e55a5a)',
    GraphQL: 'linear-gradient(135deg, #e10098, #c80086)',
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

  // Inicialización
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
          this.applySearch(query);
        },
        error: (error) => {
          console.error('Error in search:', error);
        },
      });
  }

  onSearchChange(query: string) {
    console.log('Search query changed:', query);
    try {
      this.searchSubject.next(query);
    } catch (error) {
      console.error('Error emitting search query:', error);
      this.applySearch(query);
    }
  }

  private setupInfiniteScroll() {
    const options = {
      root: null,
      rootMargin: '100px',
      threshold: 0.1,
    };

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

  // Propiedades computadas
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

        const stringValue = String(value).toLowerCase();
        return stringValue.includes(searchLower);
      });
    });

    this.filteredData = this.applyFilters(filtered);
  }

  clearSearch() {
    this.searchQuery = '';
    this.applySearch('');
  }

  applyFilter(columnKey: string, value: string) {
    this.columnFilters[columnKey] = value;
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
    this.filteredData = this.applyFilters(this.originalData);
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

  // Métodos de ordenamiento
  sortBy(columnKey: string) {
    if (this.sortColumn === columnKey) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = columnKey;
      this.sortDirection = 'asc';
    }

    this.filteredData = this.applyFilters(this.filteredData);
    this.showSortDropdown = false;
  }

  // Métodos de UI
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

  // Métodos de selección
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

  // Métodos de formato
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
    const labels: { [key: string]: string } = {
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

  // Método para obtener color de habilidad
  getSkillColor(skill: string, column: TableColumn): string {
    // Primero busca en colores personalizados de la columna
    if (column.skillColors && column.skillColors[skill]) {
      return column.skillColors[skill];
    }

    // Luego busca en los colores por defecto
    if (this.defaultSkillColors[skill]) {
      return this.defaultSkillColors[skill];
    }

    // Si no encuentra, genera un color basado en el hash del string
    return this.generateColorFromString(skill);
  }

  // Genera un color consistente basado en el string
  private generateColorFromString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }

    // Colores más vibrantes para habilidades
    const hue = Math.abs(hash % 360);

    // Evitar colores muy claros o muy oscuros
    const saturation = 70 + Math.abs(hash % 20); // 70-90%
    const lightness = 45 + Math.abs(hash % 15); // 45-60%

    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }

  // Métodos helpers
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

  // Event handlers
  onRowClick(row: any, event?: MouseEvent) {
    if (event && (event.target as HTMLElement).closest('.checkbox-wrapper')) {
      return;
    }

    if (event && (event.target as HTMLElement).closest('.action-btn')) {
      return;
    }

    if (event && (event.target as HTMLElement).closest('.skill-badge')) {
      return;
    }

    this.rowClick.emit(row);
  }

  onCardClick(row: any, event: MouseEvent) {
    if ((event.target as HTMLElement).closest('.checkbox-wrapper')) {
      return;
    }

    if ((event.target as HTMLElement).closest('.card-action-btn')) {
      return;
    }

    if ((event.target as HTMLElement).closest('.skill-badge')) {
      return;
    }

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
    this.filteredData = [...this.originalData];
  }

  // Scroll infinito
  private loadMoreData() {
    if (this.loading) return;

    // this.loading = true;
    this.loadMore.emit();

    setTimeout(() => {
      this.loading = false;
    }, 1000);
  }

  // Método para actualizar datos desde fuera
  updateData(newData: any[]) {
    this.originalData = [...newData];
    this.filteredData = this.applyFilters(this.originalData);
    this.totalItemsData = newData.length;
  }
  isArray(value: any): boolean {
    return Array.isArray(value);
  }
  // Nuevo input para configuración dinámica
  @Input() dataType?: string;

  // Método para cargar configuración automáticamente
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
        customTypes: {
          difficulty: 'badge',
          category: 'badge',
        },
      });
    }
  }

  // Método público para generar columnas dinámicamente
  generateDynamicColumns(
    sampleObject: any,
    options?: {
      excludeKeys?: string[];
      customLabels?: { [key: string]: string };
      customTypes?: { [key: string]: TableColumn['type'] };
      customWidths?: { [key: string]: string };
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
      let column: TableColumn = {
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
      // Si es un array de strings, podría ser de habilidades
      if (value.length > 0 && typeof value[0] === 'string') {
        return 'skills';
      }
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
          const statusMap: { [key: string]: string } = {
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
    console.log('Botón pulsado');
    // Aquí puedes:
    // - Ir a otra página
    // - Cargar más datos
    // - Cambiar vista
    // - Lo que necesites
    this.loading = true;
    this.onPlusData.emit(1);
  }
}

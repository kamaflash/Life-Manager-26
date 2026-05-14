import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  SimpleChanges,
  ElementRef,
  ViewChild,
  AfterViewInit,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { FormsModule } from '@angular/forms';

export interface TimelineItem {
  id: string | number;
  title: string;
  subtitle: string;
  date: Date;
  type: string;
  status: 'valid' | 'expiring' | 'expired';
  icon: string;
  color: string;
  showSubmenu?: boolean;
  data: any;
}

export interface TimelineConfig {
  fields: {
    issuer?: { label: string; show: boolean };
    type?: { label: string; show: boolean };
    category?: { label: string; show: boolean };
    credentialId?: { label: string; show: boolean };
    score?: { label: string; show: boolean };
    hours?: { label: string; show: boolean };
    customFields?: Array<{
      key: string;
      label: string;
      show: boolean;
      format?: (value: any) => string;
    }>;
  };
  actions?: {
    view?: { label: string; show: boolean };
    share?: { label: string; show: boolean };
    use?: {
      label: string;
      show: boolean;
      showSubmenu?: boolean;
      submenuOptions?: Array<{
        quantity: number;
        label: string;
        icon?: string;
      }>;
    };
    delete?: { label: string; show: boolean };
    custom?: Array<{
      id: string;
      label: string;
      icon: string;
      show: boolean;
      action: (item: any) => void;
    }>;
  };
  labels?: {
    emptyTitle?: string;
    emptyMessage?: string;
    searchPlaceholder?: string;
    validityLabel?: string;
    generalInfoLabel?: string;
    skillsLabel?: string;
    noSelectionTitle?: string;
    noSelectionMessage?: string;
    loadMoreText?: string;
    loadingText?: string;
    moreActionsLabel?: string;
  };
  visual?: {
    showFavorite?: boolean;
    showStatus?: boolean;
    showValidity?: boolean;
    showSkills?: boolean;
    showTimelineLine?: boolean;
  };
  pagination?: {
    enabled: boolean;
    pageSize: number;
  };
}

@Component({
  selector: 'app-table-card',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen p-2 animate-fade-in">
      <div class="max-w-7xl mx-auto">
        <!-- Filtros -->
        <div
          *ngIf="displayedItems.length > 0 && showFilters"
          class="theme-card rounded-xl p-3 mb-4 animate-fade-in"
        >
          <div class="flex flex-col sm:flex-row gap-3">
            <div class="flex-1">
              <div class="relative">
                <span
                  class="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-xs theme-muted"
                  >search</span
                >
                <input
                  type="text"
                  [(ngModel)]="searchQuery"
                  (ngModelChange)="onSearchChange()"
                  [placeholder]="
                    config.labels?.searchPlaceholder || 'Buscar...'
                  "
                  class="search-input"
                />
              </div>
            </div>
            <div class="flex flex-wrap gap-1.5" *ngIf="filterTypes.length > 0">
              <button
                *ngFor="let type of filterTypes"
                class="px-2.5 py-1 rounded-md text-xs font-medium transition-all"
                [class.theme-btn]="selectedFilterType === type.id"
                [class.theme-border]="selectedFilterType !== type.id"
                [class.theme-text]="selectedFilterType !== type.id"
                (click)="filterByType(type.id)"
              >
                <span class="material-icons text-xs align-middle mr-1">{{
                  type.icon
                }}</span>
                {{ type.label }}
              </button>
            </div>
            <button
              *ngIf="config.visual?.showFavorite !== false"
              class="px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1 transition-all theme-border theme-text"
              [class.theme-status-info-text]="showFavoritesOnly"
              (click)="toggleFavorites()"
            >
              <span class="material-icons text-xs">favorite</span>
              Favoritos
              <span class="ml-1 text-xs" *ngIf="favoriteCount > 0"
                >({{ favoriteCount }})</span
              >
            </button>
          </div>
        </div>

        <!-- Contenido principal: 2 columnas -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <!-- COLUMNA IZQUIERDA: TIMELINE CON LAZY LOADING -->
          <div [class]="selectedItem ? 'lg:col-span-4' : 'lg:col-span-12'">
            <div
              class="theme-card rounded-xl p-4 animate-fade-in-up"
              style="max-height: 70vh; overflow-y: auto;"
              #timelineContainer
            >
              <div class="timeline">
                <!-- Línea vertical -->
                <div
                  *ngIf="config.visual?.showTimelineLine !== false"
                  class="timeline-line"
                  [class.timeline-line-dimmed]="selectedItem !== null"
                ></div>

                <!-- Items con lazy loading -->
                <ng-container *ngFor="let item of displayedItems">
                  <div class="timeline-item" (click)="selectItem(item)">
                    <!-- Marcador/Miniatura -->
                    <div class="timeline-marker">
                      <div
                        *ngIf="item.data?.data?.product?.img"
                        class="timeline-image"
                      >
                        <img
                          [src]="item.data.data.product.img"
                          [alt]="item.title"
                          class="w-8 h-8 rounded-full object-cover"
                        />
                      </div>
                      <div
                        *ngIf="!item.data?.data?.product?.img"
                        class="timeline-dot"
                        [class.timeline-dot-active]="
                          selectedItem?.id === item.id
                        "
                      >
                        <span class="material-icons text-xs">{{
                          item.icon || getDefaultIcon(item)
                        }}</span>
                      </div>
                    </div>

                    <div
                      class="timeline-content"
                      [class.timeline-content-dimmed]="
                        selectedItem && selectedItem?.id !== item.id
                      "
                    >
                      <div class="flex items-center justify-between gap-2 mb-1">
                        <div class="flex items-center gap-1.5">
                          <span
                            class="text-[10px] px-1.5 py-0.5 rounded theme-tag-info"
                          >
                            {{ getTypeLabel(item.type) }}
                          </span>
                          <span
                            class="material-icons text-[10px] text-red-400"
                            *ngIf="
                              config.visual?.showFavorite !== false &&
                              item.data?.favorite
                            "
                            >favorite</span
                          >
                        </div>
                        <div class="flex items-center gap-1">
                          <span class="material-icons text-[10px] theme-muted"
                            >event</span
                          >
                          <span class="text-[10px] theme-muted">{{
                            formatDate(item.date)
                          }}</span>
                        </div>
                      </div>
                      <h4 class="text-sm font-semibold theme-text truncate">
                        {{ item.title }}
                      </h4>
                      <p class="text-xs theme-muted truncate">
                        {{ item.subtitle }}
                      </p>

                      <div
                        *ngIf="
                          config.visual?.showSkills !== false &&
                          item.data?.skills?.length > 0
                        "
                        class="flex flex-wrap gap-1 mt-1.5"
                      >
                        <span
                          *ngFor="let skill of item.data.skills.slice(0, 2)"
                          class="text-[9px] px-1.5 py-0.5 rounded theme-bg-card theme-muted"
                        >
                          {{ skill }}
                        </span>
                        <span
                          *ngIf="item.data.skills.length > 2"
                          class="text-[9px] px-1.5 py-0.5 rounded theme-bg-card theme-muted"
                        >
                          +{{ item.data.skills.length - 2 }}
                        </span>
                      </div>
                    </div>
                  </div>
                </ng-container>

                <!-- Loader de infinito -->
                <div
                  *ngIf="hasMoreItems && !isLoadingMore"
                  class="text-center py-4"
                >
                  <div class="infinite-scroll-trigger" #scrollTrigger></div>
                  <button
                    class="theme-btn text-xs py-1.5 px-3 flex items-center gap-1 mx-auto"
                    (click)="loadMoreItems()"
                  >
                    <span class="material-icons text-xs">expand_more</span>
                    {{ config.labels?.loadMoreText || 'Cargar más' }}
                  </button>
                </div>

                <div *ngIf="isLoadingMore" class="text-center py-4">
                  <div class="inline-flex items-center gap-2">
                    <div
                      class="w-4 h-4 border-2 border-theme-accent border-t-transparent rounded-full animate-spin"
                    ></div>
                    <span class="text-xs theme-muted">{{
                      config.labels?.loadingText || 'Cargando...'
                    }}</span>
                  </div>
                </div>

                <div
                  *ngIf="filteredItems.length === 0"
                  class="text-center py-8"
                >
                  <span class="material-icons text-3xl theme-muted opacity-50"
                    >inbox</span
                  >
                  <p class="text-xs theme-muted mt-2">
                    {{
                      config.labels?.emptyMessage || 'No se encontraron items'
                    }}
                  </p>
                  <button
                    class="theme-btn text-xs py-1 px-3 mt-2"
                    (click)="clearAllFilters()"
                  >
                    Limpiar filtros
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- COLUMNA DERECHA: DETALLE -->
          <div *ngIf="selectedItem" class="lg:col-span-8">
            <div class="theme-card rounded-xl p-4 animate-fade-in-up">
              <!-- Cabecera -->
              <div class="flex items-start gap-3 pb-3 border-b theme-border">
                <div
                  *ngIf="selectedItem.data?.data?.product?.img"
                  class="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 border theme-border"
                >
                  <img
                    [src]="selectedItem.data.data.product.img"
                    [alt]="selectedItem.title"
                    class="w-full h-full object-cover"
                  />
                </div>

                <div
                  *ngIf="!selectedItem.data?.data?.product?.img"
                  class="w-12 h-12 rounded-xl theme-gradient flex items-center justify-center flex-shrink-0"
                >
                  <span class="material-icons text-white text-base">{{
                    selectedItem.icon || getDefaultIcon(selectedItem)
                  }}</span>
                </div>

                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <h2 class="text-base font-semibold theme-text">
                      {{ selectedItem.title }}
                    </h2>
                    <button
                      *ngIf="config.visual?.showFavorite !== false"
                      class="p-1 rounded-full hover:bg-theme-bg transition-colors"
                      (click)="toggleFavorite()"
                    >
                      <span
                        class="material-icons text-sm"
                        [class.text-red-400]="selectedItem.data?.favorite"
                        [class.theme-muted]="!selectedItem.data?.favorite"
                        >favorite</span
                      >
                    </button>
                  </div>
                  <p class="text-xs theme-muted mt-0.5">
                    {{ selectedItem.subtitle }}
                  </p>
                </div>
                <div
                  *ngIf="config.visual?.showStatus !== false"
                  class="text-right"
                >
                  <span
                    class="inline-block px-2 py-0.5 rounded text-[10px] font-medium"
                    [class.theme-status-good]="selectedItem.status === 'valid'"
                    [class.theme-status-warning]="
                      selectedItem.status === 'expiring'
                    "
                    [class.theme-status-bad]="selectedItem.status === 'expired'"
                  >
                    {{ getStatusLabel(selectedItem.status) }}
                  </span>
                </div>
              </div>

              <!-- Cuerpo del detalle dinámico -->
              <div class="pt-3 space-y-3">
                <!-- Validez -->
                <div
                  *ngIf="
                    config.visual?.showValidity !== false &&
                    selectedItem.data?.expirationDate
                  "
                  class="bg-theme-bg rounded-lg p-3"
                >
                  <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center gap-1.5">
                      <span class="material-icons text-xs theme-muted"
                        >verified</span
                      >
                      <span class="text-xs font-medium theme-text">{{
                        config.labels?.validityLabel || 'Validez'
                      }}</span>
                    </div>
                    <span class="text-[10px] theme-muted"
                      >{{ getValidityPercentage(selectedItem.data) }}%</span
                    >
                  </div>
                  <div
                    class="h-1.5 theme-progress-bg rounded-full overflow-hidden"
                  >
                    <div
                      class="h-full rounded-full transition-all"
                      [style.width.%]="getValidityPercentage(selectedItem.data)"
                      [class.theme-progress-good]="
                        selectedItem.status === 'valid'
                      "
                      [class.theme-progress-warning]="
                        selectedItem.status === 'expiring'
                      "
                      [class.theme-progress-bad]="
                        selectedItem.status === 'expired'
                      "
                    ></div>
                  </div>
                  <p class="text-[10px] theme-muted mt-1.5">
                    {{ getValidityMessage(selectedItem.data) }}
                  </p>
                </div>

                <!-- Información general dinámica -->
                <div>
                  <div class="flex items-center gap-1.5 mb-2">
                    <span class="material-icons text-xs theme-muted">info</span>
                    <h4
                      class="text-xs font-semibold theme-text uppercase tracking-wide"
                    >
                      {{
                        config.labels?.generalInfoLabel || 'Información general'
                      }}
                    </h4>
                  </div>
                  <div class="grid grid-cols-2 gap-2">
                    <!-- Emisor -->
                    <ng-container
                      *ngIf="
                        config.fields?.issuer?.show !== false &&
                        selectedItem.data?.issuer
                      "
                    >
                      <div class="bg-theme-bg rounded-lg p-2">
                        <span class="text-[9px] theme-muted uppercase block">{{
                          config.fields?.issuer?.label || 'Emisor'
                        }}</span>
                        <span class="text-xs font-medium theme-text">{{
                          selectedItem.data.issuer
                        }}</span>
                      </div>
                    </ng-container>

                    <!-- Tipo -->
                    <ng-container
                      *ngIf="
                        config.fields?.type?.show !== false && selectedItem.type
                      "
                    >
                      <div class="bg-theme-bg rounded-lg p-2">
                        <span class="text-[9px] theme-muted uppercase block">{{
                          config.fields?.type?.label || 'Tipo'
                        }}</span>
                        <span class="text-xs font-medium theme-text">{{
                          getTypeLabel(selectedItem.type)
                        }}</span>
                      </div>
                    </ng-container>

                    <!-- Categoría -->
                    <ng-container
                      *ngIf="
                        config.fields?.category?.show !== false &&
                        selectedItem.data?.category
                      "
                    >
                      <div class="bg-theme-bg rounded-lg p-2">
                        <span class="text-[9px] theme-muted uppercase block">{{
                          config.fields?.category?.label || 'Categoría'
                        }}</span>
                        <span class="text-xs font-medium theme-text">{{
                          selectedItem.data.category
                        }}</span>
                      </div>
                    </ng-container>

                    <!-- Credencial ID -->
                    <ng-container
                      *ngIf="
                        config.fields?.credentialId?.show !== false &&
                        selectedItem.data?.credentialId
                      "
                    >
                      <div class="bg-theme-bg rounded-lg p-2">
                        <span class="text-[9px] theme-muted uppercase block">{{
                          config.fields?.credentialId?.label || 'Credencial ID'
                        }}</span>
                        <span class="text-[10px] font-mono theme-text">{{
                          selectedItem.data.credentialId
                        }}</span>
                      </div>
                    </ng-container>

                    <!-- Puntuación -->
                    <ng-container
                      *ngIf="
                        config.fields?.score?.show !== false &&
                        selectedItem.data?.score
                      "
                    >
                      <div class="bg-theme-bg rounded-lg p-2">
                        <span class="text-[9px] theme-muted uppercase block">{{
                          config.fields?.score?.label || 'Puntuación'
                        }}</span>
                        <span class="text-xs font-medium theme-text"
                          >{{ selectedItem.data.score }}/100</span
                        >
                      </div>
                    </ng-container>

                    <!-- Horas -->
                    <ng-container
                      *ngIf="
                        config.fields?.hours?.show !== false &&
                        selectedItem.data?.hoursCompleted
                      "
                    >
                      <div class="bg-theme-bg rounded-lg p-2">
                        <span class="text-[9px] theme-muted uppercase block">{{
                          config.fields?.hours?.label || 'Horas'
                        }}</span>
                        <span class="text-xs font-medium theme-text"
                          >{{ selectedItem.data.hoursCompleted }}/{{
                            selectedItem.data.totalHours ||
                              selectedItem.data.hoursCompleted
                          }}h</span
                        >
                      </div>
                    </ng-container>

                    <!-- Campos personalizados -->
                    <ng-container
                      *ngFor="let field of config.fields?.customFields"
                    >
                      <ng-container
                        *ngIf="field.show && selectedItem.data?.[field.key]"
                      >
                        <div class="bg-theme-bg rounded-lg p-2">
                          <span
                            class="text-[9px] theme-muted uppercase block"
                            >{{ field.label }}</span
                          >
                          <span class="text-xs font-medium theme-text">{{
                            field.format
                              ? field.format(selectedItem.data[field.key])
                              : selectedItem.data[field.key]
                          }}</span>
                        </div>
                      </ng-container>
                    </ng-container>
                  </div>
                </div>

                <!-- Skills -->
                <div
                  *ngIf="
                    config.visual?.showSkills !== false &&
                    selectedItem.data?.skills?.length > 0
                  "
                >
                  <div class="flex items-center gap-1.5 mb-2">
                    <span class="material-icons text-xs theme-muted"
                      >psychology</span
                    >
                    <h4
                      class="text-xs font-semibold theme-text uppercase tracking-wide"
                    >
                      {{ config.labels?.skillsLabel || 'Competencias' }}
                    </h4>
                  </div>
                  <div class="flex flex-wrap gap-1.5">
                    <span
                      *ngFor="let skill of selectedItem.data.skills"
                      class="px-2 py-0.5 rounded-full text-[10px] theme-tag-info"
                    >
                      {{ skill }}
                    </span>
                  </div>
                </div>

                <!-- Acciones dinámicas con DROPDOWN Y SUBMENÚ -->
                <div
                  class="flex gap-2 pt-2 border-t theme-border"
                  *ngIf="hasActions()"
                >
                  <!-- Botón Ver (siempre visible como principal) -->
                  <button
                    *ngIf="config.actions?.view?.show !== false"
                    class="theme-btn text-xs py-1.5 px-3 flex items-center gap-1"
                    (click)="emitAction('view')"
                  >
                    <span class="material-icons text-xs">visibility</span>
                    {{ config.actions?.view?.label || 'Ver detalles' }}
                  </button>

                  <!-- Dropdown para el resto de acciones -->
                  <div class="dropdown-container">
                    <button
                      class="theme-btn text-xs py-1.5 px-3 flex items-center gap-1"
                      (click)="toggleDropdown($event)"
                    >
                      <span class="material-icons text-xs">more_vert</span>
                      {{ config.labels?.moreActionsLabel || 'Acciones' }}
                      <span class="material-icons text-xs">{{
                        dropdownOpen ? 'expand_less' : 'expand_more'
                      }}</span>
                    </button>

                    <!-- Menú desplegable -->
                    <div *ngIf="dropdownOpen" class="dropdown-menu">
                      <!-- Usar con SUBMENÚ anidado -->
                      <div
                        *ngIf="config.actions?.use?.show !== false"
                        class="submenu-parent"
                      >
                        <button
                          class="dropdown-item flex items-center justify-between gap-2 text-xs w-full"
                          (click)="emitAction('use'); closeDropdown()"
                        >
                          <div class="flex items-center gap-2">
                            <span class="material-icons text-xs"
                              >play_arrow</span
                            >
                            {{ config.actions?.use?.label || 'Usar' }}
                          </div>
                          <span
                            *ngIf="selectedItem?.showSubmenu"
                            class="material-icons text-xs"
                          >
                            chevron_right
                          </span>
                        </button>

                        <!-- Submenú dinámico usando opciones del padre -->
                        <div *ngIf="selectedItem?.showSubmenu" class="submenu">
                          <!-- Opciones configurables desde el padre -->
                          <button
                            *ngFor="let option of config.actions?.use?.submenuOptions"
                            class="dropdown-item flex items-center gap-2 text-xs w-full"
                            (click)="onUseQuantity(selectedItem, option.quantity, option.label); closeDropdown()"
                          >
                            <span class="material-icons text-xs">{{ option.icon || 'play_arrow' }}</span>
                            {{ option.label }}
                          </button>

                          <!-- Mostrar "Usar todos" solo si tiene sentido -->
                          <ng-container *ngIf="config.actions?.use?.submenuOptions?.length">
                            <div class="border-t theme-border my-1"></div>
                          </ng-container>


                        </div>
                      </div>

                      <!-- Compartir -->
                      <button
                        *ngIf="config.actions?.share?.show !== false"
                        class="dropdown-item flex items-center gap-2 text-xs"
                        (click)="emitAction('share'); closeDropdown()"
                      >
                        <span class="material-icons text-xs">share</span>
                        {{ config.actions?.share?.label || 'Compartir' }}
                      </button>

                      <!-- Separador -->
                      <div
                        *ngIf="
                          hasCustomActions() &&
                          (config.actions?.use?.show !== false ||
                            config.actions?.share?.show !== false)
                        "
                        class="border-t theme-border my-1"
                      ></div>

                      <!-- Acciones personalizadas -->
                      <ng-container
                        *ngFor="let action of config.actions?.custom"
                      >
                        <button
                          *ngIf="action.show && action.id !== 'use'"
                          class="dropdown-item flex items-center gap-2 text-xs"
                          (click)="emitCustomAction(action); closeDropdown()"
                        >
                          <span class="material-icons text-xs">{{
                            action.icon
                          }}</span>
                          {{ action.label }}
                        </button>
                      </ng-container>

                      <!-- Separador antes de Eliminar -->
                      <div
                        *ngIf="
                          config.actions?.delete?.show !== false &&
                          (config.actions?.use?.show !== false ||
                            config.actions?.share?.show !== false ||
                            hasCustomActions())
                        "
                        class="border-t theme-border my-1"
                      ></div>

                      <!-- Eliminar -->
                      <button
                        *ngIf="config.actions?.delete?.show !== false"
                        class="dropdown-item flex items-center gap-2 text-xs"
                        [class.theme-status-bad-text]="true"
                        (click)="emitAction('delete'); closeDropdown()"
                      >
                        <span class="material-icons text-xs">delete</span>
                        {{ config.actions?.delete?.label || 'Eliminar' }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .timeline {
        position: relative;
        padding-left: 0;
      }

      .timeline-line {
        position: absolute;
        left: 20px;
        top: 0;
        bottom: 0;
        width: 1px;
        background: var(--btn-primary-border);
        transition: opacity 0.3s ease;
      }

      .timeline-line-dimmed {
        opacity: 0.3;
      }

      .timeline-item {
        position: relative;
        display: flex;
        gap: 16px;
        margin-bottom: 20px;
        cursor: pointer;
      }

      .timeline-item:last-child {
        margin-bottom: 0;
      }

      .timeline-marker {
        flex-shrink: 0;
        width: 40px;
        display: flex;
        justify-content: center;
        position: relative;
        z-index: 2;
      }

      .timeline-image {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        overflow: hidden;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
      }

      .timeline-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .timeline-dot {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        color: var(--theme-muted, var(--muted));
        transition: all 0.2s ease;
      }

      .timeline-dot-active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
        transform: scale(1.05);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      }

      .timeline-item:hover .timeline-dot:not(.timeline-dot-active) {
        transform: scale(1.05);
        border-color: var(--theme-accent, var(--border));
      }

      .timeline-content {
        flex: 1;
        min-width: 0;
        padding-bottom: 4px;
        transition: opacity 0.2s ease;
      }

      .timeline-content-dimmed {
        opacity: 0.5;
      }

      /* ========== DROPDOWN Y SUBMENÚ CON CSS PURO ========== */
      .dropdown-container {
        position: relative;
      }

      .dropdown-menu {
        position: absolute;
        top: calc(100% + 0.25rem);
        right: 0;
        min-width: 180px;
        background: var(--dropdown-bg);
        color: var(--dropdown-text);
        backdrop-filter: blur(6px);
        box-shadow: 0 6px 18px oklch(0.08 0.02 260 / 0.3);
        border-radius: 0.5rem;
        z-index: 9999;
        border: 1px solid var(--btn-primary-border);
        padding: 0.25rem 0;
      }

      .dropdown-item {
        padding: 0.5rem 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
        border: none;
        background: transparent;
        color: inherit;
        text-align: left;
        font-size: 0.75rem;
        cursor: pointer;
        transition: all 0.15s ease;
      }

      .dropdown-item:hover {
        background: var(--dropdown-hover);
      }

      /* Submenú anidado - se abre a la derecha automáticamente */
      .submenu-parent {
        position: relative;
      }

      .submenu {
        position: absolute;
        top: 0;
        left: 100%;
        min-width: 160px;
        background: var(--dropdown-bg);
        color: var(--dropdown-text);
        backdrop-filter: blur(6px);
        box-shadow: 0 6px 18px oklch(0.08 0.02 260 / 0.3);
        border-radius: 0.5rem;
        z-index: 10000;
        border: 1px solid var(--btn-primary-border);
        padding: 0.25rem 0;
        opacity: 0;
        visibility: hidden;
        transition:
          opacity 0.15s ease,
          visibility 0.15s ease;
        margin-left: 2px;
      }

      .submenu-parent:hover .submenu {
        opacity: 1;
        visibility: visible;
      }

      /* Ajuste para que no se salga de la pantalla */
      @media (max-width: 768px) {
        .submenu {
          left: auto;
          right: 100%;
          margin-left: 0;
          margin-right: 2px;
        }
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }
      .animate-spin {
        animation: spin 0.8s linear infinite;
      }
    `,
  ],
})
export class TableCardComponent implements OnInit, OnDestroy, AfterViewInit {
  // Inputs principales
  @Input() items: any[] = [];
  @Input() config: TimelineConfig = {
    fields: {
      issuer: { label: 'Emisor', show: true },
      type: { label: 'Tipo', show: true },
      category: { label: 'Categoría', show: true },
      credentialId: { label: 'Credencial ID', show: true },
      score: { label: 'Puntuación', show: true },
      hours: { label: 'Horas', show: true },
    },
    actions: {
      view: { label: 'Ver', show: true },
      use: { label: 'Usar', show: false, showSubmenu: true, submenuOptions: [] },
      share: { label: 'Compartir', show: false },
      delete: { label: 'Eliminar', show: false },
    },
    visual: {
      showFavorite: true,
      showStatus: true,
      showValidity: true,
      showSkills: true,
      showTimelineLine: true,
    },
    pagination: {
      enabled: true,
      pageSize: 10,
    },
  };

  @Input() filterTypes: Array<{ id: string; label: string; icon: string }> = [];
  @Input() showFilters: boolean = true;
  @Input() isLoading: boolean = false;

  // Outputs
  @Output() onSelect = new EventEmitter<any>();
  @Output() onFavoriteToggle = new EventEmitter<any>();
  @Output() onDelete = new EventEmitter<any>();
  @Output() onShare = new EventEmitter<any>();
  @Output() onUse = new EventEmitter<any>();
  @Output() onView = new EventEmitter<any>();
  @Output() onCustomAction = new EventEmitter<{ action: any; item: any }>();
  @Output() onLoadMore = new EventEmitter<{ page: number; pageSize: number }>();

  // ViewChild para scroll infinito
  @ViewChild('scrollTrigger') scrollTrigger!: ElementRef;
  @ViewChild('timelineContainer') timelineContainer!: ElementRef;

  // Estado interno
  searchQuery = '';
  selectedFilterType = 'all';
  showFavoritesOnly = false;
  searchSubject = new Subject<string>();
  dropdownOpen = false;

  // Paginación
  currentPage = 1;
  pageSize = 10;
  isLoadingMore = false;
  hasMoreItems = true;
  allFilteredItems: TimelineItem[] = [];
  displayedItems: TimelineItem[] = [];

  timelineItems: TimelineItem[] = [];
  filteredItems: TimelineItem[] = [];
  selectedItem: TimelineItem | null = null;

  favoriteCount = 0;

  private destroy$ = new Subject<void>();
  private intersectionObserver: IntersectionObserver | null = null;

  ngOnInit() {
    if (this.config.pagination?.enabled && this.config.pagination.pageSize) {
      this.pageSize = this.config.pagination.pageSize;
    }

    this.buildTimelineItems();
    this.filterItems();

    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.resetPagination();
        this.filterItems();
      });
  }

  ngAfterViewInit() {
    this.setupIntersectionObserver();
  }

  ngOnDestroy() {
    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
    }
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['items']) {
      this.buildTimelineItems();
      this.resetPagination();
      this.filterItems();
    }
  }

  @HostListener('document:click', ['$event'])
  handleDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const dropdownContainer = document.querySelector('.dropdown-container');

    if (
      this.dropdownOpen &&
      dropdownContainer &&
      !dropdownContainer.contains(target)
    ) {
      this.dropdownOpen = false;
    }
  }

  setupIntersectionObserver() {
    if (!this.config.pagination?.enabled) return;

    this.intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          this.hasMoreItems &&
          !this.isLoadingMore &&
          this.filteredItems.length > this.displayedItems.length
        ) {
          this.loadMoreItems();
        }
      },
      { threshold: 0.1 },
    );

    setTimeout(() => {
      if (this.scrollTrigger) {
        this.intersectionObserver?.observe(this.scrollTrigger.nativeElement);
      }
    }, 100);
  }

  resetPagination() {
    this.currentPage = 1;
    this.displayedItems = [];
    this.hasMoreItems = true;
  }

  loadMoreItems() {
    if (this.isLoadingMore || !this.hasMoreItems) return;

    this.isLoadingMore = true;

    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    const newItems = this.filteredItems.slice(start, end);

    if (newItems.length > 0) {
      this.displayedItems = [...this.displayedItems, ...newItems];
      this.currentPage++;
      this.hasMoreItems = end < this.filteredItems.length;
    } else {
      this.hasMoreItems = false;
    }

    this.isLoadingMore = false;
    this.onLoadMore.emit({ page: this.currentPage, pageSize: this.pageSize });
  }

  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  buildTimelineItems() {
    this.timelineItems = this.items.map((item, index) => ({
      id: item.id || index,
      title: item.title || item.name || 'Sin título',
      subtitle: item.subtitle || item.issuer || item.provider || '',
      date: item.date ? new Date(item.date) : new Date(),
      type: item.type || 'default',
      status: this.getStatusFromData(item),
      icon: item.icon || this.getDefaultIconFromType(item.type),
      color: '',
      showSubmenu: item.showSubmenu || false,
      data: item,
    }));
  }

  getStatusFromData(item: any): 'valid' | 'expiring' | 'expired' {
    if (!item.expirationDate) return 'valid';

    const expiration = new Date(item.expirationDate);
    const now = new Date();
    const daysUntilExpiration = Math.ceil(
      (expiration.getTime() - now.getTime()) / (1000 * 3600 * 24),
    );

    if (daysUntilExpiration < 0) return 'expired';
    if (daysUntilExpiration <= 30) return 'expiring';
    return 'valid';
  }

  getDefaultIconFromType(type: string): string {
    const icons: Record<string, string> = {
      professional: 'work',
      academic: 'school',
      technical: 'build',
      language: 'language',
      soft_skills: 'psychology',
      default: 'verified',
    };
    return icons[type] || icons['default'];
  }

  getDefaultIcon(item: TimelineItem): string {
    return this.getDefaultIconFromType(item.type);
  }

  filterItems() {
    let filtered = [...this.timelineItems];

    if (this.selectedFilterType !== 'all') {
      filtered = filtered.filter(
        (item) => item.type === this.selectedFilterType,
      );
    }

    if (this.showFavoritesOnly) {
      filtered = filtered.filter((item) => item.data?.favorite);
    }

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.subtitle.toLowerCase().includes(query),
      );
    }

    filtered.sort((a, b) => b.date.getTime() - a.date.getTime());

    this.filteredItems = filtered;
    this.favoriteCount = this.timelineItems.filter(
      (i) => i.data?.favorite,
    ).length;

    this.resetPagination();
    this.loadMoreItems();

    if (filtered.length > 0 && !this.selectedItem) {
      this.selectedItem = this.displayedItems[0] || filtered[0];
    } else if (filtered.length === 0) {
      this.selectedItem = null;
    } else if (
      this.selectedItem &&
      !filtered.find((i) => i.id === this.selectedItem?.id)
    ) {
      this.selectedItem = this.displayedItems[0] || filtered[0];
    }
  }

  selectItem(item: TimelineItem) {
    console.log('Item seleccionado - showSubmenu:', item.showSubmenu);
    console.log('Item seleccionado - quantity:', item.data?.quantity);
    this.selectedItem = item;
    this.onSelect.emit(item.data);
  }

  toggleFavorite() {
    if (this.selectedItem) {
      this.selectedItem.data.favorite = !this.selectedItem.data.favorite;
      this.onFavoriteToggle.emit(this.selectedItem.data);
      this.buildTimelineItems();
      this.filterItems();
    }
  }

  filterByType(type: string) {
    this.selectedFilterType = type;
    this.resetPagination();
    this.filterItems();
  }

  toggleFavorites() {
    this.showFavoritesOnly = !this.showFavoritesOnly;
    this.resetPagination();
    this.filterItems();
  }

  clearAllFilters() {
    this.selectedFilterType = 'all';
    this.showFavoritesOnly = false;
    this.searchQuery = '';
    this.resetPagination();
    this.filterItems();
  }

  toggleDropdown(event: Event) {
    event.stopPropagation();
    this.dropdownOpen = !this.dropdownOpen;
    console.log('dropdownOpen:', this.dropdownOpen);
  }

  closeDropdown() {
    this.dropdownOpen = false;
  }

  onUseQuantity(item: TimelineItem, quantity: number, action:string) {
    this.closeDropdown();
    this.onCustomAction.emit({
      action: {
        id: action,
        label: `Usar ${action}`,
        quantity: quantity,
      },
      item: item.data,
    });
  }

  hasActions(): boolean {
    const actions = this.config.actions;
    if (!actions) return false;

    return !!(actions.view?.show || this.hasDropdownActions());
  }

  hasDropdownActions(): boolean {
    const actions = this.config.actions;
    if (!actions) return false;

    return !!(
      actions.use?.show ||
      actions.share?.show ||
      actions.delete?.show ||
      actions.custom?.some((a) => a.show)
    );
  }

  hasCustomActions(): boolean {
    const actions = this.config.actions;
    if (!actions || !actions.custom) return false;

    return actions.custom.some((a) => a.show);
  }

  emitAction(action: string) {
    if (!this.selectedItem) return;

    switch (action) {
      case 'view':
        this.onView.emit(this.selectedItem.data);
        if (this.selectedItem.data?.url) {
          window.open(this.selectedItem.data.url, '_blank');
        }
        break;
      case 'use':
        this.onUse.emit(this.selectedItem.data);
        break;
      case 'share':
        this.onShare.emit(this.selectedItem.data);
        break;
      case 'delete':
        if (confirm(`¿Eliminar "${this.selectedItem.title}"?`)) {
          this.onDelete.emit(this.selectedItem.data);
          const index = this.timelineItems.findIndex(
            (i) => i.id === this.selectedItem?.id,
          );
          if (index !== -1) {
            this.timelineItems.splice(index, 1);
            this.filterItems();
          }
        }
        break;
    }
    this.closeDropdown();
  }

  emitCustomAction(action: any) {
    if (this.selectedItem) {
      this.onCustomAction.emit({ action, item: this.selectedItem.data });
      if (action.action) {
        action.action(this.selectedItem.data);
      }
    }
    this.closeDropdown();
  }

  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      professional: 'Profesional',
      academic: 'Académica',
      technical: 'Técnica',
      language: 'Idioma',
      soft_skills: 'Habilidad',
      consumable: 'Consumible',
      reusable: 'Reutilizable',
      equipment: 'Equipo',
      default: type,
    };
    return labels[type] || type;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      valid: 'Válida',
      expiring: 'Por expirar',
      expired: 'Expirada',
    };
    return labels[status] || status;
  }

  getValidityPercentage(item: any): number {
    if (!item?.expirationDate) return 100;

    const issueDate = new Date(item.issueDate);
    const expirationDate = new Date(item.expirationDate);
    const now = new Date();

    const totalDuration = expirationDate.getTime() - issueDate.getTime();
    const elapsed = now.getTime() - issueDate.getTime();

    if (elapsed <= 0) return 100;
    if (elapsed >= totalDuration) return 0;

    return Math.max(
      0,
      Math.min(100, Math.round((1 - elapsed / totalDuration) * 100)),
    );
  }

  getValidityMessage(item: any): string {
    if (!item?.expirationDate) return 'No expira';

    const expiration = new Date(item.expirationDate);
    const now = new Date();
    const daysLeft = Math.ceil(
      (expiration.getTime() - now.getTime()) / (1000 * 3600 * 24),
    );

    if (daysLeft < 0) return 'Expirada';
    if (daysLeft <= 30) return `Expira en ${daysLeft} días`;
    return `Expira el ${this.formatDate(expiration)}`;
  }

  formatDate(date: string | Date): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
}

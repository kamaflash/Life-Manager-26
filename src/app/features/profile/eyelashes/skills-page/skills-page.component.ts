import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { Character } from '../../../../core/interfaces';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';
import {
  TableAction,
  TableColumn,
  TableComponent,
  TableConfig,
} from '../../../../shared/table/table.component';
import { Router } from '@angular/router';
import { SkillDetailComponent } from './skill-detail/skill-detail.component';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { environment } from '../../../../../enviroments/environment';

interface Skill {
  keyValue: string;
  level: number;
  xp: number;
  locked: boolean;
}

interface SkillPaginatedResponse {
  skills: any[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  pageSize: number;
}

@Component({
  selector: 'app-skills-page',
  standalone: true,
  imports: [CommonModule, TranslatePipe, TableComponent, SkillDetailComponent],
  templateUrl: './skills-page.component.html',
  styleUrl: './skills-page.component.scss',
})
export class SkillsPageComponent implements OnInit, OnDestroy {
  @Input() character!: Character;

  private destroy$ = new Subject<void>();

  // Datos de la tabla
  skills: Skill[] = [];
  loading = false;
  totalItems = 0;
  totalPages = 0;
  pageSelect = 0;
  pageSize = 10;

  // Variables de backend (filtros y ordenamiento)
  sortBy = 'keyValue';
  sortDir = 'asc';
  searchKeyword = '';
  backendFilters: any = {};

  // Configuración de la tabla
  columns: TableColumn[] = [];
  config: TableConfig;

  // Modal de detalle
  showDetails = false;
  selectedSkill: Skill | null = null;

  constructor(
    private i18nService: I18nService,
    private router: Router,
    private baseService: BaseService,
  ) {
    this.config = {
      viewMode: 'table',
      itemsPerPage: 10,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: false,
      stickyHeader: true,
    };
  }

  ngOnInit(): void {
    this.initColumns();
    this.loadSkills();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initColumns(): void {
    this.columns = [
      {
        key: 'name',
        label: this.i18nService.translate('profile.skill'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '250px',
        align: 'left',
        render: (value: string, row: Skill) => {
          const icon = this.getSkillIcon(row.keyValue);
          return `<span class="material-icons text-color p-2">${icon}</span>
                  <span>${value || this.getSkillLabel(row.keyValue)}</span>`;
        },
      },
      {
        key: 'level',
        label: this.i18nService.translate('profile.level'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: number) => `Nv. ${value}`,
      },
      {
        key: 'xp',
        label: 'XP Actual',
        type: 'number',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: number) => `${value} XP`,
      },
      {
        key: 'xpToNextLevel',
        label: 'XP para nivel',
        type: 'number',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: number) => `${value} XP`,
      },
      {
        key: 'progress',
        label: this.i18nService.translate('profile.experience'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: number) => `${value}%`,
      },
    ];
  }

  // ==================== CARGA DE DATOS CON FILTROS ====================

  loadSkills(page = 0): void {
    if (!this.character?.id) return;

    this.loading = true;
    this.pageSelect = page;

    // Construir objeto de filtros
    const filters: any = {
      characterId: this.character.id,
      page: page,
      size: this.pageSize,
      sortBy: this.sortBy,
      sortDir: this.sortDir,
    };

    // 🔥 Aplicar filtros del componente table
    if (this.backendFilters) {
      // keyValue - array de habilidades específicas
      if (this.backendFilters.keyValue?.length > 0) {
        filters.skills = this.backendFilters.keyValue;
      }

      // level - rango de niveles
      if (this.backendFilters.level?.length > 0) {
        const levelRange = this.backendFilters.level[0];
        if (levelRange) {
          const match = levelRange.match(/(\d+)-(\d+)/);
          if (match) {
            filters.minLevel = parseInt(match[1], 10);
            filters.maxLevel = parseInt(match[2], 10);
          } else {
            filters.minLevel = parseInt(levelRange, 10);
          }
        }
      }

      // locked - estado (locked/available)
      if (this.backendFilters.locked?.length > 0) {
        const lockedValue = this.backendFilters.locked[0];
        if (lockedValue === 'locked') {
          filters.locked = true;
        } else if (lockedValue === 'available') {
          filters.locked = false;
        }
      }
    }

    // Búsqueda global
    if (this.searchKeyword) {
      filters.search = this.searchKeyword;
    }

    console.log('Filtros enviados al backend para habilidades:', filters);

    const url = `${environment.baseUrlSpring}characters/skills/search`;

    this.baseService
      .postItem(url, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: SkillPaginatedResponse) => {
          const skills = resp.skills || [];

          this.totalItems = resp.totalItems || skills.length;
          this.totalPages = resp.totalPages || 0;

          const mappedSkills = skills.map((skill: any) => ({
            keyValue: skill.keyValue,
            name: skill.name || this.getSkillLabel(skill.keyValue),
            level: skill.level,
            xp: skill.xp,
            locked: skill.locked,
            progress:
              skill.progress ||
              Math.min(100, Math.round((skill.xp / (skill.level * 100)) * 100)),
            xpToNextLevel: skill.xpToNextLevel || skill.level * 100,
          }));

          if (page === 0) {
            this.skills = mappedSkills;
          } else {
            this.skills = [...this.skills, ...mappedSkills];
          }

          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error loading skills:', error);
          this.loading = false;
          this.skills = [];
        },
      });
  }

  loadMore(): void {
    if (this.skills.length < this.totalItems) {
      this.loadSkills(this.pageSelect + 1);
    }
  }

  // ==================== MÉTODOS DE FILTROS Y ORDENAMIENTO ====================

  onBackendSort(event: { sortBy: string; sortDir: string }): void {
    console.log('Sort recibido:', event);
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.pageSelect = 0;
    this.loadSkills(0);
  }

  onBackendFilter(event: any): void {
    console.log('Filtros recibidos del table:', event);

    const processedFilters: any = {};

    // Mapeo de campos permitidos para filtrar
    const allowedFields = ['keyValue', 'level', 'locked'];

    Object.keys(event).forEach((key) => {
      const values = event[key];

      // Verificar si es un campo permitido y tiene valores
      if (
        allowedFields.includes(key) &&
        values &&
        values.length > 0 &&
        values[0] !== ''
      ) {
        const valuesArray = Array.isArray(values) ? values : [values];
        processedFilters[key] = valuesArray;
      }
    });

    console.log('Filtros procesados para habilidades:', processedFilters);

    this.backendFilters = processedFilters;
    this.pageSelect = 0;
    this.loadSkills(0);
  }

  onBackendSearch(event: string): void {
    console.log('Búsqueda global recibida:', event);
    this.searchKeyword = event || '';
    this.pageSelect = 0;
    this.loadSkills(0);
  }

  resetAllFilters(): void {
    this.searchKeyword = '';
    this.sortBy = 'keyValue';
    this.sortDir = 'asc';
    this.backendFilters = {};
    this.pageSelect = 0;
    this.loadSkills(0);
  }

  // ==================== MÉTODOS DE PAGINACIÓN ====================

  onPlusData(page: number): void {
    if (this.pageSelect + 1 < this.totalPages) {
      this.loadSkills(page);
    }
  }

  onLoadMore(): void {
    this.loadMore();
  }

  // ==================== ACCIONES ====================

  viewDetails(skill: Skill): void {
    this.selectedSkill = skill;
    this.showDetails = true;
  }

  closeDetails(): void {
    this.showDetails = false;
    this.selectedSkill = null;
  }

  closeDetailModal(): void {
    this.showDetails = false;
    this.selectedSkill = null;
  }

  onRowClick(row: Skill): void {
    this.viewDetails(row);
  }

  onActionClick(event: { action: TableAction; row: Skill }): void {
    event.action.onClick?.(event.row);
  }

  onSelectionChange(selectedRows: Skill[]): void {
    console.log('Selected rows:', selectedRows);
  }

  onBulkAction(selectedIds: number[]): void {
    console.log('Bulk action on:', selectedIds);
  }

  // ==================== UTILIDADES ====================

  getSkillIcon(skillKey: string): string {
    const icons: Record<string, string> = {
      math_logic: 'calculate',
      creativity: 'palette',
      responsibility: 'assignment_turned_in',
      basic_computer: 'computer',
      basic_programming: 'code',
      verbal_communication: 'record_voice_over',
      teamwork: 'group',
      adaptability: 'sync',
      leadership: 'star',
      problem_solving: 'psychology',
      office: 'description',
      graphic_design: 'brush',
      mechanics: 'build',
      electricity: 'bolt',
      cooking: 'restaurant',
      languages: 'translate',
    };
    return icons[skillKey] || 'psychology';
  }

  getSkillLabel(skillKey: string | null | undefined): string {
    if (!skillKey) return '—';

    const labels: Record<string, string> = {
      basic_programming: this.i18nService.translate(
        'profile.skills.basic_programming',
      ),
      logic_thinking: this.i18nService.translate(
        'profile.skills.logic_thinking',
      ),
      web_design: this.i18nService.translate('profile.skills.web_design'),
      frontend_development: this.i18nService.translate(
        'profile.skills.frontend_development',
      ),
      data_analysis: this.i18nService.translate('profile.skills.data_analysis'),
      statistics: this.i18nService.translate('profile.skills.statistics'),
      python_basics: this.i18nService.translate('profile.skills.python_basics'),
      cybersecurity_basics: this.i18nService.translate(
        'profile.skills.cybersecurity_basics',
      ),
      network_safety: this.i18nService.translate(
        'profile.skills.network_safety',
      ),
      react: this.i18nService.translate('profile.skills.react'),
      angular: this.i18nService.translate('profile.skills.angular'),
      devops_basics: this.i18nService.translate('profile.skills.devops_basics'),
      ci_cd: this.i18nService.translate('profile.skills.ci_cd'),
      automation: this.i18nService.translate('profile.skills.automation'),
      cloud_basics: this.i18nService.translate('profile.skills.cloud_basics'),
      aws: this.i18nService.translate('profile.skills.aws'),
      azure: this.i18nService.translate('profile.skills.azure'),
      google_cloud: this.i18nService.translate('profile.skills.google_cloud'),
      ai_basics: this.i18nService.translate('profile.skills.ai_basics'),
      machine_learning: this.i18nService.translate(
        'profile.skills.machine_learning',
      ),
      python_advanced: this.i18nService.translate(
        'profile.skills.python_advanced',
      ),
      java_advanced: this.i18nService.translate('profile.skills.java_advanced'),
      object_oriented_design: this.i18nService.translate(
        'profile.skills.object_oriented_design',
      ),
      web_security: this.i18nService.translate('profile.skills.web_security'),
      big_data: this.i18nService.translate('profile.skills.big_data'),
      sql: this.i18nService.translate('profile.skills.sql'),
      mobile_development: this.i18nService.translate(
        'profile.skills.mobile_development',
      ),
      react_native: this.i18nService.translate('profile.skills.react_native'),
      flutter: this.i18nService.translate('profile.skills.flutter'),
      robotics: this.i18nService.translate('profile.skills.robotics'),
      physics_applied: this.i18nService.translate(
        'profile.skills.physics_applied',
      ),
      math_logic: this.i18nService.translate('profile.mathLogic'),
      creativity: this.i18nService.translate('profile.creativity'),
      responsibility: this.i18nService.translate('profile.responsibility'),
      basic_computer: this.i18nService.translate('profile.basicComputer'),
      verbal_communication: this.i18nService.translate(
        'profile.verbalCommunication',
      ),
      teamwork: this.i18nService.translate('profile.teamwork'),
      adaptability: this.i18nService.translate('profile.adaptability'),
      leadership: this.i18nService.translate('profile.leadership'),
      problem_solving: this.i18nService.translate('profile.problemSolving'),
      office: this.i18nService.translate('profile.office'),
      graphic_design: this.i18nService.translate('profile.graphicDesign'),
      mechanics: this.i18nService.translate('profile.mechanics'),
      electricity: this.i18nService.translate('profile.electricity'),
      cooking: this.i18nService.translate('profile.cooking'),
      languages: this.i18nService.translate('profile.languages'),
    };
    return (
      labels[skillKey] ||
      skillKey.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    );
  }
}

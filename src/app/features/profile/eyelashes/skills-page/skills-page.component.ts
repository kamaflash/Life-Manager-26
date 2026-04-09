import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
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
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { SkillDetailComponent } from "./skill-detail/skill-detail.component";

interface Skill {
  keyValue: string;
  level: number;
  xp: number;
  locked: boolean;
}

@Component({
  selector: 'app-skills-page',
  imports: [CommonModule, TranslatePipe, TableComponent, ModalComponent, SkillDetailComponent],
  templateUrl: './skills-page.component.html',
  styleUrl: './skills-page.component.scss',
})
export class SkillsPageComponent implements OnInit {
  @Input() character!: Character;

  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig;
  totalItems: number = 0;
  pageSelect: number = 0;
  showDetails = false;
  selectedSkill: Skill | null = null;

  constructor(
    private i18nService: I18nService,
    private router: Router,
  ) {
    this.config = {
      viewMode: 'table',
      itemsPerPage: 50,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: false,
      stickyHeader: true,
    };
  }

  ngOnInit(): void {
    this.columns = this.generateSkillsColumns();
    this.totalItems = this.getSkillsArray().length;
  }

  /**
   * Genera las columnas para mostrar las habilidades
   */
  private generateSkillsColumns(): TableColumn[] {
    return [
      {
        key: 'keyValue',
        label: this.i18nService.translate('profile.skill'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '250px',
        align: 'left',
        render: (value: string, row: Skill) => {
          const icon = this.getSkillIcon(value);
          return `<span class="material-icons text-color p-2">${icon}</span>
                  <span>${this.getSkillLabel(value)}</span>`;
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
        render: (value: number, row: Skill) => {
          return `Nv. ${value}`;
        },
      },
      {
        key: 'xp',
        label: this.i18nService.translate('profile.experience'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: number, row: Skill) => {
          const xpNeeded = row.level * 100;
          const progress = Math.min(100, Math.round((value / xpNeeded) * 100));
          return `${progress}%`;
        },
      },
      {
        key: 'locked',
        label: this.i18nService.translate('profile.status'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: boolean, row: Skill) => {
          return {
            text: value
              ? this.i18nService.translate('profile.locked')
              : this.i18nService.translate('profile.available'),
            class: value ? 'theme-status-bad' : 'theme-status-good',
          };
        },
      },
    ];
  }
  /**
   * Obtiene todas las habilidades como array
   */
  getSkillsArray(): Skill[] {
    if (!this.character?.skills) return [];
    return Object.values(this.character.skills);
  }

  /**
   * Obtiene el icono de la habilidad
   */
  getSkillIcon(skillKey: string): string {
    const icons: { [key: string]: string } = {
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

  /**
   * Obtiene la etiqueta traducida de la habilidad
   */
  getSkillLabel(skillKey: string | null | undefined): string {
    if (!skillKey) return '—';

    const labels: { [key: string]: string } = {
      // TECHNOLOGY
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

  /**
   * Ver detalles de la habilidad
   */
  viewDetails(skill: Skill): void {
    this.selectedSkill = skill;
    this.showDetails = true;
  }

  onRowClick(row: Skill): void {
    this.viewDetails(row);
  }

  onActionClick(event: { action: TableAction; row: Skill }): void {
    switch (event.action.id) {
      case 'viewDetails':
        this.viewDetails(event.row);
        break;
    }
  }

  onLoadMore(): void {}

  onSelectionChange(selectedRows: Skill[]): void {}

  onBulkAction(selectedIds: number[]): void {}

  loadMoreSkills(page: number = 0): void {}

  closeDetails(): void {
    this.showDetails = false;
    this.selectedSkill = null;
  }
}

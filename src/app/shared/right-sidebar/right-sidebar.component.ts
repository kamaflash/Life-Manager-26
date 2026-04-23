import { Character } from './../../core/interfaces';
import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { environment } from '../../../enviroments/environment';
import { BaseService } from '../../models/services/base/base-service.service';
import { UserService } from '../../models/services/users/users.service';
import { sumarUnDia } from '../../core/utils';
import { SpinnerComponent } from '../spinner/spinner.component';
import { Subject, takeUntil } from 'rxjs';
import { FechaEsPipe } from '../../core/pipe/fecha-es-pipe';
import { TranslatePipe } from '../../core/pipes/translate.pipe';
import { I18nService } from '../../core/services/i18n.service';
import { ProgressModalComponent } from '../progress-modal/progress-modal.component';
import { Router } from '@angular/router';
import { DaysweekPipe } from '../../core/pipe/dayweek.pipe';

const endpoint = environment.baseUrlSpring;

// Interfaces actualizadas para las misiones del backend
interface MissionObjective {
  id: number;
  description: string;
  type: string;
  targetKey: string;
  targetValue: number;
  currentDefault: number;
  optional: boolean;
  orderIndex: number;
  hint: string;
}

interface MissionReward {
  id: number;
  type: string;
  targetKey: string | null;
  value: number;
  itemCode: string | null;
  titleGranted: string | null;
  badgeCode: string | null;
  primary: boolean;
}

interface MissionRequirement {
  id: number;
  type: string;
  targetKey: string | null;
  targetValue: number;
  stringValue: string | null;
  failMessage: string;
}

interface Mission {
  id: number;
  code: string;
  title: string;
  description: string;
  lore: string;
  type: string;
  category: string;
  difficulty: string;
  minAge: number;
  requiredXpJobs: number;
  requiredXpAcademy: number;
  repeatable: boolean;
  cooldownHours: number | null;
  hidden: boolean;
  autoAccept: boolean;
  orderInChain: number;
  chainId: number | null;
  iconUrl: string;
  bannerUrl: string;
  objectives: MissionObjective[];
  rewards: MissionReward[];
  requirements: MissionRequirement[];
  unlocksMissionCodes: string[];
}

interface CharacterMissionRecord {
  id: number;
  characterId: number;
  missionId: number;
  mission: Mission;
  status: 'ACTIVE' | 'COMPLETED' | 'FAILED' | 'ABANDONED';
  progress: number;
  objectivesProgress: ObjectiveProgress[];
  rewardsClaimed: boolean;
  startedAt: string;
  completedAt?: string;
  expiresAt?: string;
  updatedAt: string;
}

interface ObjectiveProgress {
  objectiveId: number;
  currentValue: number;
  completed: boolean;
  description: string;
}

interface Quest {
  id: string;
  title: string;
  description: string;
  progress: number;
  reward: string;
  status: 'active' | 'completed' | 'locked';
  recordId?: number;
  missionId?: number;
  rewards?: MissionReward[];
  mission?: Mission;
  lore?: string;
  type?: string;
  category?: string;
  difficulty?: string;
}

interface StatCard {
  title: string;
  value: any[];
  icon: string;
  color: string;
  change?: string;
}

@Component({
  selector: 'app-right-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    FechaEsPipe,
    DaysweekPipe,
    TranslatePipe,
    ProgressModalComponent,
  ],
  providers: [DatePipe],
  templateUrl: './right-sidebar.component.html',
  styleUrls: ['./right-sidebar.component.scss'],
})
export class RightSidebarComponent implements OnInit, OnDestroy {
  @Input() rightPanelOpen = true;
  @Output() toggleRightPanel = new EventEmitter<void>();
  private destroy$ = new Subject<void>();
  pa = 5;
  toDay: Date = new Date();
  playerStats: StatCard[] = [];
  activeQuests: Quest[] = [];
  availableQuests: Quest[] = [];
  upcomingEvents: { time: string; title: string; type: string }[] = [];
  resources = {
    actionPoints: 5,
    skillPoints: 3,
    dailyActions: 2,
    weeklyGoals: 4,
  };
  isLoading = false;
  character: Character | null = null;
  progress = false;
  selectedMission: Mission | null = null;
  showMissionModal = false;

  constructor(
    private baseService: BaseService,
    private userService: UserService,
    private translateService: I18nService,
    private datePipe: DatePipe,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (this.userService.system?.actualityAt) {
      this.toDay = new Date(this.userService.system.actualityAt);
    }

    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.character = user?.persons || null;
        this.updateStats();
        this.loadActiveMissions();
        this.getAvailableMissions();
      });

    this.userService.paChange.pipe(takeUntil(this.destroy$)).subscribe((pa) => {
      this.pa = pa ?? 5;
      this.updateStats();
    });

    this.userService.systemChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.userService.system?.actualityAt) {
          this.toDay = new Date(this.userService.system.actualityAt);
          this.updateStats();
        }
      });

    this.initializeTranslations();

    this.translateService
      .getCurrentLanguage$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.initializeTranslations();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Carga las misiones activas del personaje desde el backend
   * Usa el endpoint: GET /api/missions/characters/{characterId}/active
   */
  loadActiveMissions(): void {
    const characterId = this.character?.id || this.userService.user?.persons?.id;

    if (!characterId) {
      console.log('No character ID available, usando misiones de demostración');
      this.loadDemoMissions();
      return;
    }

    this.isLoading = true;
    const url = `${endpoint}missions/characters/${characterId}/active`;

    this.baseService.getItems(url).subscribe({
      next: (records: CharacterMissionRecord[]) => {
        console.log('Misiones activas cargadas:', records);
        this.activeQuests = this.transformMissionRecordsToQuests(records);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar misiones activas:', error);
        this.isLoading = false;
        this.loadDemoMissions();
      }
    });
  }

  /**
   * Obtiene las misiones disponibles para el personaje
   * Usa el endpoint: GET /api/missions/characters/{characterId}/available
   */
  getAvailableMissions(): void {
    const characterId = this.character?.id || this.userService.user?.persons?.id;

    if (!characterId) {
      console.error('No character ID available');
      return;
    }

    const url = `${endpoint}missions/characters/${characterId}/available`;
    this.baseService.getItems(url).subscribe({
      next: (missions: Mission[]) => {
        console.log('Misiones disponibles:', missions);
        this.availableQuests = missions.map(mission => ({
          id: mission.id.toString(),
          missionId: mission.id,
          title: mission.title,
          description: mission.description,
          progress: 0,
          reward: this.formatRewards(mission.rewards),
          status: 'active',
          rewards: mission.rewards,
          mission: mission,
          lore: mission.lore,
          type: mission.type,
          category: mission.category,
          difficulty: mission.difficulty
        }));
      },
      error: (error) => {
        console.error('Error al obtener misiones disponibles:', error);
      },
    });
  }

  /**
   * Transforma los registros de misión del backend al formato Quest del frontend
   */
  private transformMissionRecordsToQuests(records: CharacterMissionRecord[]): Quest[] {
    if (!records || records.length === 0) return [];

    return records.map(record => ({
      id: record.missionId.toString(),
      recordId: record.id,
      missionId: record.missionId,
      title: record.mission.title,
      description: record.mission.description,
      progress: record.progress,
      reward: this.formatRewards(record.mission.rewards),
      status: record.status === 'ACTIVE' ? 'active' :
              record.status === 'COMPLETED' ? 'completed' : 'locked',
      rewards: record.mission.rewards,
      mission: record.mission,
      lore: record.mission.lore,
      type: record.mission.type,
      category: record.mission.category,
      difficulty: record.mission.difficulty
    }));
  }

  /**
   * Formatea las recompensas para mostrarlas como texto
   */
  private formatRewards(rewards: MissionReward[]): string {
    if (!rewards || rewards.length === 0) return 'Sin recompensa';

    const rewardStrings = rewards.map(reward => {
      switch(reward.type) {
        case 'MONEY':
          return `${reward.value}€`;
        case 'XP_JOBS':
          return `${reward.value} XP Trabajo`;
        case 'XP_ACADEMY':
          return `${reward.value} XP Estudio`;
        case 'STAT_BOOST':
          return `+${reward.value} Estadística`;
        case 'SKILL_BOOST':
          return `+${reward.value} Habilidad`;
        case 'ITEM':
          return `Item: ${reward.itemCode}`;
        case 'TITLE':
          return `Título: ${reward.titleGranted}`;
        case 'BADGE':
          return `Insignia: ${reward.badgeCode}`;
        default:
          return `${reward.type}: ${reward.value}`;
      }
    });

    return rewardStrings.join(', ');
  }

  /**
   * Carga misiones de demostración (fallback cuando no hay conexión o datos)
   */
  private loadDemoMissions(): void {
    this.activeQuests = [
      {
        id: 'q1',
        title: this.translateService.translate('rightSidebar.firstJob'),
        description: this.translateService.translate('rightSidebar.firstJobDesc'),
        progress: 60,
        reward: '€1,000',
        status: 'active',
      },
    ];
  }

  private initializeTranslations(): void {
    this.playerStats = [
      {
        title: this.translateService.translate('rightSidebar.hour'),
        value: [this.datePipe.transform(this.toDay, 'HH:mm')],
        icon: 'trending_up',
        color: 'blue',
        change: this.translateService.translate('rightSidebar.paChange'),
      },
      {
        title: this.translateService.translate('rightSidebar.balance'),
        value: ['€12,500'],
        icon: 'account_balance',
        color: 'emerald',
        change: this.translateService.translate('rightSidebar.balanceChange'),
      },
      {
        title: this.translateService.translate('rightSidebar.energy'),
        value: ['85/100'],
        icon: 'bolt',
        color: 'amber',
        change: this.translateService.translate('rightSidebar.energyChange'),
      },
      {
        title: this.translateService.translate('rightSidebar.stress'),
        value: ['78%'],
        icon: 'star',
        color: 'purple',
        change: this.translateService.translate('rightSidebar.stressChange'),
      },
      {
        title: this.translateService.translate('rightSidebar.happy'),
        value: ['85/100'],
        icon: 'bolt',
        color: 'amber',
        change: this.translateService.translate('rightSidebar.happyChange'),
      },
      {
        title: this.translateService.translate('rightSidebar.salud'),
        value: ['78%'],
        icon: 'star',
        color: 'purple',
        change: this.translateService.translate('rightSidebar.salud'),
      },
    ];

    this.upcomingEvents = [
      {
        time: this.translateService.translate('rightSidebar.in2Hours'),
        title: this.translateService.translate('rightSidebar.jobInterview'),
        type: 'empleo',
      },
      {
        time: this.translateService.translate('rightSidebar.tomorrow'),
        title: this.translateService.translate('rightSidebar.finalExam'),
        type: 'educacion',
      },
      {
        time: this.translateService.translate('rightSidebar.in3Days'),
        title: this.translateService.translate('rightSidebar.familyMeeting'),
        type: 'social',
      },
    ];
  }

  /**
   * Avanza al siguiente turno/día
   */
  advance(): void {
    this.isLoading = true;
    this.progress = true;
    // Tu lógica existente para avanzar turno
  }

  /**
   * Completa una misión y reclama sus recompensas
   */
  completeQuest(questId: string): void {
    const quest = this.activeQuests.find((q) => q.id === questId);

    if (!quest || quest.status !== 'active') {
      console.log('Misión no disponible para completar');
      return;
    }

    if (!quest.recordId) {
      console.log('Misión de demostración, completando localmente');
      quest.status = 'completed';
      quest.progress = 100;
      return;
    }

    this.isLoading = true;

    const completeUrl = `${endpoint}missions/records/${quest.recordId}/complete`;
    this.baseService.postItem(completeUrl, {}).subscribe({
      next: (completedRecord: CharacterMissionRecord) => {
        console.log('Misión completada:', completedRecord);

        const claimUrl = `${endpoint}missions/records/${quest.recordId}/claim-rewards`;
        this.baseService.postItem(claimUrl, {}).subscribe({
          next: (claimedRecord: CharacterMissionRecord) => {
            console.log('Recompensas reclamadas:', claimedRecord);
            quest.status = 'completed';
            quest.progress = 100;
            this.isLoading = false;
            this.loadActiveMissions();
            this.userService.reloadData();
          },
          error: (error) => {
            console.error('Error al reclamar recompensas:', error);
            this.isLoading = false;
          }
        });
      },
      error: (error) => {
        console.error('Error al completar misión:', error);
        this.isLoading = false;
      }
    });
  }

  /**
   * Ver detalles de una misión
   */
  viewQuestDetails(quest: Quest): void {
    if (quest.mission) {
      // Si ya tenemos la misión completa, mostrarla
      this.showMissionDetails(quest.mission);
    } else if (quest.missionId) {
      // Si no, obtenerla del backend
      const url = `${endpoint}missions/${quest.missionId}`;
      this.baseService.getItems(url).subscribe({
        next: (mission: Mission) => {
          console.log('Detalles de la misión obtenidos:', mission);
          this.showMissionDetails(mission);
        },
        error: (error) => {
          console.error('Error al obtener detalles de la misión:', error);
        }
      });
    } else {
      console.log('Detalles de misión (demo):', quest);
    }
  }

  /**
   * Muestra los detalles completos de la misión
   */
  showMissionDetails(mission: Mission): void {
    this.selectedMission = mission;
    this.showMissionModal = true;

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`🎯 MISIÓN: ${mission.title}`);
    console.log(`📝 Código: ${mission.code}`);
    console.log(`📖 Descripción: ${mission.description}`);
    console.log(`💭 Lore: ${mission.lore}`);
    console.log(`🏷️ Tipo: ${mission.type} | Categoría: ${mission.category} | Dificultad: ${mission.difficulty}`);
    console.log(`👤 Edad mínima: ${mission.minAge}`);
    console.log(`💼 XP Trabajo requerido: ${mission.requiredXpJobs}`);
    console.log(`📚 XP Academia requerido: ${mission.requiredXpAcademy}`);
    console.log(`🔄 Repetible: ${mission.repeatable ? 'Sí' : 'No'}`);
    console.log(`🤖 Auto-aceptar: ${mission.autoAccept ? 'Sí' : 'No'}`);
    console.log(`🔗 Orden en cadena: ${mission.orderInChain || 'N/A'}`);
    console.log('');

    console.log('📋 OBJETIVOS:');
    mission.objectives.forEach((obj, index) => {
      console.log(`  ${index + 1}. ${obj.description}`);
      console.log(`     Tipo: ${obj.type}`);
      console.log(`     Objetivo: ${obj.targetValue} ${obj.targetKey}`);
      console.log(`     Opcional: ${obj.optional ? 'Sí' : 'No'}`);
      console.log(`     Pista: ${obj.hint}`);
    });
    console.log('');

    console.log('🎁 RECOMPENSAS:');
    mission.rewards.forEach((reward, index) => {
      const primary = reward.primary ? '⭐ Principal' : '';
      console.log(`  ${index + 1}. ${reward.type}: ${reward.value} ${primary}`);
      if (reward.titleGranted) console.log(`     Título: ${reward.titleGranted}`);
      if (reward.badgeCode) console.log(`     Insignia: ${reward.badgeCode}`);
      if (reward.itemCode) console.log(`     Item: ${reward.itemCode}`);
    });
    console.log('');

    console.log('🔒 REQUISITOS:');
    mission.requirements.forEach((req, index) => {
      console.log(`  ${index + 1}. ${req.type}: ${req.targetValue || req.stringValue}`);
      console.log(`     Mensaje: ${req.failMessage}`);
    });
    console.log('');

    if (mission.unlocksMissionCodes && mission.unlocksMissionCodes.length > 0) {
      console.log('🔓 DESBLOQUEA:');
      mission.unlocksMissionCodes.forEach(code => {
        console.log(`  - ${code}`);
      });
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  }

  /**
   * Cierra el modal de detalles de misión
   */
  closeMissionModal(): void {
    this.showMissionModal = false;
    this.selectedMission = null;
  }

  /**
   * Acepta una misión disponible
   */
  acceptMission(mission: Mission): void {
    const characterId = this.character?.id || this.userService.user?.persons?.id;

    if (!characterId) {
      console.error('No character ID available');
      return;
    }

    const url = `${endpoint}missions/accept`;
    const body = {
      characterId: characterId,
      missionId: mission.id
    };

    this.baseService.postItem(url, body).subscribe({
      next: (record: CharacterMissionRecord) => {
        console.log('Misión aceptada:', record);
        this.loadActiveMissions();
        this.getAvailableMissions();
        this.closeMissionModal();
      },
      error: (error) => {
        console.error('Error al aceptar misión:', error);
      }
    });
  }

  formatPercentage(value: number): string {
    return `${value}%`;
  }

  getColorClass(color: string): string {
    const colorMap: Record<string, string> = {
      blue: 'text-blue-500 bg-blue-500/10',
      emerald: 'text-emerald-500 bg-emerald-500/10',
      amber: 'text-amber-500 bg-amber-500/10',
      purple: 'text-purple-500 bg-purple-500/10',
      red: 'text-red-500 bg-red-500/10',
      green: 'text-green-500 bg-green-500/10',
    };
    return colorMap[color] || 'text-gray-500 bg-gray-500/10';
  }

  getDifficultyColor(difficulty: string): string {
    const colorMap: Record<string, string> = {
      'EASY': 'text-green-500',
      'MEDIUM': 'text-yellow-500',
      'HARD': 'text-orange-500',
      'EXPERT': 'text-red-500',
      'MASTER': 'text-purple-500'
    };
    return colorMap[difficulty] || 'text-gray-500';
  }

  getEventTypeClass(type: string): string {
    const typeMap: Record<string, string> = {
      empleo: 'bg-blue-500/20 text-blue-300',
      educacion: 'bg-purple-500/20 text-purple-300',
      social: 'bg-amber-500/20 text-amber-300',
      finanzas: 'bg-emerald-500/20 text-emerald-300',
    };
    return typeMap[type] || 'bg-gray-500/20 text-gray-300';
  }

  getEventIcon(type: string): string {
    const iconMap: Record<string, string> = {
      empleo: 'work',
      educacion: 'school',
      social: 'groups',
      finanzas: 'account_balance',
    };
    return iconMap[type] || 'event';
  }

  private updateStats(): void {
    this.playerStats = [
      {
        title: 'Hora',
        value: [this.datePipe.transform(this.toDay, 'HH:mm')],
        icon: 'trending_up',
        color: 'blue',
        change: '+2 este mes',
      },
      {
        title: 'Balance',
        value: [this.character?.accounts?.[0]?.balance + ' €' || '€0'],
        icon: 'account_balance',
        color: 'emerald',
        change: '+€1,200',
      },
      {
        title: 'Energía',
        value: [`${this.character?.stats?.energy || 100}%`],
        icon: 'bolt',
        color: 'amber',
        change: '-15 hoy',
      },
      {
        title: 'Estrés',
        value: [`${this.character?.stats?.stress || 0}%`],
        icon: 'star',
        color: 'purple',
        change: '+5%',
      },
      {
        title: 'Felicidad',
        value: [`${this.character?.stats?.happiness || 100}%`],
        icon: 'smile',
        color: 'green',
        change: '+10 hoy',
      },
      {
        title: 'Salud',
        value: [`${this.character?.stats?.health || 100}%`],
        icon: 'heart',
        color: 'red',
        change: '+5%',
      },
    ];
  }

  closeProgress(): void {
    this.userService.reloadData();
    setTimeout(() => {
      this.progress = false;
      this.loadActiveMissions();
    }, 1000);
  }

  getPa(): number {
    return this.userService.system?.pa ?? 0;
  }
getLevel(): number {
    return this.userService.user?.persons.level || 1;
  }
  getXp(): number {
    return this.userService.user?.persons.xpJobs + this.userService.user?.persons.xpAcademy;
  }
  getStatValue(statName: string): any {
    const stat = this.playerStats.find(s => s.title === statName);
    return stat ? stat.value : null;
  }

  getStatPercentage(statName: string): number {
    const stat = this.playerStats.find(s => s.title === statName);
    if (!stat || !stat.value) return 0;

    let currentValue = 0;
    if (Array.isArray(stat.value) && stat.value.length > 0) {
      const valueStr = stat.value[0];
      if (typeof valueStr === 'string' && valueStr.includes('/')) {
        currentValue = parseInt(valueStr.split('/')[0], 10);
      } else if (typeof valueStr === 'number') {
        currentValue = valueStr;
      } else if (typeof valueStr === 'string') {
        currentValue = parseInt(valueStr, 10);
      }
    }

    const maxValues: { [key: string]: number } = {
      'Energía': 100,
      'Estrés': 100,
      'Salud': 100,
      'Felicidad': 100
    };

    const max = maxValues[statName] || 100;
    return Math.min(100, (currentValue / max) * 100);
  }
}

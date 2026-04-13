// work-experience.component.ts
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { environment } from '../../../../../enviroments/environment';
import { TranslatePipe } from '../../../../core/pipes';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';

const endpoint = environment.baseUrlSpring;

interface JobExperience {
  id: number;
  positionTitle: string;
  companyName: string;
  companyLogo?: string;
  startDate: Date;
  endDate?: Date;
  isCurrent: boolean;
  salary: number;
  contractType: string;
  workModality: string;
  description?: string;
  achievements?: string[];
}

interface JobApplication {
  id: number;
  positionTitle: string;
  companyName: string;
  status: string;
  matchScore: number;
  appliedAt: Date;
  interviewDate?: Date;
  stage: string;
}

interface JobContract {
  contractId: number;
  contractNumber: string;
  positionTitle: string;
  companyName: string;
  baseSalary: number;
  status: string;
  issuedAt: Date;
  validUntil: Date;
  startDate?: Date;
}

@Component({
  selector: 'app-workexperience',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './workexperience.component.html',
  styleUrls: ['./workexperience.component.scss'],
})
export class WorkexperienceComponent implements OnInit, OnDestroy {
  @Input() character: any;

  private destroy$ = new Subject<void>();

  // Configuración de pestañas
  tabs = [
    { id: 'current', label: 'Trabajo Actual', icon: 'work', disabled: false },
    {
      id: 'history',
      label: 'Historial Laboral',
      icon: 'history',
      disabled: false,
    },
  ];

  activeTab = 'current';

  // Datos
  currentJob: JobExperience | null = null;
  workHistory: JobExperience[] = [];
  applications: JobApplication[] = [];
  contracts: JobContract[] = [];
  pendingContracts: JobContract[] = [];

  // Loading states
  loading = {
    current: false,
    history: false,
    applications: false,
    contracts: false,
  };

  // Selected items
  selectedContract: JobContract | null = null;
  showContractModal = false;

  constructor(
    private userService: UserService,
    private baseService: BaseService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.character = user?.persons ?? null;
        if (this.character) {
          this.loadAllData();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  getActiveTabLabel(): string {
    const tab = this.tabs.find((t) => t.id === this.activeTab);
    return tab ? tab.label : '';
  }

  loadAllData(): void {
    this.loadCurrentJob();
    this.loadWorkHistory();
    this.loadApplications();
    this.loadContracts();
  }

  // ==================== CARGA DE DATOS ====================

  loadCurrentJob(): void {
    this.loading.current = true;
    this.baseService
      .getItems(`${endpoint}jobs/character/${this.character?.id}/current`)
      .subscribe({
        next: (response: any) => {
          this.currentJob = response;
          this.loading.current = false;
        },
        error: () => {
          this.currentJob = null;
          this.loading.current = false;
        },
      });
  }

  loadWorkHistory(): void {
    this.loading.history = true;
    this.baseService
      .getItems(`${endpoint}jobs/character/${this.character?.id}/history`)
      .subscribe({
        next: (response: any[]) => {
          this.workHistory = response;
          this.loading.history = false;
        },
        error: () => {
          this.workHistory = [];
          this.loading.history = false;
        },
      });
  }

  loadApplications(): void {
    this.loading.applications = true;
    this.baseService
      .getItems(`${endpoint}job-applications/character/${this.character?.id}`)
      .subscribe({
        next: (response: any[]) => {
          this.applications = response;
          this.loading.applications = false;
        },
        error: () => {
          this.applications = [];
          this.loading.applications = false;
        },
      });
  }

  loadContracts(): void {
    this.loading.contracts = true;
    this.baseService
      .getItems(
        `${endpoint}job-applications/character/${this.character?.id}/contracts`,
      )
      .subscribe({
        next: (response: any[]) => {
          this.contracts = response;
          this.pendingContracts = response.filter(
            (c) => c.status === 'PENDING',
          );
          this.loading.contracts = false;
        },
        error: () => {
          this.contracts = [];
          this.pendingContracts = [];
          this.loading.contracts = false;
        },
      });
  }

  // ==================== ACCIONES ====================

  viewContract(contract: JobContract): void {
    this.selectedContract = contract;
    this.showContractModal = true;
  }

  acceptContract(contract: JobContract): void {
    this.baseService
      .postItem(
        `${endpoint}job-applications/contracts/${contract.contractId}/accept`,
        {},
      )
      .subscribe({
        next: () => {
          this.loadContracts();
          this.showContractModal = false;
        },
        error: (err) => console.error('Error accepting contract', err),
      });
  }

  rejectContract(contract: JobContract): void {
    if (confirm('¿Estás seguro de que quieres rechazar esta oferta?')) {
      this.baseService
        .postItem(
          `${endpoint}job-applications/contracts/${contract.contractId}/reject`,
          {},
        )
        .subscribe({
          next: () => {
            this.loadContracts();
            this.showContractModal = false;
          },
          error: (err) => console.error('Error rejecting contract', err),
        });
    }
  }

  withdrawApplication(applicationId: number): void {
    if (confirm('¿Estás seguro de que quieres retirar esta solicitud?')) {
      this.baseService
        .getItems(`${endpoint}job-applications/${applicationId}/withdraw`)
        .subscribe({
          next: () => {
            this.loadApplications();
          },
          error: (err) => console.error('Error withdrawing application', err),
        });
    }
  }

  goToJobSearch(): void {
    this.router.navigate(['/jobs']);
  }

  closeContractModal(): void {
    this.showContractModal = false;
    this.selectedContract = null;
  }

  // ==================== UTILIDADES ====================

  getNonPendingContracts(): JobContract[] {
    return this.contracts.filter((c) => c.status !== 'PENDING');
  }

  getAcceptedContractsCount(): number {
    return this.contracts.filter((c) => c.status === 'ACCEPTED').length;
  }

  getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      PENDING: 'theme-status-warning',
      REVIEWING: 'theme-status-info',
      INTERVIEW_SCHEDULED: 'theme-status-excellent',
      OFFERED: 'theme-status-good',
      HIRED: 'theme-status-good',
      REJECTED: 'theme-status-bad',
      WITHDRAWN: 'theme-muted',
    };
    return classes[status] || 'theme-muted';
  }

  getStatusText(status: string): string {
    const texts: Record<string, string> = {
      PENDING: 'Pendiente',
      REVIEWING: 'En revisión',
      INTERVIEW_SCHEDULED: 'Entrevista programada',
      OFFERED: 'Oferta recibida',
      HIRED: 'Contratado',
      REJECTED: 'Rechazado',
      WITHDRAWN: 'Retirado',
    };
    return texts[status] || status;
  }

  getStageText(stage: string): string {
    const texts: Record<string, string> = {
      APPLICATION: 'Aplicación enviada',
      CV_REVIEW: 'Revisión de CV',
      PHONE_SCREEN: 'Entrevista telefónica',
      TECHNICAL: 'Prueba técnica',
      HR_INTERVIEW: 'Entrevista RRHH',
      OFFER: 'Oferta',
      HIRED: 'Contratado',
    };
    return texts[stage] || stage;
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return 'Por definir';
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return 'Por definir';
      return d.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return 'Por definir';
    }
  }

  formatSalary(salary: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(salary);
  }
}

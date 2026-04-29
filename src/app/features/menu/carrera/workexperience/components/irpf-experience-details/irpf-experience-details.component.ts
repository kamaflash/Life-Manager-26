// components/irpf-experience-details/irpf-experience-details.component.ts
import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../../../../core/pipes';
import { TaxDashboard, TaxFiling, TaxFilingPeriod, TaxWithholdingHistory } from '../../../../../../core/interfaces';
import { BaseService } from '../../../../../../models/services/base/base-service.service';
import { environment } from '../../../../../../../enviroments/environment';


@Component({
  selector: 'app-irpf-experience-details',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './irpf-experience-details.component.html',
  styleUrls: ['./irpf-experience-details.component.scss']
})
export class IrpfExperienceDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @Input() character!: any;

  // ==================== PROPIEDADES ====================
  irpfLoading = false;
  irpfDashboard: TaxDashboard | null = null;
  taxFilings: TaxFiling[] = [];
  currentFiling: TaxFiling | null = null;
  activePeriod: TaxFilingPeriod | null = null;
  selectedYear: number = new Date().getFullYear() - 1;
  withholdingHistory: TaxWithholdingHistory | null = null;
  showFilingModal = false;
  isSubmitting = false;
  showPaymentModal = false;
  isProcessing = false;

  constructor(private baseService: BaseService) {}

  ngOnInit(): void {
    if (this.character?.id) {
      this.loadAllData();
    }
  }

  // ==================== CARGA DE DATOS ====================
  loadAllData(): void {
    this.getTaxDashboard();
    this.getWithholdingHistory();
    this.getTaxFilings();
    this.getActivePeriod();
  }

  getTaxDashboard(): void {
    this.irpfLoading = true;
    const url = `${environment.baseUrlSpring}tax/dashboard/character/${this.character.id}/year/${this.selectedYear}`;

    this.baseService.getItems(url).subscribe({
      next: (response: TaxDashboard) => {
        this.irpfDashboard = response;
        this.irpfLoading = false;
      },
      error: (error) => {
        console.error('Error al cargar dashboard IRPF:', error);
        this.irpfLoading = false;
      }
    });
  }

  getWithholdingHistory(): void {
    const url = `${environment.baseUrlSpring}tax/withholdings/history/character/${this.character.id}/year/${this.selectedYear}`;

    this.baseService.getItems(url).subscribe({
      next: (response: TaxWithholdingHistory) => {
        this.withholdingHistory = response;
      },
      error: (error) => {
        console.error('Error al cargar historial de retenciones:', error);
      }
    });
  }

  getTaxFilings(): void {
    const url = `${environment.baseUrlSpring}tax/filings/character/${this.character.id}`;

    this.baseService.getItems(url).subscribe({
      next: (response: TaxFiling[]) => {
        this.taxFilings = response || [];
        this.currentFiling = this.taxFilings.find(f => f.taxYear === this.selectedYear) || null;
      },
      error: (error) => {
        console.error('Error al cargar declaraciones:', error);
        this.taxFilings = [];
      }
    });
  }

  getActivePeriod(): void {
    const url = `${environment.baseUrlSpring}tax/periods/active`;

    this.baseService.getItems(url).subscribe({
      next: (response: TaxFilingPeriod) => {
        this.activePeriod = response;
      },
      error: (error) => {
        console.error('Error al cargar período activo:', error);
      }
    });
  }

  // ==================== ACCIONES ====================
  onYearChange(): void {
    this.getTaxDashboard();
    this.getWithholdingHistory();
    this.getTaxFilings();
  }

  createOrUpdateDraft(): void {
    this.irpfLoading = true;
    const url = `${environment.baseUrlSpring}tax/filings/draft/character/${this.character.id}/year/${this.selectedYear}`;

    this.baseService.postItem(url, {}).subscribe({
      next: (response: TaxFiling) => {
        this.currentFiling = response;
        this.getTaxFilings();
        this.irpfLoading = false;
        this.showSuccessMessage('Borrador de declaración creado/actualizado');
      },
      error: (error) => {
        console.error('Error al crear borrador:', error);
        this.irpfLoading = false;
        this.showErrorMessage('Error al crear el borrador');
      }
    });
  }

  submitFiling(): void {
    if (!this.currentFiling) return;

    this.isSubmitting = true;
    const url = `${environment.baseUrlSpring}tax/filings/${this.currentFiling.id}/submit?characterId=${this.character.id}`;

    this.baseService.postItem(url, {}).subscribe({
      next: (response: TaxFiling) => {
        this.currentFiling = response;
        this.isSubmitting = false;
        this.showFilingModal = false;
        this.showSuccessMessage('Declaración presentada correctamente');
        this.getTaxFilings();
        this.getTaxDashboard();
      },
      error: (error) => {
        console.error('Error al presentar declaración:', error);
        this.isSubmitting = false;
        this.showErrorMessage('Error al presentar la declaración');
      }
    });
  }

  processPayment(): void {
    if (!this.currentFiling || !this.character?.accounts?.length) {
      this.showErrorMessage('No tienes una cuenta bancaria configurada');
      return;
    }

    const accountId = this.character.accounts[0].id;
    this.isProcessing = true;

    let url = '';
    if (this.currentFiling.resultType === 'TO_PAY') {
      url = `${environment.baseUrlSpring}tax/filings/${this.currentFiling.id}/payment?accountId=${accountId}&fullPayment=true`;
    } else if (this.currentFiling.resultType === 'TO_RECEIVE') {
      url = `${environment.baseUrlSpring}tax/filings/${this.currentFiling.id}/refund?accountId=${accountId}`;
    } else {
      this.isProcessing = false;
      return;
    }

    this.baseService.postItem(url, {}).subscribe({
      next: (response: TaxFiling) => {
        this.currentFiling = response;
        this.isProcessing = false;
        this.showPaymentModal = false;
        const message = this.currentFiling.resultType === 'TO_PAY'
          ? 'Pago procesado correctamente'
          : 'Devolución procesada correctamente';
        this.showSuccessMessage(message);
        this.getTaxDashboard();
        this.getTaxFilings();
      },
      error: (error) => {
        console.error('Error al procesar:', error);
        this.isProcessing = false;
        this.showErrorMessage('Error al procesar la operación');
      }
    });
  }

  // ==================== HELPERS ====================
  getYearsOptions(): number[] {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let i = currentYear; i >= currentYear - 5; i--) {
      years.push(i);
    }
    return years;
  }

  canSubmitFiling(): boolean {
    if (!this.currentFiling) return false;
    if (!this.activePeriod) return false;
    if (this.activePeriod.status !== 'ACTIVE') return false;
    if (this.currentFiling.status !== 'DRAFT') return false;
    return true;
  }

  canProcessPayment(): boolean {
    if (!this.currentFiling) return false;
    if (this.currentFiling.status !== 'SUBMITTED') return false;
    if (this.currentFiling.resultType === 'NEUTRAL') return false;
    if (this.currentFiling.paymentStatus === 'PAID' || this.currentFiling.paymentStatus === 'REFUNDED') return false;
    return true;
  }

  openSubmitModal(): void {
    this.showFilingModal = true;
  }

  closeFilingModal(): void {
    this.showFilingModal = false;
  }

  openPaymentModal(): void {
    this.showPaymentModal = true;
  }

  closePaymentModal(): void {
    this.showPaymentModal = false;
  }

  // ==================== FORMATOS ====================
  formatCurrency(value: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value || 0);
  }

  formatPercent(value: number): string {
    return `${value || 0}%`;
  }

  formatDateString(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  formatMonth(period: string): string {
    if (!period) return '-';
    const [year, month] = period.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  }

  // ==================== COLORES Y ESTADOS ====================
  getResultTypeIcon(resultType: string): string {
    switch (resultType) {
      case 'TO_PAY': return 'payments';
      case 'TO_RECEIVE': return 'currency_exchange';
      case 'NEUTRAL': return 'check_circle';
      default: return 'pending';
    }
  }

  getResultTypeColor(resultType: string): string {
    switch (resultType) {
      case 'TO_PAY': return '#ef4444';
      case 'TO_RECEIVE': return '#22c55e';
      case 'NEUTRAL': return '#3b82f6';
      default: return '#9e9e9e';
    }
  }

  getResultTypeText(resultType: string): string {
    switch (resultType) {
      case 'TO_PAY': return 'A pagar';
      case 'TO_RECEIVE': return 'A devolver';
      case 'NEUTRAL': return 'Neutro';
      default: return 'Borrador';
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'COMPLETED': return '#22c55e';
      case 'SUBMITTED': return '#3b82f6';
      case 'DRAFT': return '#eab308';
      case 'CANCELLED': return '#ef4444';
      default: return '#9e9e9e';
    }
  }

  getPaymentStatusText(status: string): string {
    switch (status) {
      case 'PAID': return 'Pagado';
      case 'PENDING': return 'Pendiente';
      case 'OVERDUE': return 'Vencido';
      case 'REFUNDED': return 'Devuelto';
      default: return status;
    }
  }

  getResultTypeFromResult(result: number): string {
    if (result > 0) return 'TO_PAY';
    if (result < 0) return 'TO_RECEIVE';
    return 'NEUTRAL';
  }

  getFilingProgress(status: string): string {
    switch (status) {
      case 'DRAFT': return '25%';
      case 'SUBMITTED': return '50%';
      case 'PROCESSING': return '75%';
      case 'COMPLETED': return '100%';
      default: return '0%';
    }
  }

  calculateAverageRate(): number {
    return this.withholdingHistory?.averageRate || 0;
  }

  getTotalWithheld(): number {
    return this.withholdingHistory?.totalAnnualWithheld || 0;
  }

  getTotalGross(): number {
    return this.withholdingHistory?.totalAnnualGross || 0;
  }

  selectHistoricalFiling(filing: TaxFiling): void {
    this.currentFiling = filing;
    // Scroll al top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ==================== NOTIFICACIONES ====================
  showSuccessMessage(message: string): void {
    // Implementa tu sistema de notificaciones
    console.log('✅ Success:', message);
    // Ejemplo con alert (reemplazar por tu sistema)
    // this.toastr.success(message);
  }

  showErrorMessage(message: string): void {
    // Implementa tu sistema de notificaciones
    console.error('❌ Error:', message);
    // Ejemplo con alert (reemplazar por tu sistema)
    // this.toastr.error(message);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

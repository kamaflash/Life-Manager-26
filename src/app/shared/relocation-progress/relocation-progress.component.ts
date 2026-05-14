import { UserService } from './../../models/services/users/users.service';
// relocation-progress.component.ts
import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseService } from '../../models/services/base/base-service.service';
import { environment } from '../../../enviroments/environment';
const endpoint = `${environment.baseUrlSpring}systems`;

export interface RelocationLog {
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

@Component({
  selector: 'app-relocation-progress',
  imports: [CommonModule],
  templateUrl: './relocation-progress.component.html'
})
export class RelocationProgressComponent implements OnInit, OnDestroy, AfterViewChecked {

  @Input() origin: string = 'Madrid';
  @Input() destination: string = 'Barcelona';
  @Input() totalDistance: number = 620; // km
  @Input() durationSeconds: number = 30; // segundos totales del viaje
  @Input() speed: number = 15; // km/h (velocidad media de bicicleta)
  @Input() autoStart: boolean = true;
  @Input() systemId: number = 1; // ID del sistema a actualizar
  @Input() currentPA: number = 8; // PA actual del sistema

  @Output() onComplete = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();
  @Output() onClose = new EventEmitter<void>();
  @Output() destino = new EventEmitter<string>();

  @ViewChild('logContainer') private logContainer!: ElementRef;

  // Estados
  isProcessing: boolean = false;
  isCompleted: boolean = false;
  isCancelled: boolean = false;
  isUpdating: boolean = false;

  // Progreso
  animatedPercentage: number = 0;
  distanceCovered: number = 0;
  remainingSeconds: number = 0;

  // Tiempo real
  currentTimestamp: string = '';

  // Logs (se mantiene pero solo para funcionalidad interna)
  logs: RelocationLog[] = [];

  character:any;
  vehicleActive:any;
  private progressInterval: any = null;
  private timeInterval: any = null;
  private startTime: number = 0;
  private elapsedSeconds: number = 0;

  constructor(private baseService: BaseService, private userService: UserService) {}

  ngOnInit(): void {
    this.character = this.userService.user?.persons;
    this.vehicleActive = this.character?.inventory?.find((item: any) => {
    return item.product?.category === 'TRANSPORTE' &&
           item.equipped === true;
  });
    if (this.autoStart) {
      this.startRelocation();
      this.destino.emit(this.destination);
    }

    // Iniciar actualización del timestamp en tiempo real
    this.startTimeUpdates();
  }

  ngOnDestroy(): void {
    this.stopProgress();
    this.stopTimeUpdates();
  }
  getVechicleActive(){
    return this.vehicleActive?.product?.name;
  }
  ngAfterViewChecked(): void {
    this.scrollLogToBottom();
  }

  startTimeUpdates(): void {
    this.updateTimestamp(); // Actualizar inmediatamente
    this.timeInterval = setInterval(() => {
      this.updateTimestamp();
    }, 1000);
  }

  stopTimeUpdates(): void {
    if (this.timeInterval) {
      clearInterval(this.timeInterval);
      this.timeInterval = null;
    }
  }

  updateTimestamp(): void {
    const now = new Date();
    this.currentTimestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
  }

  startRelocation(): void {
    this.resetState();
    this.isProcessing = true;
    this.isCompleted = false;
    this.isCancelled = false;
    this.animatedPercentage = 0;
    this.distanceCovered = 0;
    this.remainingSeconds = this.durationSeconds;
    this.elapsedSeconds = 0;
    this.startTime = Date.now();

    // No agregamos logs automáticos
    this.startProgress();
  }

  private startProgress(): void {
    this.stopProgress();

    this.progressInterval = setInterval(() => {
      if (!this.isProcessing) return;

      this.elapsedSeconds = (Date.now() - this.startTime) / 1000;
      let newProgress = (this.elapsedSeconds / this.durationSeconds) * 100;

      if (newProgress >= 100) {
        newProgress = 100;
        this.completeRelocation();
      }

      this.animatedPercentage = newProgress;
      this.distanceCovered = (newProgress / 100) * this.totalDistance;
      this.remainingSeconds = Math.max(0, Math.ceil(this.durationSeconds - this.elapsedSeconds));

    }, 100);
  }

  private completeRelocation(): void {
    this.stopProgress();
    this.isProcessing = false;
    this.isCompleted = true;
    this.animatedPercentage = 100;
    this.distanceCovered = this.totalDistance;
    this.remainingSeconds = 0;

    // No agregamos logs de éxito, solo actualizamos backend
    this.updateSystemOrigin();
    this.onComplete.emit();
  }

  private updateSystemOrigin(): void {
    if (this.isUpdating) return;

    this.isUpdating = true;

    // Calcular PA consumido (menor para bicicleta)
    let paConsumed = Math.max(1, Math.ceil(this.durationSeconds / 15));
    let newPA = Math.max(0, this.currentPA - paConsumed);

    const actualityAt = new Date();
    const url = `${endpoint}/${this.systemId}/1/${this.origin}`;
    const payload = {
      systemId: this.systemId,
      newOrigin: this.destination,
      paConsumed: paConsumed,
      actualityAt: actualityAt.toISOString()
    };

    this.baseService.putItem(url, payload).subscribe({
      next: (response: any) => {
        // Éxito silencioso - sin logs
        this.isUpdating = false;
      },
      error: (error: any) => {
        console.error('Error al actualizar sistema:', error);
        this.isUpdating = false;
      }
    });
  }

  cancelRelocation(): void {
    if (this.isProcessing) {
      this.stopProgress();
      this.isProcessing = false;
      this.isCancelled = true;
      this.onCancel.emit();
    }
  }

  private getCurrentLocation(): string {
    const progress = this.animatedPercentage / 100;
    return `un punto intermedio entre ${this.origin} y ${this.destination}`;
  }

  private stopProgress(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  private resetState(): void {
    this.stopProgress();
    this.logs = [];
    this.isProcessing = false;
    this.isCompleted = false;
    this.isCancelled = false;
    this.isUpdating = false;
    this.animatedPercentage = 0;
    this.distanceCovered = 0;
    this.elapsedSeconds = 0;
  }

  private addLog(type: 'info' | 'success' | 'warning' | 'error', message: string): void {
    // Método mantenido pero no se usa para no mostrar logs
    // Se conserva por si se necesita en el futuro
    const now = new Date();
    const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

    this.logs.push({
      timestamp,
      type,
      message
    });
  }

  private scrollLogToBottom(): void {
    if (this.logContainer) {
      this.logContainer.nativeElement.scrollTop = this.logContainer.nativeElement.scrollHeight;
    }
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }
    return `${secs}s`;
  }

  getLocationColor(): string {
    return 'linear-gradient(135deg, #4caf50 0%, #2196f3 100%)';
  }

  getRelocationStatusText(): string {
    if (this.isCompleted) return `Viaje completado con éxito ( ${this.getVechicleActive() || 'caminando'} )`;
    if (this.isCancelled) return 'Viaje cancelado';
    if (this.isProcessing) return `Desplazándote ( ${this.getVechicleActive() || 'caminando'} )`;
    return `Preparando viaje en bicicleta de ${this.origin} a ${this.destination}`;
  }

  getLogIcon(type: string): string {
    switch (type) {
      case 'success': return 'check_circle';
      case 'warning': return 'warning';
      case 'error': return 'error';
      default: return 'pedal_bike';
    }
  }

  getLogIconColor(type: string): string {
    switch (type) {
      case 'success': return '#4caf50';
      case 'warning': return '#ff9800';
      case 'error': return '#f44336';
      default: return '#4caf50';
    }
  }
}

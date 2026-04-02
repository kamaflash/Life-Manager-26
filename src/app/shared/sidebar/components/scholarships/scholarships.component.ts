import { BaseService } from './../../../../models/services/base/base-service.service';
import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Scholarship } from '../../../../core/interfaces'; // Interfaz original (puede que no tenga todos los campos)
import { ScholarshipsService } from '../../../../models/services/scholarships.service';
import { environment } from '../../../../../enviroments/environment';
import { UserService } from '../../../../models/services/users/users.service';

const endpoint = environment.baseUrlSpring + 'scholarships';

// Interfaz para los datos que vienen del backend (ajústala según tu modelo real)
interface RawScholarship {
  id: number;
  title: string;
  description: string;
  amount: number;
  country: string;
  active: boolean;
  minXpRequired: number;
  startDate: string;  // formato ISO
  endDate: string;    // formato ISO
  // Puede que haya más campos como requirements, frequency, etc.
}

// Interfaz extendida que usa el template
interface DisplayScholarship extends RawScholarship {
  name: string;                // mapeo de title
  deadline: Date;              // mapeo de endDate como Date
  requirements: string[];      // requisitos (vacío si no vienen)
  frequency: string | null;    // frecuencia (null si no viene)
  eligibility: 'ELIGIBLE' | 'NOT_ELIGIBLE' | 'ALREADY_APPLIED';
  // También incluimos startDate, endDate, minXpRequired, country para usarlos en el template
}

@Component({
  selector: 'app-scholarships',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './scholarships.component.html',
  styleUrls: ['./scholarships.component.scss']
})
export class ScholarshipsComponent implements OnInit {
  @Input() characterId!: number;
  @Input() characterXp: number = 0; // Experiencia del personaje (debes pasarla desde el padre)
character: any; // Aquí puedes definir el tipo real de tu personaje si lo tienes
  scholarships: DisplayScholarship[] = [];
  loading = true;
  expandedIndex: number | null = null;

  notificationMessage: string | null = null;
  notificationType: 'success' | 'error' = 'success';
  private notificationTimeout: any;

  constructor(
    private scholarshipsService: ScholarshipsService,
    private baseService: BaseService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadScholarships();
    this.userService.userChange.subscribe((user:any) => {
      if (user) {
        this.character = user;
      } else {
        this.character = null;
      }
    });
  }
  loadScholarships(): void {
    this.loading = true;
    this.baseService.getItems(endpoint).subscribe({
      next: (data:any) => {
        this.scholarships = data;
        this.loading = false;
      },
      error: (err:any) => {
        console.error('Error al cargar becas', err);
        this.loading = false;
      }
    });
  }

  toggleExpand(index: number): void {
    this.expandedIndex = this.expandedIndex === index ? null : index;
  }

  applyForScholarship(scholarship: DisplayScholarship, event: MouseEvent): void {
    event.stopPropagation();
    if (scholarship.eligibility !== 'ELIGIBLE') return;

    this.scholarshipsService.applyForScholarship(scholarship.id, this.characterId).subscribe({
      next: (response: any) => {
        this.showNotification('Solicitud enviada con éxito', 'success');
        const index = this.scholarships.findIndex(s => s.id === scholarship.id);
        if (index !== -1) {
          this.scholarships[index].eligibility = 'ALREADY_APPLIED';
        }
      },
      error: (err: any) => {
        this.showNotification('Error al enviar la solicitud', 'error');
      }
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(amount);
  }

  private showNotification(message: string, type: 'success' | 'error'): void {
    this.notificationMessage = message;
    this.notificationType = type;
    if (this.notificationTimeout) clearTimeout(this.notificationTimeout);
    this.notificationTimeout = setTimeout(() => {
      this.notificationMessage = null;
    }, 3000);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../../enviroments/environment';
import { Scholarship } from '../../core/interfaces';

@Injectable({
  providedIn: 'root'
})
export class ScholarshipsService {
  private apiUrl = environment.baseUrlSpring + 'scholarships';

  // Datos de ejemplo para simulación (cuando no hay backend)
  private mockScholarships: Scholarship[] = [
    {
      id: 1,
      name: 'Beca de Excelencia Académica',
      description: 'Para estudiantes con alto rendimiento académico.',
      amount: 3000,
      frequency: 'YEARLY',
      requirements: ['Promedio mínimo 8.5', 'Matrícula vigente', 'Carta de motivación'],
      deadline: '2026-05-30T23:59:59',
      image: 'assets/images/scholarship-excellence.jpg'
    },
    {
      id: 2,
      name: 'Beca de Investigación',
      description: 'Apoyo a proyectos de investigación en ciencia y tecnología.',
      amount: 5000,
      frequency: 'ONE_TIME',
      requirements: ['Propuesta de investigación', 'Carta de recomendación', 'Currículum'],
      deadline: '2026-06-15T23:59:59'
    },
    {
      id: 3,
      name: 'Ayuda para Material Didáctico',
      description: 'Subsidio para compra de libros y materiales.',
      amount: 500,
      frequency: 'MONTHLY',
      requirements: ['Ser estudiante de bajos recursos', 'Matrícula vigente'],
      deadline: '2026-07-01T23:59:59'
    }
  ];

  constructor(private http: HttpClient) {}

  // Obtener becas disponibles para un personaje (con estado de elegibilidad)
  getScholarshipsForCharacter(characterId: number): Observable<Scholarship[]> {
    // En un caso real, harías una petición al backend incluyendo el characterId
    // return this.http.get<Scholarship[]>(`${this.apiUrl}?characterId=${characterId}`);

    // Simulación: devolvemos las becas mock y calculamos elegibilidad
    const scholarships = this.mockScholarships.map(sch => ({
      ...sch,
      eligibility: this.calculateEligibility(sch, characterId)
    }));
    return of(scholarships);
  }

  // Solicitar una beca
  applyForScholarship(scholarshipId: number, characterId: number): Observable<any> {
    // return this.http.post(`${this.apiUrl}/apply`, { scholarshipId, characterId });
    console.log(`Solicitando beca ${scholarshipId} para personaje ${characterId}`);
    return of({ success: true, message: 'Solicitud enviada correctamente' });
  }

  // Método privado para simular cálculo de elegibilidad
  private calculateEligibility(scholarship: Scholarship, characterId: number): Scholarship['eligibility'] {
    // Lógica de ejemplo: aleatoria (en un caso real consultarías datos del personaje)
    const rand = Math.random();
    if (rand < 0.3) return 'ELIGIBLE';
    if (rand < 0.6) return 'NOT_ELIGIBLE';
    return 'ALREADY_APPLIED';
  }
}

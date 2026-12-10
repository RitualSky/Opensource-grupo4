import { fakeAsync, tick } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  it('explains incompatible specialties in user language', () => {
    const service = new NotificationService();
    service.showError('Especialidad incompatible: el curso requiere Gestión y el docente tiene Programación');

    expect(service.current()?.message).toContain('el curso requiere Gestión');
    expect(service.current()?.message).toContain('Cambia el curso o el docente');
  });

  it('explains how to recover from a backend connection failure', () => {
    const service = new NotificationService();
    service.showError('Failed to fetch');

    expect(service.current()?.message).toContain('Verifica que el backend esté iniciado');
  });

  it('explains common business-rule and server errors', () => {
    const service = new NotificationService();
    const cases = [
      ['Error interno del servidor', 'Ocurrió un error inesperado'],
      ['Cruce horario con otra clase', 'Elige un horario disponible'],
      ['Horario fuera de disponibilidad', 'no tiene disponibilidad'],
      ['Tiempo de traslado insuficiente', 'al menos 60 minutos'],
      ['Se excede el máximo de 10 horas semanales', 'supera el máximo de horas semanales']
    ];

    for (const [error, expected] of cases) {
      service.showError(error);
      expect(service.current()?.message).toContain(expected);
    }

    service.dismiss();
  });

  it('automatically dismisses a notification after six seconds', fakeAsync(() => {
    const service = new NotificationService();
    service.showError('Error de prueba');

    tick(5999);
    expect(service.current()).not.toBeNull();
    tick(1);
    expect(service.current()).toBeNull();
  }));
});

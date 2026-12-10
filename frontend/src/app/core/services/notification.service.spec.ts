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

  it('automatically dismisses a notification after six seconds', fakeAsync(() => {
    const service = new NotificationService();
    service.showError('Error de prueba');

    tick(5999);
    expect(service.current()).not.toBeNull();
    tick(1);
    expect(service.current()).toBeNull();
  }));

  it('explains each recognized server failure and preserves unknown messages', () => {
    const service = new NotificationService();
    const messages = [
      ['Error interno del servidor (HTTP 500).', 'Ocurrió un error inesperado'],
      ['Cruce horario detectado', 'ya tiene otra clase'],
      ['Fuera de disponibilidad', 'no tiene disponibilidad'],
      ['Tiempo de traslado insuficiente', '60 minutos'],
      ['Se excede el máximo de 20 horas semanales', 'supera el máximo'],
      ['El servicio respondió con error', 'El servicio respondió con error']
    ];

    for (const [source, expected] of messages) {
      service.showError(source);
      expect(service.current()?.message).toContain(expected);
    }

    service.showError('No se pudo conectar con el API');
    expect(service.current()?.message).toContain('Verifica que el backend');
  });

  it('clears and replaces active notification timers', fakeAsync(() => {
    const service = new NotificationService();
    service.showSuccess('Primera');
    service.dismiss();
    expect(service.current()).toBeNull();

    service.showSuccess('Segunda');
    tick(3000);
    service.showError('Tercera');
    tick(3000);
    expect(service.current()?.message).toBe('Tercera');
    service.dismiss();
    tick(3000);
    expect(service.current()).toBeNull();

    service.showError('Última');
    tick(6000);
    expect(service.current()).toBeNull();
  }));
});

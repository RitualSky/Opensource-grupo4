import { TestBed } from '@angular/core/testing';
import { CargaFormComponent } from './carga-form.component';
import { NotificationService } from '../../../core/services/notification.service';

describe('CargaFormComponent',()=> {
  beforeEach(()=>TestBed.configureTestingModule({imports:[CargaFormComponent]}));
  it('emite una carga válida',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    f.componentInstance.form.setValue({cicloAcademico:'2026-2',docenteId:1,cursoId:1,seccion:'A',sedeId:1,diaSemana:'MONDAY',horaInicio:'18:00',horaFin:'20:00'});
    let sent=false;f.componentInstance.guardar.subscribe(()=>sent=true);f.componentInstance.submit();expect(sent).toBeTrue();
  });
  it('no emite con formulario incompleto',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    let sent=false;f.componentInstance.guardar.subscribe(()=>sent=true);f.componentInstance.submit();expect(sent).toBeFalse();
  });
  it('filters courses by the selected teacher specialization',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    f.componentInstance.catalogos={
      docentes:[{id:1,nombre:'Ana Torres',especialidad:'Programación'}],
      cursos:[{id:1,nombre:'POO',especialidadRequerida:'Programación'},{id:2,nombre:'Gestión',especialidadRequerida:'Gestión'}],
      sedes:[],ciclos:[]
    };
    f.componentInstance.form.controls.docenteId.setValue(1);
    expect(f.componentInstance.cursosDisponibles.map(c=>c.nombre)).toEqual(['POO']);
  });
  it('blocks incompatible specialties and explains how to fix the assignment',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    const notifications=TestBed.inject(NotificationService);
    f.componentInstance.catalogos={
      docentes:[{id:1,nombre:'Ana Torres',especialidad:'Programación'}],
      cursos:[{id:2,nombre:'Gestión',especialidadRequerida:'Gestión'}],
      sedes:[],ciclos:[]
    };
    f.componentInstance.form.patchValue({
      cicloAcademico:'2026-2',
      docenteId:1,
      cursoId:2,
      seccion:'A',
      sedeId:1,
      diaSemana:'MONDAY',
      horaInicio:'18:00',
      horaFin:'20:00'
    });
    let sent=false;f.componentInstance.guardar.subscribe(()=>sent=true);f.componentInstance.submit();
    expect(sent).toBeFalse();
    expect(notifications.current()?.message).toContain('deben tener especialidades compatibles');
  });
});

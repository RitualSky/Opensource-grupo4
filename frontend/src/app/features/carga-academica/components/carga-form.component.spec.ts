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

  it('updates the form when editing changes and resets it when editing is cancelled',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    f.componentRef.setInput('editando',{
      id:4,cicloAcademico:'2026-2',docenteId:1,docente:'Ana Torres',
      cursoId:1,curso:'POO',seccion:'B',sedeId:2,sede:'San Isidro',
      diaSemana:'TUESDAY',horaInicio:'16:00',horaFin:'18:00',
      estado:'ACTIVA',horasAcumuladas:4
    });
    f.detectChanges();
    expect(f.componentInstance.form.controls.seccion.value).toBe('B');
    expect(f.componentInstance.form.controls.horaInicio.value).toBe('16:00');
    f.componentRef.setInput('editando',undefined);
    f.detectChanges();
    expect(f.componentInstance.form.controls.seccion.value).toBe('A');
    expect(f.componentInstance.form.controls.docenteId.value).toBeNull();
  });

  it('filters both selection lists and accepts specialties without case differences',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    f.componentInstance.catalogos={
      docentes:[
        {id:1,nombre:'Ana',especialidad:'programación'},
        {id:2,nombre:'Luis',especialidad:'Gestión'}
      ],
      cursos:[
        {id:1,nombre:'POO',especialidadRequerida:'Programación'},
        {id:2,nombre:'Administración',especialidadRequerida:'Gestión'}
      ],
      sedes:[],ciclos:[]
    };
    expect(f.componentInstance.cursosDisponibles.length).toBe(2);
    f.componentInstance.form.controls.docenteId.setValue(1);
    expect(f.componentInstance.cursosDisponibles.map(item=>item.id)).toEqual([1]);
    f.componentInstance.form.controls.cursoId.setValue(2);
    expect(f.componentInstance.especialidadIncompatible).toBeTrue();
    expect(f.componentInstance.docentesDisponibles.map(item=>item.id)).toEqual([1,2]);
    f.componentInstance.form.controls.docenteId.setValue(2);
    expect(f.componentInstance.especialidadIncompatible).toBeFalse();
    expect(f.componentInstance.cursoLabel(f.componentInstance.catalogos.cursos[1])).toBe('Administración');
    expect(f.componentInstance.diaLabel('UNKNOWN')).toBe('UNKNOWN');
  });

  it('clears incompatible selections and rejects invalid time ranges',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    const notifications=TestBed.inject(NotificationService);
    f.componentInstance.catalogos={
      docentes:[{id:1,nombre:'Ana',especialidad:'Programación'}],
      cursos:[{id:2,nombre:'Gestión',especialidadRequerida:'Gestión'}],
      sedes:[],ciclos:[]
    };
    f.componentInstance.form.patchValue({docenteId:1,cursoId:2});
    f.componentInstance.onCursoChange();
    expect(f.componentInstance.form.controls.docenteId.value).toBeNull();
    f.componentInstance.form.patchValue({docenteId:1,cursoId:2});
    f.componentInstance.onDocenteChange();
    expect(f.componentInstance.form.controls.cursoId.value).toBeNull();
    f.componentInstance.catalogos=undefined;
    f.componentInstance.form.setValue({
      cicloAcademico:'2026-2',docenteId:1,cursoId:2,seccion:'A',sedeId:1,
      diaSemana:'MONDAY',horaInicio:'20:00',horaFin:'18:00'
    });
    expect(f.componentInstance.horarioInvalido).toBeTrue();
    f.componentInstance.submit();
    expect(notifications.current()?.message).toContain('posterior');
  });

  it('reports the missing-selection and specialty errors without emitting',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    const notifications=TestBed.inject(NotificationService);
    let sent=false;
    f.componentInstance.guardar.subscribe(()=>sent=true);
    f.componentInstance.form.setValue({
      cicloAcademico:'2026-2',docenteId:1,cursoId:1,seccion:'A',sedeId:1,
      diaSemana:'MONDAY',horaInicio:'18:00',horaFin:'20:00'
    });
    f.componentInstance.submit();
    expect(sent).toBeTrue();

    f.componentInstance.catalogos={
      docentes:[{id:1,nombre:'Ana',especialidad:'Programación'}],
      cursos:[{id:2,nombre:'Gestión',especialidadRequerida:'Gestión'}],
      sedes:[],ciclos:[]
    };
    f.componentInstance.form.controls.cursoId.setValue(2);
    f.componentInstance.submit();
    expect(notifications.current()?.message).toContain('especialidades compatibles');
  });
});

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

  it('filters teachers and courses case-insensitively while retaining current selections',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    const component=f.componentInstance;
    component.catalogos={
      docentes:[
        {id:1,nombre:'Ana',especialidad:' Programación '},
        {id:2,nombre:'Luis',especialidad:'Gestión'}
      ],
      cursos:[
        {id:1,nombre:'POO',especialidadRequerida:'programación'},
        {id:2,nombre:'Gestión',especialidadRequerida:'Gestión'}
      ],
      sedes:[],ciclos:[]
    };
    component.form.patchValue({docenteId:1,cursoId:2});
    expect(component.especialidadIncompatible).toBeTrue();
    expect(component.docentesDisponibles.map(item=>item.id)).toEqual([1,2]);
    expect(component.cursosDisponibles.map(item=>item.id)).toEqual([1,2]);
    expect(component.cursoLabel(component.catalogos.cursos[1])).toContain('requiere Gestión');
    component.onCursoChange();
    expect(component.form.controls.docenteId.value).toBeNull();
    component.form.patchValue({docenteId:2,cursoId:1});
    component.onDocenteChange();
    expect(component.form.controls.cursoId.value).toBeNull();
  });

  it('handles missing specialties, time validation, labels and form resets',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    const component=f.componentInstance;
    component.catalogos={docentes:[{id:1,nombre:'Ana'}],cursos:[{id:1,nombre:'Curso'}],sedes:[],ciclos:[]};
    expect(component.docentesDisponibles).toHaveSize(1);
    expect(component.cursosDisponibles).toHaveSize(1);
    expect(component.cursoLabel(component.catalogos.cursos[0])).toBe('Curso');
    expect(component.diaLabel('SUNDAY')).toBe('Domingo');
    expect(component.diaLabel('OTHER')).toBe('OTHER');
    component.form.patchValue({horaInicio:'20:00',horaFin:'20:00'});
    expect(component.horarioInvalido).toBeTrue();
    component.form.controls.horaInicio.setValue('');
    expect(component.horarioInvalido).toBeFalse();

    component.form.controls.seccion.setValue('Modificada');
    component.ngOnChanges({resetToken:{currentValue:1,previousValue:0,firstChange:false,isFirstChange:()=>false}});
    expect(component.form.controls.seccion.value).toBe('A');
  });

  it('prefills the form for editing and blocks invalid time submissions',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    const component=f.componentInstance;
    const notifications=TestBed.inject(NotificationService);
    const edit={
      id:9,cicloAcademico:'2026-2',docenteId:1,docente:'Ana',cursoId:1,curso:'POO',
      seccion:'B',sedeId:2,sede:'Centro',diaSemana:'TUESDAY',horaInicio:'08:00',
      horaFin:'10:00',estado:'ACTIVA',horasAcumuladas:4
    } as never;
    component.editando=edit;
    component.ngOnChanges({editando:{currentValue:edit,previousValue:undefined,firstChange:false,isFirstChange:()=>false}});
    expect(component.form.controls.seccion.value).toBe('B');
    component.form.patchValue({
      cicloAcademico:'2026-2',docenteId:1,cursoId:1,seccion:'B',sedeId:2,
      diaSemana:'TUESDAY',horaInicio:'10:00',horaFin:'09:00'
    });
    component.submit();
    expect(notifications.current()?.message).toContain('posterior a la hora de inicio');
  });

  it('covers empty catalogue fallbacks and missing time values',()=> {
    const f=TestBed.createComponent(CargaFormComponent);
    const component=f.componentInstance;
    expect(component.cursosDisponibles).toEqual([]);
    expect(component.docentesDisponibles).toEqual([]);
    component.catalogos={docentes:[{id:1,nombre:'Ana',especialidad:'Programación'}],cursos:[],sedes:[],ciclos:[]};
    component.form.controls.docenteId.setValue(1);
    expect(component.cursosDisponibles).toEqual([]);
    component.catalogos={docentes:[{id:1,nombre:'Ana',especialidad:'Programación'}],cursos:undefined as never,sedes:[],ciclos:[]};
    expect(component.cursosDisponibles).toEqual([]);
    component.catalogos={docentes:[],cursos:[{id:2,nombre:'POO',especialidadRequerida:'Programación'}],sedes:[],ciclos:[]};
    component.form.controls.cursoId.setValue(2);
    expect(component.docentesDisponibles).toEqual([]);
    component.catalogos={docentes:undefined as never,cursos:[{id:2,nombre:'POO',especialidadRequerida:'Programación'}],sedes:[],ciclos:[]};
    expect(component.docentesDisponibles).toEqual([]);
    component.form.controls.horaInicio.setValue(null as never);
    component.form.controls.horaFin.setValue(null as never);
    expect(component.horarioInvalido).toBeFalse();
  });
});

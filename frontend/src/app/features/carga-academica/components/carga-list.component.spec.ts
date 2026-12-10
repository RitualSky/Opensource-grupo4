import { TestBed } from '@angular/core/testing'; import { CargaListComponent } from './carga-list.component';
describe('CargaListComponent',()=>{beforeEach(()=>TestBed.configureTestingModule({imports:[CargaListComponent]}));it('calcula las horas del docente seleccionado sin sumas repetidas',()=>{const f=TestBed.createComponent(CargaListComponent);f.componentInstance.filtros={docenteId:1};f.componentInstance.cargas=[{id:1,cicloAcademico:'2026-2',docenteId:1,docente:'Ana',cursoId:1,curso:'POO',seccion:'A',sedeId:1,sede:'Miraflores',diaSemana:'MONDAY',horaInicio:'18:00',horaFin:'20:00',estado:'ACTIVA',horasAcumuladas:8},{id:2,cicloAcademico:'2026-2',docenteId:1,docente:'Ana',cursoId:2,curso:'DB',seccion:'B',sedeId:1,sede:'M',diaSemana:'TUESDAY',horaInicio:'18:00',horaFin:'20:00',estado:'ACTIVA',horasAcumuladas:8}];expect(f.componentInstance.horasDocente).toBe(8)});it('emite filtro de sede',()=>{const f=TestBed.createComponent(CargaListComponent);let id=0;f.componentInstance.filtrar.subscribe(x=>id=x.sedeId??0);f.componentInstance.filter('sedeId',{target:{value:'3'}} as unknown as Event);expect(id).toBe(3)})});

it('formats schedule labels and emits cycle and cleared-filter changes',()=> {
  const f=TestBed.createComponent(CargaListComponent);
  const component=f.componentInstance;
  expect(component.horasDocente).toBe('—');
  expect(component.diaLabel('MONDAY')).toBe('Lunes');
  expect(component.diaLabel('UNKNOWN')).toBe('UNKNOWN');
  expect(component.hora('18:30:00')).toBe('18:30');
  let emitted:{ciclo?:string;docenteId?:number}|undefined;
  component.filtrar.subscribe(value=>emitted=value);
  component.filter('ciclo',{target:{value:'2026-2'}} as unknown as Event);
  expect(emitted?.ciclo).toBe('2026-2');
  component.filter('ciclo',{target:{value:''}} as unknown as Event);
  expect(emitted?.ciclo).toBeUndefined();
  component.filter('docenteId',{target:{value:''}} as unknown as Event);
  expect(emitted?.docenteId).toBeUndefined();
});

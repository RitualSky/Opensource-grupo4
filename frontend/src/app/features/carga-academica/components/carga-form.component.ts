import { Component,Input,Output,EventEmitter,OnChanges,SimpleChanges,inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { Catalogos,CargaAcademica,CargaAcademicaRequest,CatalogOption } from '../../../core/models/carga-academica.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector:'app-carga-form',
  standalone:true,
  imports:[CommonModule,ReactiveFormsModule],
  templateUrl:'./carga-form.component.html'
})
export class CargaFormComponent implements OnChanges {
  private fb=inject(FormBuilder);
  private notifications=inject(NotificationService);
  @Input() catalogos?:Catalogos;
  @Input() editando?:CargaAcademica;
  @Input() resetToken = 0;
  @Input() mostrarCancelar = false;
  @Output() guardar=new EventEmitter<CargaAcademicaRequest>();
  @Output() cancelar=new EventEmitter<void>();
  dias=['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
  form=this.fb.group({cicloAcademico:['2026-2',Validators.required],docenteId:[null as number|null,Validators.required],cursoId:[null as number|null,Validators.required],seccion:['A',Validators.required],sedeId:[null as number|null,Validators.required],diaSemana:['MONDAY',Validators.required],horaInicio:['18:00',Validators.required],horaFin:['20:00',Validators.required]});

  ngOnChanges(changes:SimpleChanges):void {
    if(changes['editando'] || changes['resetToken']){
      if(this.editando)this.form.patchValue(this.editando);
      else this.form.reset({cicloAcademico:'2026-2',docenteId:null,cursoId:null,seccion:'A',sedeId:null,diaSemana:'MONDAY',horaInicio:'18:00',horaFin:'20:00'});
    }
  }

  get docenteSeleccionado():CatalogOption|undefined {
    const id=this.form.controls.docenteId.value;
    return this.catalogos?.docentes.find(x=>String(x.id)===String(id));
  }

  get cursoSeleccionado():CatalogOption|undefined {
    const id=this.form.controls.cursoId.value;
    return this.catalogos?.cursos.find(x=>String(x.id)===String(id));
  }

  get cursosDisponibles():CatalogOption[] {
    const docente=this.docenteSeleccionado;
    if(!docente?.especialidad)return this.catalogos?.cursos??[];
    return (this.catalogos?.cursos??[]).filter(c=>this.especialidadesIguales(c.especialidadRequerida,docente.especialidad)||String(c.id)===String(this.form.controls.cursoId.value));
  }

  get docentesDisponibles():CatalogOption[] {
    const curso=this.cursoSeleccionado;
    if(!curso?.especialidadRequerida)return this.catalogos?.docentes??[];
    return (this.catalogos?.docentes??[]).filter(d=>this.especialidadesIguales(d.especialidad,curso.especialidadRequerida)||String(d.id)===String(this.form.controls.docenteId.value));
  }

  get especialidadIncompatible():boolean {
    return !!this.docenteSeleccionado?.especialidad&&!!this.cursoSeleccionado?.especialidadRequerida&&!this.especialidadesIguales(this.docenteSeleccionado.especialidad,this.cursoSeleccionado.especialidadRequerida);
  }

  get horarioInvalido():boolean {
    const inicio=this.form.controls.horaInicio.value??'';
    const fin=this.form.controls.horaFin.value??'';
    return !!inicio&&!!fin&&fin<=inicio;
  }

  onCursoChange():void {
    if(this.especialidadIncompatible)this.form.controls.docenteId.setValue(null);
  }

  onDocenteChange():void {
    if(this.especialidadIncompatible)this.form.controls.cursoId.setValue(null);
  }

  cursoLabel(curso:CatalogOption):string {
    const incompatibilidad=String(curso.id)===String(this.form.controls.cursoId.value)&&this.especialidadIncompatible;
    return `${curso.nombre}${incompatibilidad?` — requiere ${curso.especialidadRequerida}`:''}`;
  }

  diaLabel(dia:string):string {
    const labels:Record<string,string>={MONDAY:'Lunes',TUESDAY:'Martes',WEDNESDAY:'Miércoles',THURSDAY:'Jueves',FRIDAY:'Viernes',SATURDAY:'Sábado',SUNDAY:'Domingo'};
    return labels[dia]??dia;
  }

  submit():void {
    this.form.markAllAsTouched();
    if(this.form.invalid){this.notifications.showError('Completa todos los campos obligatorios antes de registrar la asignación.');return;}
    if(this.especialidadIncompatible){this.notifications.showError('El docente y el curso deben tener especialidades compatibles.');return;}
    if(this.horarioInvalido){this.notifications.showError('La hora de término debe ser posterior a la hora de inicio.');return;}
    this.guardar.emit(this.form.getRawValue() as CargaAcademicaRequest);
  }

  private especialidadesIguales(a?:string,b?:string):boolean {
    return !!a&&!!b&&a.trim().toLocaleLowerCase()===b.trim().toLocaleLowerCase();
  }
}

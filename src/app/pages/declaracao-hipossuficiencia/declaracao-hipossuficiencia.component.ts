import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';

import { StorageService } from '../../services/storage.service';
import { DeclaracaoHipossuficiencia, ESTADOS_CIVIS, TEXTO_DECLARACAO, ESTADOS_BRASIL } from '../../models';

@Component({
  selector: 'app-declaracao-hipossuficiencia',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatSnackBarModule,
    MatTabsModule,
    DatePipe
  ],
  templateUrl: './declaracao-hipossuficiencia.component.html',
  styleUrl: './declaracao-hipossuficiencia.component.scss'
})
export class DeclaracaoHipossuficienciaComponent implements OnInit {
  private fb = inject(FormBuilder);
  private storageService = inject(StorageService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snackBar = inject(MatSnackBar);

  form!: FormGroup;
  estadosCivis = ESTADOS_CIVIS;
  estados = ESTADOS_BRASIL;
  textoDeclaracao = TEXTO_DECLARACAO;
  tabAtiva = 0;
  modoVisualizacao = false;
  editandoId: string | null = null;

  ngOnInit(): void {
    this.initForm();
    
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.carregarDeclaracao(id);
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      nome: ['', Validators.required],
      estadoCivil: ['', Validators.required],
      profissao: ['', Validators.required],
      rg: ['', Validators.required],
      cpf: ['', Validators.required],
      cep: ['', Validators.required],
      endereco: ['', Validators.required],
      complemento: [''],
      bairro: ['', Validators.required],
      cidade: ['', Validators.required],
      estado: ['', Validators.required],
      data: [new Date(), Validators.required]
    });
  }

  private carregarDeclaracao(id: string): void {
    const declaracao = this.storageService.buscarPorId(id) as DeclaracaoHipossuficiencia;
    if (declaracao && declaracao.tipo === 'declaracao-hipossuficiencia') {
      this.editandoId = id;
      this.form.patchValue({
        ...declaracao,
        data: new Date(declaracao.data)
      });
    }
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.value;
    const dadosDeclaracao = {
      tipo: 'declaracao-hipossuficiencia' as const,
      nome: formValue.nome,
      estadoCivil: formValue.estadoCivil,
      profissao: formValue.profissao,
      rg: formValue.rg,
      cpf: formValue.cpf,
      cep: formValue.cep,
      endereco: formValue.endereco,
      complemento: formValue.complemento || undefined,
      bairro: formValue.bairro,
      cidade: formValue.cidade,
      estado: formValue.estado,
      data: formValue.data.toISOString()
    };

    if (this.editandoId) {
      this.storageService.atualizarDeclaracaoHipossuficiencia(this.editandoId, dadosDeclaracao);
      this.snackBar.open('Declaração atualizada com sucesso!', 'Fechar', { duration: 3000 });
    } else {
      this.storageService.salvarDeclaracaoHipossuficiencia(dadosDeclaracao);
      this.snackBar.open('Declaração salva com sucesso!', 'Fechar', { duration: 3000 });
    }

    this.router.navigate(['/']);
  }

  imprimir(): void {
    window.print();
  }

  visualizar(): void {
    this.modoVisualizacao = true;
  }

  voltarEdicao(): void {
    this.modoVisualizacao = false;
  }

  voltar(): void {
    this.router.navigate(['/']);
  }
}

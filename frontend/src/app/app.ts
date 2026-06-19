import { Component, ViewChild, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from './components/sidebar/sidebar';
import { CarListComponent } from './components/car-list/car-list';
import { CarModalComponent } from './components/car-modal/car-modal';
import { Car } from './models/car.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, SidebarComponent, CarListComponent, CarModalComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.scss'],
})
export class AppComponent {
  title = 'parvi-frontend';

  @ViewChild('carModal') carModal!: CarModalComponent;
  @ViewChild('carList') carList!: CarListComponent;

  constructor(private cdr: ChangeDetectorRef) {}

  /**
   * Abre o modal em modo de Cadastro (Vazio)
   */
  onOpenAddModal() {
    this.carModal.open();
    this.cdr.detectChanges(); // Força a atualização da árvore para exibir o modal em modo Zoneless
  }

  /**
   * Abre o modal em modo de Edição carregando os dados do carro selecionado
   */
  onOpenEditModal(car: Car) {
    this.carModal.open(car);
    this.cdr.detectChanges(); // Sincroniza a passagem de dados para o formulário imediatamente
  }

  /**
   * Callback executado quando as alterações do veículo são persistidas com sucesso.
   * Dispara o recarregamento automático da listagem e gerencia o fechamento da janela.
   */
  onCarSaved() {
    Swal.fire({
      title: 'Sucesso!',
      text: 'Dados do veículo salvos com sucesso.',
      icon: 'success',
      confirmButtonColor: '#00664f',
      timer: 2500,
      showConfirmButton: false,
    });

    if (this.carList && typeof this.carList.loadCars === 'function') {
      this.carList.loadCars();
    }

    if (this.carModal) {
      this.carModal.close();
    }

    this.cdr.detectChanges(); // Força a desmontagem do modal e atualiza o estado visual da aplicação
  }
}

import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CarService } from '../../services/car';
import { Car } from '../../models/car.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-car-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './car-list.html',
  styleUrls: ['./car-list.scss'],
})
export class CarListComponent implements OnInit {
  @Output() addClick = new EventEmitter<void>();
  @Output() editClick = new EventEmitter<Car>();

  cars: Car[] = [];
  isLoading = true;
  activeIndices: { [key: number]: number } = {};

  // Estados de arrastar isolados por ID para evitar conflitos entre os cards
  private dragStates: { [key: number]: { isDown: boolean; startX: number; scrollLeft: number } } =
    {};

  constructor(
    private carService: CarService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): any {
    this.loadCars();
  }

  loadCars() {
    this.isLoading = true;
    this.cdr.detectChanges(); // Garante a renderização imediata do loading em modo Zoneless

    this.carService.findAll().subscribe({
      next: (data) => {
        this.cars = data;
        this.isLoading = false;

        // Inicializa o controle de imagem ativa e drag individual de cada veículo
        this.cars.forEach((car) => {
          if (car.id) {
            this.activeIndices[car.id] = 0;
            this.dragStates[car.id] = { isDown: false, startX: 0, scrollLeft: 0 };
          }
        });

        this.cdr.detectChanges(); // Notifica o Zoneless para atualizar a árvore de componentes
      },
      error: (err) => {
        console.error('Erro ao buscar carros:', err);
        this.isLoading = false;
        this.cdr.detectChanges();

        Swal.fire({
          title: 'Ops, algo deu errado!',
          text:
            err.error?.message ||
            'Não foi possível estabelecer conexão para carregar a vitrine de veículos.',
          icon: 'error',
          confirmButtonColor: '#00664f',
        });
      },
    });
  }

  onAddVehicle() {
    this.addClick.emit();
  }

  onEditVehicle(car: Car) {
    this.editClick.emit(car);
  }

  // Lógica de arrastar do mouse adaptada com suporte a múltiplos carrosséis independentes
  onMouseDown(e: MouseEvent, element: HTMLDivElement, carId: number | undefined) {
    if (!carId || !this.dragStates[carId]) return;

    this.dragStates[carId].isDown = true;
    element.style.scrollBehavior = 'auto'; // Remove animações para o slider acompanhar o cursor em tempo real
    element.classList.add('dragging');

    this.dragStates[carId].startX = e.pageX - element.offsetLeft;
    this.dragStates[carId].scrollLeft = element.scrollLeft;
  }

  onMouseLeave(element: HTMLDivElement, carId: number | undefined) {
    this.endDrag(element, carId);
  }

  onMouseUp(element: HTMLDivElement, carId: number | undefined) {
    this.endDrag(element, carId);
  }

  onMouseMove(e: MouseEvent, element: HTMLDivElement, carId: number | undefined) {
    if (!carId || !this.dragStates[carId] || !this.dragStates[carId].isDown) return;

    e.preventDefault(); // Evita o comportamento de drag nativo de imagens do HTML5
    const state = this.dragStates[carId];
    const x = e.pageX - element.offsetLeft;
    const walk = (x - state.startX) * 1.5; // Multiplicador de sensibilidade do movimento

    element.scrollLeft = state.scrollLeft - walk;
  }

  private endDrag(element: HTMLDivElement, carId: number | undefined) {
    if (!carId || !this.dragStates[carId] || !this.dragStates[carId].isDown) return;

    this.dragStates[carId].isDown = false;
    element.classList.remove('dragging');
    element.style.scrollBehavior = 'smooth';

    // Calcula e força o snap magnético para alinhar o slide na imagem mais próxima
    const scrollIndex = Math.round(element.scrollLeft / element.clientWidth);
    this.goToSlide(element, scrollIndex, carId);
  }

  // Normaliza o retorno de fotos do NestJS tratando arrays puros, strings separadas por vírgula ou JSON stringificado
  getImagesArray(imagesValue: any): string[] {
    if (!imagesValue) {
      return ['https://via.placeholder.com/400x250?text=Sem+Foto'];
    }

    if (Array.isArray(imagesValue)) {
      return imagesValue.length > 0
        ? imagesValue
        : ['https://via.placeholder.com/400x250?text=Sem+Foto'];
    }

    if (typeof imagesValue === 'string') {
      const trimmed = imagesValue.trim();

      if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) return parsed;
        } catch {}
      }

      if (trimmed.includes(',')) {
        return trimmed.split(',').map((url) => url.trim());
      }

      return [trimmed];
    }

    return ['https://via.placeholder.com/400x250?text=Sem+Foto'];
  }

  onScrollCarousel(event: Event, carId: number | undefined) {
    if (!carId) return;

    const element = event.target as HTMLElement;
    const scrollIndex = Math.round(element.scrollLeft / element.clientWidth);

    if (this.activeIndices[carId] !== scrollIndex) {
      this.activeIndices[carId] = scrollIndex;
      this.cdr.detectChanges(); // Sincroniza os dots de paginação de forma síncrona
    }
  }

  goToSlide(carouselTarget: any, index: number, carId: number | undefined) {
    if (!carId || carouselTarget === undefined || carouselTarget === null) return;

    this.activeIndices[carId] = index;
    this.cdr.detectChanges();

    let targetElement: HTMLElement | null = null;

    if (carouselTarget instanceof HTMLElement) {
      targetElement = carouselTarget;
    } else if (typeof carouselTarget === 'string') {
      targetElement = document.getElementById(carouselTarget);
    }

    if (!targetElement) {
      targetElement = document.getElementById(`carousel-${carId}`);
    }

    if (targetElement) {
      const rect = targetElement.getBoundingClientRect();
      const width = rect.width || targetElement.clientWidth || 280;
      const offsetLeft = width * index;

      targetElement.scrollTo({
        left: offsetLeft,
        behavior: 'smooth',
      });

      this.cdr.detectChanges();
    }
  }
}

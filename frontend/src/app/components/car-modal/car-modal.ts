import { Component, OnInit, Output, EventEmitter, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LookupService } from '../../services/lookup';
import { CarService } from '../../services/car';
import { Car, Brand, Store } from '../../models/car.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-car-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './car-modal.html',
  styleUrls: ['./car-modal.scss'],
})
export class CarModalComponent implements OnInit {
  @Output() saved = new EventEmitter<void>();

  isOpen = false;
  isEditMode = false;
  isDragging = false;

  brands: Brand[] = [];
  stores: Store[] = [];

  // Estado do formulário estendido para suportar previews locais em Base64
  carForm: Car & { localPreviews?: string[] } = this.getEmptyCar();

  constructor(
    private lookupService: LookupService,
    private carService: CarService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit() {
    this.loadBrands();
  }

  getEmptyCar(): Car & { localPreviews: string[] } {
    return {
      model: '',
      version: '',
      year: '',
      mileage: '',
      price: 0,
      description: '',
      images: '',
      brandId: 0,
      storeId: 0,
      localPreviews: [],
    };
  }

  loadBrands() {
    this.lookupService.getBrands().subscribe({
      next: (data) => {
        this.brands = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erro ao carregar marcas:', err),
    });
  }

  onBrandChange() {
    this.carForm.storeId = 0;
    this.stores = [];
    if (this.carForm.brandId) {
      this.lookupService.getStoresByBrand(Number(this.carForm.brandId)).subscribe({
        next: (data) => {
          this.stores = data;
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Erro ao carregar lojas:', err),
      });
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave() {
    this.isDragging = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFiles(files);
      if (event.dataTransfer) {
        event.dataTransfer.clearData();
      }
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.processFiles(input.files);
      input.value = ''; // Libera o input imediatamente para seleções consecutivas
    }
  }

  // Processa os arquivos realizando a conversão assíncrona para Strings Base64
  private processFiles(files: FileList) {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg'];
    const rawFilesArray = Array.from(files);

    rawFilesArray.forEach((file) => {
      if (!allowedTypes.includes(file.type)) {
        Swal.fire({
          title: 'Formato não suportado',
          text: `O arquivo "${file.name}" não é uma imagem válida (PNG ou JPEG).`,
          icon: 'warning',
          confirmButtonColor: '#00664f',
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e: any) => {
        const base64String = e.target.result;

        // Evita duplicidade comparando a string binária gerada
        const jaAnexado = (this.carForm.localPreviews || []).some((img) => img === base64String);
        if (jaAnexado) return;

        // Gera uma nova instância de array para manter a reatividade síncrona estável no modo Zoneless
        this.carForm.localPreviews = (this.carForm.localPreviews || []).concat([base64String]);
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    });
  }

  removeImage(index: number) {
    if (!this.carForm.localPreviews) return;
    this.carForm.localPreviews = this.carForm.localPreviews.filter((_, idx) => idx !== index);
    this.cdr.detectChanges();
  }

  getSingleImagePreview(imagesValue: string | undefined): string {
    if (!imagesValue) return '';
    if (imagesValue.startsWith('data:image') || imagesValue.startsWith('http')) {
      return imagesValue;
    }
    const trimmed = imagesValue.trim();
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed);
        return Array.isArray(parsed) ? parsed[0] : trimmed;
      } catch {
        return trimmed;
      }
    }
    if (trimmed.includes(',')) {
      return trimmed.split(',')[0].trim();
    }
    return trimmed;
  }

  // Prepara e abre o formulário tratando a quebra das strings de mídias vindas do banco
  open(carToEdit?: Car) {
    this.isOpen = true;
    this.isDragging = false;
    this.carForm = this.getEmptyCar();

    if (carToEdit) {
      this.isEditMode = true;
      this.carForm = { ...this.getEmptyCar(), ...carToEdit };

      if (this.carForm.images) {
        const trimmed = this.carForm.images.trim();

        if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
          try {
            const parsed = JSON.parse(trimmed);
            this.carForm.localPreviews = Array.isArray(parsed) ? parsed : [trimmed];
          } catch {
            this.carForm.localPreviews = [trimmed];
          }
        } else if (trimmed.includes(',')) {
          this.carForm.localPreviews = trimmed.split(',').map((url) => url.trim());
        } else {
          this.carForm.localPreviews = [trimmed];
        }
      } else {
        this.carForm.localPreviews = [];
      }

      this.lookupService.getStoresByBrand(Number(this.carForm.brandId)).subscribe({
        next: (data) => {
          this.stores = data;
          this.cdr.detectChanges();
        },
      });
    } else {
      this.isEditMode = false;
      this.stores = [];
    }
    this.cdr.detectChanges();
  }

  close() {
    this.isOpen = false;
    this.cdr.detectChanges();
  }

  // Fecha o form temporariamente antes do Swal para evitar que o alerta fique preso atrás do modal (conflito de stacking context)
  onDelete() {
    if (!this.carForm.id) return;

    const currentCarState = { ...this.carForm };
    this.close();

    Swal.fire({
      title: 'Tem certeza?',
      text: `Deseja realmente excluir o veículo ${currentCarState.model}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sim, excluir!',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        this.carService.delete(currentCarState.id!).subscribe({
          next: () => {
            Swal.fire({
              title: 'Excluído!',
              text: 'O veículo foi removido com sucesso.',
              icon: 'success',
              confirmButtonColor: '#00664f',
              timer: 2000,
              showConfirmButton: false,
            });
            this.saved.emit();
          },
          error: (err) => {
            console.error('Erro ao excluir veículo:', err);
            Swal.fire({
              title: 'Não foi possível excluir!',
              text: err.error?.message || 'Erro interno no servidor ao tentar processar a remoção.',
              icon: 'error',
              confirmButtonColor: '#00664f',
            });
            this.saved.emit();
          },
        });
      } else {
        // Se cancelar a ação, o modal reabre trazendo o estado original sem perda de dados
        this.open(currentCarState);
      }
    });
  }

  onSubmit() {
    const selectedBrandId = Number(this.carForm.brandId);
    const selectedStoreId = Number(this.carForm.storeId);

    if (
      !selectedBrandId ||
      selectedBrandId === 0 ||
      !selectedStoreId ||
      selectedStoreId === 0 ||
      !this.carForm.model ||
      !this.carForm.price
    ) {
      Swal.fire({
        title: 'Campos Obrigatórios',
        text: 'Por favor, preencha todos os campos obrigatórios identificados no formulário.',
        icon: 'warning',
        confirmButtonColor: '#00664f',
      });
      return;
    }

    const payload = {
      brandId: selectedBrandId,
      storeId: selectedStoreId,
      model: this.carForm.model,
      version: this.carForm.version || '',
      year: this.carForm.year || '',
      mileage: this.carForm.mileage || '',
      price: Number(this.carForm.price),
      description: this.carForm.description || '',
      images: JSON.stringify(this.carForm.localPreviews || []),
    };

    if (this.isEditMode && this.carForm.id) {
      this.carService.update(this.carForm.id, payload).subscribe({
        next: () => {
          this.saved.emit();
          this.close();
        },
        error: (err) => {
          console.error('Erro ao atualizar veículo:', err);
          Swal.fire({
            title: 'Erro ao atualizar!',
            text:
              err.error?.message ||
              'Verifique os dados informados. A loja deve corresponder à marca selecionada.',
            icon: 'error',
            confirmButtonColor: '#00664f',
          });
          this.saved.emit();
          this.close();
        },
      });
    } else {
      this.carService.create(payload).subscribe({
        next: () => {
          this.saved.emit();
          this.close();
        },
        error: (err) => {
          console.error('Erro ao cadastrar veículo:', err);
          Swal.fire({
            title: 'Erro ao cadastrar!',
            text:
              err.error?.message ||
              'Falha ao registrar. Certifique-se de que a relação entre Marca e Loja está correta.',
            icon: 'error',
            confirmButtonColor: '#00664f',
          });
          this.saved.emit();
          this.close();
        },
      });
    }
  }
}

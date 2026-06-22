import { Component, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-test-carousel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './test-carousel.html',
  styleUrls: ['./test-carousel.scss'],
})
export class TestCarouselComponent {
  activeIndex = 0;

  @ViewChild('carouselRef') carouselRef!: ElementRef<HTMLDivElement>;

  // Variáveis de estado para o controle do arrastar com o mouse
  isDown = false;
  startX = 0;
  scrollLeft = 0;

  constructor(private cdr: ChangeDetectorRef) {}

  onScroll(event: Event) {
    const el = event.target as HTMLElement;
    const index = Math.round(el.scrollLeft / el.clientWidth);

    if (this.activeIndex !== index) {
      this.activeIndex = index;
      this.cdr.detectChanges();
    }
  }

  goToIndex(index: number) {
    this.activeIndex = index;
    this.cdr.detectChanges();

    if (this.carouselRef?.nativeElement) {
      const el = this.carouselRef.nativeElement;
      const width = el.getBoundingClientRect().width || el.clientWidth;

      el.scrollTo({
        left: width * index,
        behavior: 'smooth',
      });
    }
  }

  /* ==========================================================================
     LÓGICA CRÍTICA: CAPTURA DO ARRASTAR DO MOUSE (DRAG & DROP)
     ========================================================================== */

  onMouseDown(e: MouseEvent) {
    if (!this.carouselRef?.nativeElement) return;
    const el = this.carouselRef.nativeElement;

    this.isDown = true;
    el.style.scrollBehavior = 'auto'; // Remove o smooth temporariamente para o arrastar ser instantâneo

    // Calcula a posição inicial do clique do mouse subtraindo as margens do elemento
    this.startX = e.pageX - el.offsetLeft;
    this.scrollLeft = el.scrollLeft;
  }

  onMouseLeave() {
    this.endDrag();
  }

  onMouseUp() {
    this.endDrag();
  }

  onMouseMove(e: MouseEvent) {
    if (!this.isDown || !this.carouselRef?.nativeElement) return;

    e.preventDefault(); // Impede seleções de textos fantasmas durante o movimento
    const el = this.carouselRef.nativeElement;

    const x = e.pageX - el.offsetLeft;
    const walk = (x - this.startX) * 1.5; // O multiplicador (1.5) calibra a sensibilidade/velocidade do arrastar

    el.scrollLeft = this.scrollLeft - walk;
  }

  private endDrag() {
    if (!this.isDown || !this.carouselRef?.nativeElement) return;
    this.isDown = false;

    const el = this.carouselRef.nativeElement;
    el.style.scrollBehavior = 'smooth'; // Devolve o scroll suave para o snap magnético agir

    // Recalcula o snap para travar o carro mais próximo na tela ao soltar o mouse
    const index = Math.round(el.scrollLeft / el.clientWidth);
    this.goToIndex(index);
  }
}

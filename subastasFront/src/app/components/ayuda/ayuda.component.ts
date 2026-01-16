import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';

interface FAQItem {
  question: string;
  answer: string[];
  isOpen: boolean;
}

@Component({
  selector: 'app-ayuda',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ayuda.component.html',
  styleUrl: './ayuda.component.css'
})
export class AyudaComponent {
  faqs: FAQItem[] = [
    {
      question: '¿Necesito estar registrado para participar en subastas?',
      answer: [
        'Sí, es obligatorio estar registrado e iniciar sesión para poder participar en cualquier subasta o publicar artículos. El registro es gratuito y solo necesitas proporcionar tu correo electrónico y completar tu perfil básico.'
      ],
      isOpen: false
    },
    {
      question: '¿Qué es el depósito de garantía y cuándo se devuelve?',
      answer: [
        'El depósito de garantía es un monto que valida tu seriedad como comprador potencial. Es obligatorio realizarlo antes de poder pujar en cualquier subasta.',
        'Si no ganas la subasta, el depósito se reembolsa en su totalidad. Si ganas, el depósito se aplica como parte del pago total de tu compra.'
      ],
      isOpen: false
    },
    {
      question: '¿Cuánto tiempo tarda en aprobarse mi publicación?',
      answer: [
        'El proceso de revisión y moderación tiene una duración aproximada de 2 a 24 horas. Recibirás una notificación por correo electrónico una vez que tu anuncio sea aprobado y publicado.'
      ],
      isOpen: false
    },
    {
      question: '¿Cuántas fotografías puedo subir en mi publicación?',
      answer: [
        'Se requiere un mínimo de 3 fotografías y se permite un máximo de 10. Las imágenes deben ser de alta calidad y mostrar el artículo desde diferentes ángulos y detalles relevantes.'
      ],
      isOpen: false
    },
    {
      question: '¿Qué pasa si gano una subasta y no completo el pago?',
      answer: [
        'Si ganas una subasta y no completas el pago dentro del plazo establecido (generalmente 48-72 horas), perderás automáticamente tu depósito de garantía. Además, tu cuenta podrá ser suspendida temporal o permanentemente, y podrían aplicarse sanciones legales según los términos y condiciones.'
      ],
      isOpen: false
    },
    {
      question: '¿Puedo modificar mi puja después de realizarla?',
      answer: [
        'No, una vez realizada, la puja constituye un compromiso legal de compra y no puede ser modificada ni cancelada. Solo puedes realizar nuevas pujas con montos superiores mientras la subasta esté activa.'
      ],
      isOpen: false
    },
    {
      question: '¿Recibiré notificaciones si alguien supera mi oferta?',
      answer: [
        'Sí, recibirás alertas automáticas cada vez que otro usuario supere tu oferta actual. Esto te permite mantenerte informado y realizar nuevas pujas si lo deseas antes de que finalice la subasta.'
      ],
      isOpen: false
    },
    {
      question: '¿Qué información debo incluir en la descripción del artículo?',
      answer: [
        'Debes incluir información completa sobre el estado del artículo, características técnicas, detalles de uso, dimensiones, materiales y cualquier información relevante que ayude a los compradores potenciales a tomar una decisión informada.'
      ],
      isOpen: false
    }
  ];

  toggleFAQ(index: number): void {
    this.faqs[index].isOpen = !this.faqs[index].isOpen;
  }
}

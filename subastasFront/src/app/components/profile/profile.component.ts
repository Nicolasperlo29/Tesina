import { Component, OnInit } from '@angular/core';
import { UserDTOPostEdit } from '../../interfaces/user-dtopost-edit';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { UsuariosService } from '../../services/usuarios.service';
import { FormsModule } from '@angular/forms';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Puja } from '../../interfaces/puja';
import { SubastasService } from '../../services/subastas.service';
import { User } from '../../interfaces/user';
import { Pago } from '../../interfaces/pago';
import { PagosService } from '../../services/pagos.service';
import { Subasta } from '../../interfaces/subasta';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule, RouterModule, CommonModule, CurrencyPipe],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {

  usuarioEditar?: UserDTOPostEdit;
  usuario: User | null = null;
  isEditMode: boolean = false;
  profileFields: { label: string; placeholder: string | undefined }[] = [];
  pujas: Puja[] = [];
  isModalOpen: boolean = false;
  isModalPujaOpen: boolean = false;
  pujaParaEliminarId: number = 0;
  subastasGanadas: Subasta[] = [];
  textoEliminar: string = '';
  isModalErrorOpen: boolean = false;

  showModal = false;
  showButtons = true;
  modalMessage = '';
  onConfirmCallback: (() => void) | null = null;

  puja?: Puja;
  pagos: Pago[] = [];

  // Tab activa
  activeTab: 'perfil' | 'pujas' | 'ganadas' | 'pagos' = 'perfil';

  // Paginación para pujas
  paginaPujas: number = 1;
  itemsPorPaginaPujas: number = 5;
  totalPaginasPujas: number = 0;
  pujasPaginadas: Puja[] = [];

  // Paginación para ganadas
  paginaGanadas: number = 1;
  itemsPorPaginaGanadas: number = 4;
  totalPaginasGanadas: number = 0;
  ganadasPaginadas: Subasta[] = [];

  // Paginación para pagos
  paginaPagos: number = 1;
  itemsPorPaginaPagos: number = 6;
  totalPaginasPagos: number = 0;
  pagosPaginados: Pago[] = [];

  constructor(
    private authService: AuthService,
    private router: Router,
    private userService: UsuariosService,
    private pagoService: PagosService,
    private subastaService: SubastasService
  ) { }

  ngOnInit(): void {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      this.usuario = JSON.parse(storedUser);
      this.usuarioEditar = JSON.parse(storedUser);
      this.profileFields = [
        { label: 'Nombre', placeholder: this.usuarioEditar?.name },
        { label: 'Apellido', placeholder: this.usuarioEditar?.lastname },
        { label: 'Nick Name', placeholder: this.usuarioEditar?.username },
        { label: 'País', placeholder: 'Argentina' },
        { label: 'Número de teléfono', placeholder: this.usuarioEditar?.numberphone }
      ];
    }
    if (this.usuario) {
      this.cargarPujas(this.usuario?.id);
      this.cargarSubastasGanadas(this.usuario.id);
      this.pagoService.getPagosPorUsuario(this.usuario?.id).subscribe({
        next: (res) => {
          this.pagos = res;
          this.calcularPaginacionPagos();
          console.log(res);
        },
        error: (err) => {
          console.error('Error al obtener pagos:', err);
        }
      });
    }
  }

  cargarPujas(userId: number) {
    this.subastaService.getPujasIdUsuario(userId).subscribe({
      next: (response) => {
        this.pujas = response;
        this.calcularPaginacionPujas();
        console.log('Pujas: ', response);
      },
      error: (error) => {
        console.error('Error al traer las pujas:', error);
      }
    });
  }

  cargarSubastasGanadas(userId: number) {
    this.subastaService.getSubastasGanadas(userId).subscribe({
      next: (response) => {
        this.subastasGanadas = response;
        this.calcularPaginacionGanadas();
        console.log('Subastas: ', response);
      },
      error: (error) => {
        console.error('Error al traer las subastas:', error);
      }
    });
  }

  // Paginación Pujas
  calcularPaginacionPujas() {
    this.totalPaginasPujas = Math.ceil(this.pujas.length / this.itemsPorPaginaPujas);
    this.actualizarPujasPaginadas();
  }

  actualizarPujasPaginadas() {
    const inicio = (this.paginaPujas - 1) * this.itemsPorPaginaPujas;
    const fin = inicio + this.itemsPorPaginaPujas;
    this.pujasPaginadas = this.pujas.slice(inicio, fin);
  }

  cambiarPaginaPujas(pagina: number) {
    if (pagina >= 1 && pagina <= this.totalPaginasPujas) {
      this.paginaPujas = pagina;
      this.actualizarPujasPaginadas();
    }
  }

  // Paginación Ganadas
  calcularPaginacionGanadas() {
    this.totalPaginasGanadas = Math.ceil(this.subastasGanadas.length / this.itemsPorPaginaGanadas);
    this.actualizarGanadasPaginadas();
  }

  actualizarGanadasPaginadas() {
    const inicio = (this.paginaGanadas - 1) * this.itemsPorPaginaGanadas;
    const fin = inicio + this.itemsPorPaginaGanadas;
    this.ganadasPaginadas = this.subastasGanadas.slice(inicio, fin);
  }

  cambiarPaginaGanadas(pagina: number) {
    if (pagina >= 1 && pagina <= this.totalPaginasGanadas) {
      this.paginaGanadas = pagina;
      this.actualizarGanadasPaginadas();
    }
  }

  // Paginación Pagos
  calcularPaginacionPagos() {
    this.totalPaginasPagos = Math.ceil(this.pagos.length / this.itemsPorPaginaPagos);
    this.actualizarPagosPaginados();
  }

  actualizarPagosPaginados() {
    const inicio = (this.paginaPagos - 1) * this.itemsPorPaginaPagos;
    const fin = inicio + this.itemsPorPaginaPagos;
    this.pagosPaginados = this.pagos.slice(inicio, fin);
  }

  cambiarPaginaPagos(pagina: number) {
    if (pagina >= 1 && pagina <= this.totalPaginasPagos) {
      this.paginaPagos = pagina;
      this.actualizarPagosPaginados();
    }
  }

  cambiarTab(tab: 'perfil' | 'pujas' | 'ganadas' | 'pagos') {
    this.activeTab = tab;
  }

  editar() {
    this.isEditMode = true;
  }

  cancelarEdicion() {
    this.isEditMode = false;
    this.ngOnInit();
  }

  guardarEdicion() {
    if (!this.usuarioEditar) return;

    const nombre = this.profileFields[0].placeholder?.trim() || '';
    const apellido = this.profileFields[1].placeholder?.trim() || '';
    const username = this.profileFields[2].placeholder?.trim() || '';
    const numberphone = this.profileFields[4].placeholder?.trim() || '';

    const soloLetrasRegex = /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/;

    if (!nombre || !soloLetrasRegex.test(nombre)) {
      this.openModal('El nombre es obligatorio y solo debe contener letras.', () => { });
      this.showButtons = false;
      return;
    }

    if (!apellido || !soloLetrasRegex.test(apellido)) {
      this.openModal('El apellido es obligatorio y solo debe contener letras.', () => { });
      this.showButtons = false;
      return;
    }

    this.openModal('¿Guardar cambios?', () => {
      const updatedUser: UserDTOPostEdit = {
        name: nombre,
        lastname: apellido,
        username: username,
        numberphone: numberphone
      };

      this.userService.editarUsuario(this.usuario!.id, updatedUser).subscribe({
        next: (updated) => {
          this.usuarioEditar = updated;
          this.authService.getUsuarioById(this.usuario!.id).subscribe({
            next: (response) => {
              this.usuario = response;
              localStorage.setItem('user', JSON.stringify(response));
            },
            error: (error) => {
              console.error('Error al traer las pujas:', error);
            }
          });
          this.isEditMode = false;
        },
        error: (err) => {
          this.showButtons = false;
          this.openModal('El nombre de usuario ya está en uso.', () => { });
        }
      });
    });
  }

  openModal(message: string, onConfirm: () => void) {
    this.modalMessage = message;
    this.onConfirmCallback = onConfirm;
    this.showModal = true;
  }

  confirm() {
    if (this.onConfirmCallback) this.onConfirmCallback();
    this.closeModal();
  }

  closeModal() {
    this.showModal = false;
    this.showButtons = true;
    this.modalMessage = '';
    this.onConfirmCallback = null;
  }

  openModalEliminarCuenta() {
    this.isModalOpen = true;
  }

  eliminarCuenta() {
    if (!this.usuario) {
      return;
    }

    if (this.textoEliminar.trim().toLowerCase() === 'confirmar') {
      this.userService.darDeBajaUsuario(this.usuario?.email).subscribe({
        next: (res) => {
          if (res) {
            this.router.navigate(['/']);
            this.authService.logout();
          } else {
            alert('No se encontró el usuario o ya está dado de baja');
          }
          this.cerrarModal();
        },
        error: (err) => {
          alert('Error al dar de baja el usuario');
          console.error(err);
        }
      });
    }
  }

  abrirModalPuja(id: number) {
    this.pujaParaEliminarId = id;
    this.puja = this.pujas.find(p => p.id === id);

    const fechaEpochSegundos = this.puja?.fechaCreada;

    if (fechaEpochSegundos !== undefined) {
      const fecha = new Date(Number(fechaEpochSegundos) * 1000);
      const ahora = new Date();
      const diferenciaMinutos = (ahora.getTime() - fecha.getTime()) / 60000;

      if (diferenciaMinutos > 10) {
        this.isModalErrorOpen = true;
        return;
      } else {
        this.isModalPujaOpen = true;
      }
    } else {
      alert('fechaCreada es undefined');
    }
  }

  cancelarPuja() {
    this.subastaService.eliminarPuja(this.pujaParaEliminarId).subscribe({
      next: (response) => {
        console.log('Eliminada: ', response);
        if (this.usuario) {
          this.cargarPujas(this.usuario?.id);
        }
        this.isModalPujaOpen = false;
      },
      error: (error) => {
        console.error('Error al eliminar la puja', error);
      }
    });
  }

  cerrarModal() {
    this.isModalOpen = false;
    this.isModalPujaOpen = false;
    this.isModalErrorOpen = false;
    this.textoEliminar = '';
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  getInitials(): string {
    if (!this.usuarioEditar?.name || !this.usuarioEditar?.lastname) {
      return 'U';
    }
    return (this.usuarioEditar.name.charAt(0) + this.usuarioEditar.lastname.charAt(0)).toUpperCase();
  }

  calcularTotalPagos(): number {
    return this.pagos.reduce((total, pago) => total + pago.monto, 0);
  }
}
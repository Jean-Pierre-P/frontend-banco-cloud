import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  ConsumerGroupResponse,
  KafkaAdminService,
  TopicInfoResponse,
} from '../../services/kafka-admin';

@Component({
  selector: 'app-admin-kafka',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-kafka.html',
  styleUrl: './admin-kafka.css',
})
export class AdminKafkaComponent implements OnInit {
  topicos: string[] = [];
  topicoDetalle: TopicInfoResponse | null = null;

  grupos: string[] = [];
  grupoDetalle: ConsumerGroupResponse | null = null;

  // Formulario para crear tópico
  nuevoNombre = '';
  nuevasParticiones = 3;
  nuevoFactorReplicacion = 2;
  nuevaCleanupPolicy = 'delete';
  nuevaRetentionMs = '604800000';

  // Edición rápida de configuración en el tópico seleccionado
  configKey = 'retention.ms';
  configValue = '';

  mensaje = '';
  error = '';

  constructor(
    private router: Router,
    private kafkaAdmin: KafkaAdminService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.recargarTodo();
  }

  recargarTodo(): void {
    this.cargarTopicos();
    this.cargarGrupos();
  }

  private limpiarMensajes(): void {
    this.mensaje = '';
    this.error = '';
  }

  private extraerError(err: any, fallback: string): string {
    return err?.error?.detail || err?.error?.mensaje || `${fallback} (código ${err?.status ?? 'red'})`;
  }

  // --- Tópicos ---

  cargarTopicos(): void {
    this.kafkaAdmin.listarTopicos().subscribe({
      next: (data) => {
        this.topicos = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = this.extraerError(err, 'No se pudieron listar los tópicos');
        this.cdr.detectChanges();
      },
    });
  }

  verTopico(name: string): void {
    this.limpiarMensajes();
    this.kafkaAdmin.describirTopico(name).subscribe({
      next: (info) => {
        this.topicoDetalle = info;
        this.configKey = 'retention.ms';
        this.configValue = info.configs['retention.ms'] ?? '';
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = this.extraerError(err, 'No se pudo obtener el detalle del tópico');
        this.cdr.detectChanges();
      },
    });
  }

  crearTopico(): void {
    this.limpiarMensajes();
    const name = this.nuevoNombre.trim();
    if (!name) {
      this.error = 'Debes indicar un nombre para el tópico.';
      return;
    }

    const configs: Record<string, string> = {};
    if (this.nuevaCleanupPolicy.trim()) {
      configs['cleanup.policy'] = this.nuevaCleanupPolicy.trim();
    }
    if (this.nuevaRetentionMs.trim()) {
      configs['retention.ms'] = this.nuevaRetentionMs.trim();
    }

    this.kafkaAdmin
      .crearTopico({
        name,
        partitions: Number(this.nuevasParticiones),
        replicationFactor: Number(this.nuevoFactorReplicacion),
        configs,
      })
      .subscribe({
        next: (res) => {
          this.mensaje = res['mensaje'] || `Tópico ${name} creado.`;
          this.nuevoNombre = '';
          this.cargarTopicos();
        },
        error: (err) => {
          this.error = this.extraerError(err, 'No se pudo crear el tópico');
          this.cdr.detectChanges();
        },
      });
  }

  aumentarParticiones(name: string, actuales: number): void {
    const entrada = prompt(`Nuevo total de particiones para "${name}" (actual: ${actuales}):`, String(actuales + 1));
    if (!entrada) return;
    const total = Number(entrada);
    if (!Number.isInteger(total) || total <= actuales) {
      this.error = `Debes ingresar un entero mayor a ${actuales}.`;
      return;
    }
    this.limpiarMensajes();
    this.kafkaAdmin.aumentarParticiones(name, total).subscribe({
      next: (res) => {
        this.mensaje = res['mensaje'] || 'Particiones actualizadas.';
        this.verTopico(name);
      },
      error: (err) => {
        this.error = this.extraerError(err, 'No se pudieron aumentar las particiones');
        this.cdr.detectChanges();
      },
    });
  }

  guardarConfig(): void {
    if (!this.topicoDetalle) return;
    const key = this.configKey.trim();
    const val = this.configValue.trim();
    if (!key || !val) {
      this.error = 'Indica la clave y el valor de la configuración.';
      return;
    }
    this.limpiarMensajes();
    const name = this.topicoDetalle.name;
    this.kafkaAdmin.modificarConfig(name, { [key]: val }).subscribe({
      next: (res) => {
        this.mensaje = res['mensaje'] || 'Configuración actualizada.';
        this.verTopico(name);
      },
      error: (err) => {
        this.error = this.extraerError(err, 'No se pudo actualizar la configuración');
        this.cdr.detectChanges();
      },
    });
  }

  eliminarTopico(name: string): void {
    if (!confirm(`¿Seguro que deseas eliminar el tópico "${name}"?`)) return;
    this.limpiarMensajes();
    this.kafkaAdmin.eliminarTopico(name).subscribe({
      next: (res) => {
        this.mensaje = res['mensaje'] || `Tópico ${name} eliminado.`;
        if (this.topicoDetalle?.name === name) {
          this.topicoDetalle = null;
        }
        this.cargarTopicos();
      },
      error: (err) => {
        this.error = this.extraerError(err, 'No se pudo eliminar el tópico');
        this.cdr.detectChanges();
      },
    });
  }

  configsDestacadas(info: TopicInfoResponse): { key: string; value: string }[] {
    const claves = ['cleanup.policy', 'retention.ms', 'min.insync.replicas', 'min.cleanable.dirty.ratio'];
    return claves
      .filter((k) => info.configs[k] !== undefined)
      .map((k) => ({ key: k, value: info.configs[k] }));
  }

  // --- Consumer Groups ---

  cargarGrupos(): void {
    this.kafkaAdmin.listarGrupos().subscribe({
      next: (data) => {
        this.grupos = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = this.extraerError(err, 'No se pudieron listar los consumer groups');
        this.cdr.detectChanges();
      },
    });
  }

  verGrupo(groupId: string): void {
    this.limpiarMensajes();
    this.kafkaAdmin.describirGrupo(groupId).subscribe({
      next: (info) => {
        this.grupoDetalle = info;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = this.extraerError(err, 'No se pudo inspeccionar el consumer group');
        this.cdr.detectChanges();
      },
    });
  }

  eliminarGrupo(groupId: string): void {
    if (!confirm(`¿Eliminar el consumer group "${groupId}"? (Solo funciona si no tiene consumidores activos)`)) return;
    this.limpiarMensajes();
    this.kafkaAdmin.eliminarGrupo(groupId).subscribe({
      next: (res) => {
        this.mensaje = res['mensaje'] || `Grupo ${groupId} eliminado.`;
        if (this.grupoDetalle?.groupId === groupId) {
          this.grupoDetalle = null;
        }
        this.cargarGrupos();
      },
      error: (err) => {
        this.error = this.extraerError(err, 'No se pudo eliminar el consumer group');
        this.cdr.detectChanges();
      },
    });
  }

  volver(): void {
    this.router.navigate(['/dashboard']);
  }
}
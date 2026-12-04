import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { USA_BASE_DE_DATOS } from '../lib/modo';
import { loadJSON, saveJSON } from '../utils/storage';
import { normalizarEmail, ROLES, SUPERUSUARIOS } from '../constants/roles';

const STORAGE_KEY = 'constancias-fci-usuarios-v1';

const USUARIOS_INICIALES = [
  {
    email: '220292@mail.unacar.mx',
    nombre: 'Superusuario 220292',
    rol: ROLES.SUPERUSUARIO,
    activo: true,
    creadoEn: '2026-12-04T00:00:00.000Z',
  },
  {
    email: 'sduran@delfin.unacar.mx',
    nombre: 'Mtra. Saide Dariola Duran Martin',
    rol: ROLES.SUPERUSUARIO,
    activo: true,
    creadoEn: '2026-12-04T00:00:00.000Z',
  },
];

function useUsuariosApi(habilitado) {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(habilitado);
  const [errorCarga, setErrorCarga] = useState(null);

  const cargar = useCallback(
    (sigueVigente = () => true) =>
      apiFetch('/usuarios')
        .then(({ usuarios: lista }) => {
          if (!sigueVigente()) return;
          setUsuarios(lista);
          setErrorCarga(null);
        })
        .catch((error) => sigueVigente() && setErrorCarga(error.message))
        .finally(() => sigueVigente() && setCargando(false)),
    [],
  );

  useEffect(() => {
    if (!habilitado) return;
    let vigente = true;
    cargar(() => vigente);
    return () => {
      vigente = false;
    };
  }, [habilitado, cargar]);

  async function recargar() {
    if (!habilitado) return;
    setCargando(true);
    setErrorCarga(null);
    await cargar();
  }

  async function crearUsuario({ email, nombre }) {
    const { usuario } = await apiFetch('/usuarios', {
      method: 'POST',
      body: JSON.stringify({ email, nombre }),
    });
    setUsuarios((prev) => [usuario, ...prev]);
    return usuario;
  }

  async function cambiarEstado(email, activo) {
    const { usuario } = await apiFetch(`/usuarios/${encodeURIComponent(email)}`, {
      method: 'PATCH',
      body: JSON.stringify({ activo }),
    });
    setUsuarios((prev) => prev.map((u) => (u.email === usuario.email ? usuario : u)));
    return usuario;
  }

  return {
    usuarios,
    cargando: habilitado && cargando,
    errorCarga,
    recargar,
    crearUsuario,
    cambiarEstado,
  };
}

function useUsuariosLocal(habilitado) {
  const [usuarios, setUsuarios] = useState(() => loadJSON(STORAGE_KEY) || USUARIOS_INICIALES);

  useEffect(() => {
    saveJSON(STORAGE_KEY, usuarios);
  }, [usuarios]);

  async function crearUsuario({ email, nombre }) {
    const limpio = normalizarEmail(email);
    const nombreLimpio = String(nombre ?? '').trim();
    if (!limpio || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) {
      throw new Error('Escribe un correo electrónico válido.');
    }
    if (!nombreLimpio) {
      throw new Error('Escribe el nombre completo de la persona.');
    }
    if (usuarios.some((u) => u.email === limpio) || SUPERUSUARIOS.has(limpio)) {
      throw new Error('Ese correo ya está en la lista de autorizados.');
    }
    const nuevo = {
      email: limpio,
      nombre: nombreLimpio,
      rol: ROLES.OPERADOR,
      activo: true,
      creadoEn: new Date().toISOString(),
    };
    setUsuarios((prev) => [nuevo, ...prev]);
    return nuevo;
  }

  async function cambiarEstado(email, activo) {
    const limpio = normalizarEmail(email);
    if (!activo && SUPERUSUARIOS.has(limpio)) {
      throw new Error('No se puede desactivar a un superusuario.');
    }
    let actualizado = null;
    setUsuarios((prev) =>
      prev.map((u) => {
        if (u.email !== limpio) return u;
        actualizado = { ...u, activo };
        return actualizado;
      }),
    );
    return actualizado;
  }

  return {
    usuarios: habilitado ? usuarios : [],
    cargando: false,
    errorCarga: null,
    recargar: async () => {},
    crearUsuario,
    cambiarEstado,
  };
}

/**
 * Lista y gestión de correos autorizados para entrar al panel administrativo.
 * Solo los dos superusuarios designados tienen acceso (ver constants/roles.js).
 */
export const useUsuarios = USA_BASE_DE_DATOS ? useUsuariosApi : useUsuariosLocal;

import { useState } from 'react'
import { edicionPrincipal } from '../catalogo/reglas'
import { Icon } from '../components/Icon'
import { Card, Pantalla } from '../components/ui'
import { useCarga } from '../lib/datos'
import { formatCLP } from '../lib/format'
import { supabase } from '../lib/supabase'
import type { CategoriaProducto, Producto } from '../lib/types'

// Los productos se editan en Modo Tere (itaca-catalogo); aquí solo se consultan.
const MODO_TERE = 'https://jballasm.github.io/itaca-catalogo/tere/'

async function cargar() {
  const [cats, prods] = await Promise.all([
    supabase.from('categorias_producto').select('*').order('orden'),
    supabase.from('productos').select('*').order('precio', { ascending: false }),
  ])
  if (cats.error) throw cats.error
  if (prods.error) throw prods.error
  return { categorias: cats.data as CategoriaProducto[], productos: prods.data as Producto[] }
}

function precioTexto(p: Producto) {
  return p.precio_pack != null ? `${formatCLP(p.precio)} · ${p.unidades_pack} por ${formatCLP(p.precio_pack)}` : formatCLP(p.precio)
}

function TarjetaProducto({ p }: { p: Producto }) {
  return (
    <div className={`bg-tarjeta border border-linea rounded-xl px-3.5 py-3 flex flex-col gap-0.5 ${p.activo ? '' : 'opacity-55'}`}>
      <span className="font-serif text-[19px] font-semibold tracking-[0.12em] uppercase leading-tight break-words">{p.nombre}</span>
      <span className="text-[13px] text-tinta-2 cifra">{precioTexto(p)}</span>
    </div>
  )
}

function Seccion({ titulo, n }: { titulo: string; n: number }) {
  return (
    <div className="text-[11px] tracking-[0.28em] uppercase text-tinta-2 flex items-center gap-2.5 mt-1">
      {titulo}
      <div className="flex-1 h-px bg-linea" />
      <span className="cifra">{n}</span>
    </div>
  )
}

export function Catalogo() {
  const { datos, error } = useCarga(cargar)
  const [verInactivos, setVerInactivos] = useState(false)

  const categorias = datos?.categorias ?? []
  const productos = datos?.productos ?? []
  const activos = productos.filter((p) => p.activo)
  const inactivos = productos.filter((p) => !p.activo)
  const conProductos = categorias.filter((c) => activos.some((p) => p.categoria_producto_id === c.id))
  const vacias = categorias.filter((c) => !activos.some((p) => p.categoria_producto_id === c.id))
  const edicionCat = edicionPrincipal(productos)

  return (
    <Pantalla>
      <div className="flex flex-col gap-0.5">
        <h1 className="font-serif text-[30px] font-semibold leading-[1.1]">Catálogo</h1>
        {edicionCat && <div className="text-[11px] tracking-[0.28em] uppercase text-tinta-2">{edicionCat}</div>}
      </div>

      <a
        href={MODO_TERE}
        target="_blank"
        rel="noopener"
        className="h-[54px] w-full rounded-xl bg-tinta text-papel text-[15px] font-medium uppercase tracking-[0.12em]
          flex items-center justify-center gap-2 active:opacity-80"
      >
        Editar en Modo Tere
        <Icon name="siguiente" size={16} strokeWidth={2} />
      </a>

      {error && (
        <Card className="p-4">
          <p className="text-[14px] text-terracota">{error}</p>
        </Card>
      )}

      {conProductos.map((c) => {
        const lista = activos.filter((p) => p.categoria_producto_id === c.id)
        return (
          <section key={c.id} className="flex flex-col gap-3.5">
            <Seccion titulo={c.nombre} n={lista.length} />
            <div className="grid grid-cols-2 gap-2">
              {lista.map((p) => (
                <TarjetaProducto key={p.id} p={p} />
              ))}
            </div>
          </section>
        )
      })}

      {vacias.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {vacias.map((c) => (
            <div key={c.id} className="border border-dashed border-linea rounded-xl p-3.5 flex flex-col gap-1">
              <span className="text-[11px] tracking-[0.28em] uppercase text-tinta-2">{c.nombre}</span>
              <span className="font-serif italic text-[18px] text-tinta-2">{c.proximamente ? 'Próximamente' : 'Sin productos'}</span>
            </div>
          ))}
        </div>
      )}

      {inactivos.length > 0 && (
        <>
          <button
            type="button"
            onClick={() => setVerInactivos(!verInactivos)}
            className="self-start min-h-11 text-[14px] text-tinta-2 underline underline-offset-4"
          >
            {verInactivos ? 'Ocultar desactivados' : `Ver desactivados (${inactivos.length})`}
          </button>
          {verInactivos && (
            <div className="grid grid-cols-2 gap-2">
              {inactivos.map((p) => (
                <TarjetaProducto key={p.id} p={p} />
              ))}
            </div>
          )}
        </>
      )}

    </Pantalla>
  )
}

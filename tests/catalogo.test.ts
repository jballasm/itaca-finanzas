import { describe, expect, it } from 'vitest'
import { edicionPrincipal, mover, reglaEditada } from '../src/catalogo/reglas'
import { aplicarRegla, indexarReglas } from '../src/import/reglas'

describe('reglaEditada', () => {
  it('queda lista para sugerir aunque tuviera pocas confirmaciones o correcciones', () => {
    const r = reglaEditada({ confirmaciones: 1 }, { clasificacion: 'itaca', categoria_gasto_id: 'envios' })
    expect(r).toEqual({ clasificacion: 'itaca', categoria_gasto_id: 'envios', confirmaciones: 2, correcciones: 0, activa: true })
    const d = aplicarRegla('X', 'gasto', indexarReglas([{ id: 'r', clave: 'X', tipo: 'gasto', ...r }]))
    expect(d.estado).toBe('sugerido')
  })
  it('No es de Ítaca borra la categoría', () => {
    expect(reglaEditada({ confirmaciones: 5 }, { clasificacion: 'no_itaca', categoria_gasto_id: 'envios' })).toMatchObject({
      categoria_gasto_id: null,
      confirmaciones: 5,
    })
  })
})

describe('mover y edición', () => {
  const lista = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
  it('mover', () => {
    expect(mover(lista, 1, -1)).toEqual(['b', 'a', 'c'])
    expect(mover(lista, 2, 1)).toEqual(['a', 'b', 'c'])
  })
  it('edicionPrincipal ignora desactivados', () => {
    expect(
      edicionPrincipal([
        { edicion: 'Edición 01', activo: true },
        { edicion: 'Edición 01', activo: true },
        { edicion: 'Edición 02', activo: true },
        { edicion: 'Edición 02', activo: false },
        { edicion: 'Edición 02', activo: false },
      ]),
    ).toBe('Edición 01')
  })
})

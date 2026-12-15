type D = Record<string, any>;

export type Ops = {
  set?: Record<string, unknown>;
  col?: Record<
    string,
    {
      add?: D[];
      mod?: { id: string | number; set?: D; unset?: string[] }[];
      del?: (string | number)[];
    }
  >;
};

const PROIBIDAS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Aplica as mudanças de UM navegador sobre o estado que está AGORA no servidor.
 * Cada registro (cliente, agendamento, venda...) é mexido pelo seu id e cada campo separadamente,
 * então duas pessoas editando coisas diferentes nunca se sobrepõem.
 */
export function aplicarOps(atual: D, ops: Ops): D {
  const o: D = { ...atual };
  for (const [k, v] of Object.entries(ops.set ?? {})) {
    if (PROIBIDAS.has(k)) continue;
    if (k === "nfSeq" && typeof v === "number" && typeof o[k] === "number") o[k] = Math.max(o[k], v); // contador nunca volta
    else if (v === null) delete o[k];
    else o[k] = v;
  }
  for (const [k, c] of Object.entries(ops.col ?? {})) {
    if (PROIBIDAS.has(k)) continue;
    const lista: (D | null)[] = Array.isArray(o[k]) ? [...o[k]] : [];
    const idx = new Map<string, number>();
    lista.forEach((r, i) => r && r.id != null && idx.set(String(r.id), i));
    for (const id of c.del ?? []) {
      const i = idx.get(String(id));
      if (i !== undefined) lista[i] = null;
    }
    for (const m of c.mod ?? []) {
      const i = idx.get(String(m.id));
      const atualR = i === undefined ? null : lista[i];
      if (!atualR) continue; // alguém apagou esse registro enquanto isso
      const novo: D = { ...atualR };
      for (const [f, val] of Object.entries(m.set ?? {})) if (!PROIBIDAS.has(f)) novo[f] = val;
      for (const f of m.unset ?? []) delete novo[f];
      lista[i as number] = novo;
    }
    for (const r of c.add ?? []) {
      if (r.id == null) continue;
      const i = idx.get(String(r.id));
      if (i !== undefined && lista[i]) lista[i] = { ...(lista[i] as D), ...r };
      else {
        idx.set(String(r.id), lista.length);
        lista.push(r);
      }
    }
    o[k] = lista.filter(Boolean);
  }
  return o;
}

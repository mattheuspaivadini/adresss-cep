import { useRef, useState } from 'react'

type CepData = {
  logradouro: string
  complemento: string
  bairro: string
  localidade: string
  uf: string
  erro?: boolean
}

type FormState = {
  cep: string
  street: string
  neighborhood: string
  city: string
  state: string
}

const emptyForm: FormState = {
  cep: '',
  street: '',
  neighborhood: '',
  city: '',
  state: '',
}

function onlyDigits(value: string) {
  return value.replace(/\D/g, '')
}

async function fetchCep(cep: string): Promise<CepData> {
  const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`)

  if (!response.ok) {
    throw new Error('Falha ao consultar o CEP.')
  }

  return response.json() as Promise<CepData>
}

export default function App() {
  const [form, setForm] = useState<FormState>(emptyForm)
  const [isSearching, setIsSearching] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const requestIdRef = useRef(0)

  const cepError =
    form.cep.length > 0 && form.cep.length !== 8 ? 'O CEP deve conter exatamente 8 dígitos.' : ''

  function resetAddress() {
    setForm((current) => ({
      ...current,
      street: '',
      neighborhood: '',
      city: '',
      state: '',
    }))
  }

  function clearFeedback() {
    setIsSearching(false)
    setStatusMessage('')
  }

  function searchCep(cep: string) {
    const requestId = requestIdRef.current + 1
    requestIdRef.current = requestId

    setIsSearching(true)
    setStatusMessage('Consultando CEP...')

    void fetchCep(cep)
      .then((data) => {
        if (requestIdRef.current !== requestId) return

        if (data.erro) {
          setStatusMessage('CEP não encontrado.')
          resetAddress()
          return
        }

        setStatusMessage('CEP encontrado e endereço preenchido automaticamente.')
        setForm((current) => ({
          ...current,
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf,
        }))
      })
      .catch(() => {
        if (requestIdRef.current === requestId) {
          setStatusMessage('Não foi possível consultar o CEP no momento.')
        }
      })
      .finally(() => {
        if (requestIdRef.current === requestId) {
          setIsSearching(false)
        }
      })
  }

  function handleCepChange(event: React.ChangeEvent<HTMLInputElement>) {
    const cep = onlyDigits(event.target.value).slice(0, 8)

    setForm((current) => ({
      ...current,
      cep,
    }))

    if (cep.length === 8) {
      searchCep(cep)
      return
    }

    requestIdRef.current += 1
    clearFeedback()
    resetAddress()
  }

  const statusStyles = isSearching
    ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-900'
    : statusMessage.includes('não')
    ? 'border-rose-500/30 bg-rose-500/10 text-rose-700'
    : statusMessage
    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700'
    : 'border-slate-200 bg-slate-50 text-slate-500'

  const inputBase =
    'w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/15'

  const readOnlyBase = `${inputBase} bg-slate-50 text-slate-700`

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.12),_transparent_30%),linear-gradient(180deg,_#f8fcff_0%,_#e9f4ff_100%)] px-4 py-10 text-slate-900 sm:px-6 lg:px-8 flex items-center justify-center">
      <section className="w-full max-w-2xl rounded-2xl border border-white/60 bg-white/80 px-8 py-10 shadow-md backdrop-blur-md">
        <form className="space-y-6" onSubmit={(event) => event.preventDefault()}>
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="cep" className="text-sm font-semibold text-slate-700">
                CEP
              </label>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                8 dígitos
              </span>
            </div>
            <input
              id="cep"
              name="cep"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000000"
              value={form.cep}
              onChange={handleCepChange}
              aria-invalid={Boolean(cepError)}
              aria-describedby="cep-error"
              className={`${inputBase} tracking-[0.35em]`}
            />
            {cepError ? (
              <p id="cep-error" className="text-sm font-medium text-rose-600">
                {cepError}
              </p>
            ) : null}
          </div>

          <div aria-live="polite" className={`rounded-2xl border px-4 py-3 text-sm font-medium ${statusStyles}`}>
            {isSearching ? 'Buscando dados do CEP...' : statusMessage || 'Pronto para consultar.'}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 sm:col-span-2">
              <label htmlFor="street" className="text-sm font-semibold text-slate-700">
                Logradouro
              </label>
              <input id="street" name="street" value={form.street} readOnly className={readOnlyBase} />
            </div>

            <div className="space-y-3 sm:col-span-2">
              <label htmlFor="neighborhood" className="text-sm font-semibold text-slate-700">
                Bairro
              </label>
              <input id="neighborhood" name="neighborhood" value={form.neighborhood} readOnly className={readOnlyBase} />
            </div>

            <div className="space-y-3">
              <label htmlFor="city" className="text-sm font-semibold text-slate-700">
                Cidade
              </label>
              <input id="city" name="city" value={form.city} readOnly className={readOnlyBase} />
            </div>

            <div className="space-y-3">
              <label htmlFor="state" className="text-sm font-semibold text-slate-700">
                UF
              </label>
              <input id="state" name="state" value={form.state} readOnly className={readOnlyBase} />
            </div>
          </div>
        </form>
      </section>
    </main>
  )
}

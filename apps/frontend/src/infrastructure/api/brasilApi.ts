// BrasilAPI - Free, no API key needed
// https://brasilapi.com.br

const BRASIL_API = 'https://brasilapi.com.br/api'

export interface CNPJData {
    cnpj: string
    razao_social: string
    nome_fantasia: string
    logradouro: string
    numero: string
    complemento: string
    bairro: string
    municipio: string
    uf: string
    cep: string
    situacao_cadastral: string
    cnae_fiscal: number
    cnae_fiscal_descricao: string
}

export interface CEPData {
    cep: string
    state: string
    city: string
    neighborhood: string
    street: string
}

export interface BankData {
    ispb: string
    name: string
    code: number
    fullName: string
}

export const BrasilAPI = {
    async fetchCNPJ(cnpj: string): Promise<CNPJData | null> {
        try {
            const sanitized = cnpj.replace(/\D/g, '')
            if (sanitized.length !== 14) return null

            const response = await fetch(`${BRASIL_API}/cnpj/v1/${sanitized}`)
            if (!response.ok) return null
            return await response.json()
        } catch {
            return null
        }
    },

    async fetchCEP(cep: string): Promise<CEPData | null> {
        try {
            const sanitized = cep.replace(/\D/g, '')
            if (sanitized.length !== 8) return null

            const response = await fetch(`${BRASIL_API}/cep/v2/${sanitized}`)
            if (!response.ok) return null
            return await response.json()
        } catch {
            return null
        }
    },

    async fetchBanks(): Promise<BankData[]> {
        try {
            const response = await fetch(`${BRASIL_API}/banks/v1`)
            if (!response.ok) return []
            return await response.json()
        } catch {
            return []
        }
    },

    formatCNPJ(cnpj: string): string {
        const digits = cnpj.replace(/\D/g, '').substring(0, 14)
        return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
    },

    formatCEP(cep: string): string {
        const digits = cep.replace(/\D/g, '').substring(0, 8)
        return digits.replace(/^(\d{5})(\d{3})$/, '$1-$2')
    }
}

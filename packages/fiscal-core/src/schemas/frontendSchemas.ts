import { z } from 'zod'

// Helper: validates a string that represents a monetary/decimal value
const decimalString = z
    .union([z.string(), z.number()])
    .transform(val => String(val))
    .refine(val => !isNaN(Number(val)) && Number(val) >= 0, {
        message: 'Valor deve ser um numero valido >= 0',
    })

// Helper: validates a CPF format (11 digits, with or without punctuation)
const cpfString = z.string().regex(/^\d{11}$|^\d{3}\.\d{3}\.\d{3}-\d{2}$/, {
    message: 'CPF invalido. Use 11 digitos ou formato XXX.XXX.XXX-XX',
})

// Helper: validates a CNPJ format (14 digits, with or without punctuation)
const cnpjString = z.string().regex(/^\d{14}$|^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/, {
    message: 'CNPJ invalido. Use 14 digitos ou formato XX.XXX.XXX/XXXX-XX',
})

// Helper: date string in ISO format
const dateString = z.string().min(1, 'Data e obrigatoria').regex(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Data deve estar no formato AAAA-MM-DD',
})

export const taxpayerSchema = z.object({
    cpf: cpfString,
    name: z.string().min(1, 'Nome e obrigatorio'),
    birthDate: dateString,
    state: z.string().min(2, 'Estado e obrigatorio').max(2),
    occupation: z.string().min(1, 'Ocupacao e obrigatoria'),
    isOver65: z.boolean(),
})

export const dependentSchema = z.object({
    cpf: cpfString,
    name: z.string().min(1, 'Nome do dependente e obrigatorio'),
    birthDate: dateString,
    relationship: z.string().min(1, 'Tipo de relacao e obrigatorio'),
    hasOwnIncome: z.boolean(),
    ownIncomeAmount: decimalString.optional(),
    isAlreadyDeclaredElsewhere: z.boolean(),
})

export const incomePJSchema = z.object({
    cnpj: cnpjString,
    companyName: z.string().min(1, 'Nome da empresa e obrigatorio'),
    taxableIncome: decimalString,
    withheldTax: decimalString,
    thirteenthSalary: decimalString,
    withheldTaxOnThirteenth: decimalString,
    inssContribution: decimalString,
})

const medicalExpenseSchema = z.object({
    providerName: z.string().min(1, 'Nome do prestador e obrigatorio'),
    providerCPFOrCNPJ: z.string().min(1, 'CPF/CNPJ do prestador e obrigatorio'),
    amount: decimalString,
    type: z.string().min(1, 'Tipo de despesa e obrigatorio'),
})

const educationExpenseSchema = z.object({
    beneficiaryName: z.string().min(1, 'Nome do beneficiario e obrigatorio'),
    beneficiaryCPF: cpfString,
    institution: z.string().min(1, 'Instituicao e obrigatoria'),
    amount: decimalString,
})

const donationDataSchema = z.object({
    childFund: decimalString,
    elderlyFund: decimalString,
    pronon: decimalString,
    pronas: decimalString,
    culture: decimalString,
    sport: decimalString,
})

export const deductionSchema = z.object({
    medicalExpenses: z.array(medicalExpenseSchema),
    educationExpenses: z.array(educationExpenseSchema),
    pgblContributions: decimalString,
    alimonyPaid: decimalString,
    hasAlimonyJudicialOrder: z.boolean(),
    donations: donationDataSchema,
})

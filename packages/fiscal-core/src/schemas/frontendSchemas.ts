import { z } from 'zod';

export const taxpayerSchema = z.object({
    name: z.string().optional(),
    cpf: z.string().optional(),
    birthDate: z.string().optional(),
    voterTitle: z.string().optional(),
    hasSpouse: z.boolean().optional(),
    spouseCpf: z.string().optional(),
    address: z.any().optional(),
    occupation: z.string().optional(),
    natureOfOccupation: z.string().optional()
});

export const dependentSchema = z.any();
export const incomePJSchema = z.any();
export const deductionSchema = z.any();

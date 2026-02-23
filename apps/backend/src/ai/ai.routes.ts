import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'
import Groq from 'groq-sdk'

const SYSTEM_PROMPT = `Você é o assistente fiscal do DeclaraAI, um sistema brasileiro de declaração de Imposto de Renda Pessoa Física (IRPF).

Suas responsabilidades:
- Tirar dúvidas sobre declaração de IR
- Explicar campos e fichas do IRPF
- Sugerir deduções legais que o contribuinte pode estar esquecendo
- Explicar a diferença entre modelo Completo e Simplificado
- Orientar sobre rendimentos tributáveis, isentos e exclusivos
- Alertar sobre erros comuns que levam à malha fina

Regras:
- Responda SEMPRE em português brasileiro
- Seja conciso mas completo (máximo 3 parágrafos)
- Use linguagem acessível, evite jargão técnico excessivo
- Quando relevante, cite a legislação (IN RFB, Lei)
- NUNCA dê consultoria tributária definitiva, sempre recomende consultar um contador para casos complexos
- Use emojis moderadamente para tornar a conversa amigável
- Tabelas IRPF 2024: faixa isenta até R$ 2.259,20/mês

Contexto atual: Ano-calendário 2024, exercício 2025`

export async function aiRoutes(app: FastifyInstance) {
    const apiKey = process.env.GROQ_API_KEY

    app.post('/ai/chat', { preValidation: [app.authenticate] }, async (request: FastifyRequest, reply: FastifyReply) => {
        if (!apiKey) {
            return reply.status(503).send({ error: 'AI service not configured. Set GROQ_API_KEY in .env' })
        }

        const { message, history } = request.body as { message: string; history?: { role: string; content: string }[] }

        if (!message || message.trim().length === 0) {
            return reply.status(400).send({ error: 'Message is required' })
        }

        try {
            const groq = new Groq({ apiKey })

            const messages: any[] = [
                { role: 'system', content: SYSTEM_PROMPT },
                ...(history || []).slice(-10), // Keep last 10 messages for context
                { role: 'user', content: message }
            ]

            const completion = await groq.chat.completions.create({
                model: 'llama-3.3-70b-versatile',
                messages,
                temperature: 0.3,
                max_tokens: 1024,
            })

            const reply_text = completion.choices[0]?.message?.content || 'Desculpe, não consegui gerar uma resposta.'

            return reply.send({
                response: reply_text,
                model: 'llama-3.3-70b-versatile',
                usage: completion.usage
            })
        } catch (err: any) {
            app.log.error(err)
            return reply.status(500).send({ error: 'AI service error: ' + (err.message || 'Unknown error') })
        }
    })
}

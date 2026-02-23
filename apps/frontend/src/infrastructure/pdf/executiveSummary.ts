import { Decimal } from 'decimal.js'
import { TAX_RULES_2024 } from 'fiscal-core'
import { PDFContext } from './pdfGenerator'

export async function generateExecutiveSummary({ doc, state, result }: PDFContext) {
    doc.setFontSize(18)
    doc.setFont("helvetica", "bold")
    doc.text("Resumo Executivo", 20, 20)

    doc.setFontSize(12)
    doc.setFont("helvetica", "normal")
    doc.text("Comparativo de Modelos: Completo vs Simplificado", 20, 30)

    // Autotable for comparisons
    const cmpt = result.completeResult
    const smpl = result.simplifiedResult

    const f = (val: any) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(val))

    const cmptType = cmpt.type === 'REFUND' ? 'A RESTITUIR' : 'A PAGAR'
    const smplType = smpl.type === 'REFUND' ? 'A RESTITUIR' : 'A PAGAR'

    // Compute simplified model values
    const simplifiedDiscount = Decimal.min(
        result.grossIncome.times(TAX_RULES_2024.SIMPLIFIED_DISCOUNT_RATE),
        TAX_RULES_2024.SIMPLIFIED_DISCOUNT_MAX
    )
    const simplifiedTaxBase = Decimal.max(new Decimal('0'), result.grossIncome.minus(simplifiedDiscount))

    // We are using `any` since `autotable` doesn't strictly type its plugin extension on `jsPDF` instance
    const docWithAutoTable = doc as any

    docWithAutoTable.autoTable({
        startY: 40,
        head: [['Modelo', 'Rend. Tributáveis', 'Deduções', 'Base de Cálculo', 'Imposto', 'IRRF', 'Resultado']],
        body: [
            [
                'Completo',
                f(result.grossIncome),
                f(result.totalDeductions),
                f(result.taxBase),
                f(result.grossTaxComplete),
                f(result.withheldTax),
                `${cmptType}: ${f(cmpt.amount)}`
            ],
            [
                'Simplificado',
                f(result.grossIncome),
                f(simplifiedDiscount),
                f(simplifiedTaxBase),
                f(result.grossTaxSimplified),
                f(result.withheldTax),
                `${smplType}: ${f(smpl.amount)}`
            ]
        ],
        theme: 'grid',
        headStyles: { fillColor: [30, 58, 138], textColor: 255 },
        styles: { fontSize: 9 }
    })

    const finalY = (docWithAutoTable as any).lastAutoTable.finalY + 15

    doc.setFontSize(14)
    doc.setFont("helvetica", "bold")
    doc.text("Decisão do Sistema (Motor de Otimização)", 20, finalY)

    doc.setFontSize(11)
    doc.setFont("helvetica", "normal")

    if (result.optimalModel === 'simplified') {
        doc.text("O modelo SIMPLIFICADO é mais vantajoso, pois garante a maior restituição ou o menor imposto.", 20, finalY + 10)
    } else {
        doc.text("O modelo COMPLETO (Por Deduções Legais) é mais vantajoso, maximizando seus ganhos.", 20, finalY + 10)
    }
}

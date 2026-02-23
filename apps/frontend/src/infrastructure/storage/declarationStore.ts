import { create } from 'zustand'
import type { DeclarationState } from 'fiscal-core'
import { runFullPipeline, TAX_RULES_2024 } from 'fiscal-core'
import { debounce } from 'lodash'
import { DraftRepository } from './draftRepository'
import { AuthService } from '../auth/authService'

type DeclarationStore = {
    declarationId: string | null
    activeDeclaration: DeclarationState | null
    taxResult: ReturnType<typeof runFullPipeline> | null
    isLoading: boolean
    isSaving: boolean
    lastSaved: Date | null
    version: number

    // Actions
    setActiveDeclaration: (id: string, state: DeclarationState, version?: number) => void
    updateSection: (section: keyof DeclarationState, data: any) => void
    recalculate: () => void
    saveDraft: () => Promise<void>
}

// Simple debounce helper since lodash is not in package.json
function createDebounce<T extends (...args: any[]) => void>(func: T, wait: number): T {
    let timeout: NodeJS.Timeout
    return function (this: any, ...args: Parameters<T>) {
        clearTimeout(timeout)
        timeout = setTimeout(() => func.apply(this, args), wait)
    } as T
}

export const useDeclarationStore = create<DeclarationStore>((set, get) => {

    const saveAction = async () => {
        const { declarationId, activeDeclaration } = get()
        if (!declarationId || !activeDeclaration) return

        set({ isSaving: true })
        try {
            // Save locally to IndexedDB using AES-GCM
            await DraftRepository.saveDraft(declarationId, activeDeclaration)

            // Sync to backend Server (Optimistic)
            try {
                const response = await AuthService.request(`/declarations/${declarationId}`, {
                    method: 'PUT',
                    body: JSON.stringify({
                        data: JSON.stringify(activeDeclaration),
                        version: get().version,
                    })
                })
                // Update version from backend response after successful save
                if (response?.declaration?.version) {
                    set({ version: response.declaration.version })
                }
                // Mark synced if successful
                await DraftRepository.markAsSynced(declarationId)
            } catch (err) {
                console.warn("Server sync failed, draft saved locally only.", err)
            }

            set({ lastSaved: new Date() })
        } finally {
            set({ isSaving: false })
        }
    }

    const debouncedSave = createDebounce(saveAction, 30000)

    return {
        declarationId: null,
        activeDeclaration: null,
        taxResult: null,
        isLoading: false,
        isSaving: false,
        lastSaved: null,
        version: 1,

        setActiveDeclaration: (id: string, state: DeclarationState, version?: number) => {
            set({ declarationId: id, activeDeclaration: state, version: version ?? 1 })
            get().recalculate()
        },

        updateSection: (section, data) => {
            set((state) => {
                if (!state.activeDeclaration) return state
                return {
                    ...state,
                    activeDeclaration: {
                        ...state.activeDeclaration,
                        [section]: typeof data === 'function' ? data(state.activeDeclaration[section]) : data
                    }
                }
            })
            // Trigger recalculation synchronously
            get().recalculate()

            // Auto-save debounced
            debouncedSave()
        },

        recalculate: () => {
            const state = get().activeDeclaration
            if (!state) return
            try {
                const result = runFullPipeline(state, TAX_RULES_2024)
                set({ taxResult: result })
            } catch (e) {
                console.error("Erro no cálculo da pipeline:", e)
            }
        },

        saveDraft: async () => {
            await saveAction()
        }
    }
})

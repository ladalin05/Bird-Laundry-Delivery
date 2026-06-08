import { type Component, computed, ref } from 'vue'

const TOAST_LIMIT = 3
const TOAST_REMOVE_DELAY = 3000

type ToasterToast = ToastProps & {
    id: string
    title?: string
    description?: string
    action?: Component
    open: boolean
    onOpenChange: (open: boolean) => void
}


let count = 0

function genId() {
    count = (count + 1) % Number.MAX_VALUE
    return count.toString()
}

type Action =
    | {
        type: 'ADD_TOAST'
        toast: ToasterToast
    }
    | {
        type: 'UPDATE_TOAST'
        toast: Partial<ToasterToast>
    }
    | {
        type: 'DISMISS_TOAST'
        toastId?: ToasterToast['id']
    }
    | {
        type: 'REMOVE_TOAST'
        toastId?: ToasterToast['id']
    }

interface State {
    toasts: ToasterToast[]
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const addToRemoveQueue = (toastId: string) => {
    if (toastTimeouts.has(toastId))
        return

    const timeout = setTimeout(() => {
        toastTimeouts.delete(toastId)
        dispatch({
            type: 'REMOVE_TOAST',
            toastId,
        })
    }, TOAST_REMOVE_DELAY)

    toastTimeouts.set(toastId, timeout)
}

const state = ref<State>({
    toasts: [],
})

function dispatch(action: Action) {
    switch (action.type) {
        case 'ADD_TOAST':
            state.value.toasts = [action.toast, ...state.value.toasts].slice(0, TOAST_LIMIT)
            break

        case 'UPDATE_TOAST':
            state.value.toasts = state.value.toasts.map(t =>
                t.id === action.toast.id ? { ...t, ...action.toast } : t,
            )
            break

        case 'DISMISS_TOAST': {
            const { toastId } = action

            // ! Side effect ! - This could be simpler. In a real Rx / Redux
            // we would use a listener for this side effect instead of letting
            // the reducer handle it.
            if (toastId) {
                addToRemoveQueue(toastId)
            }
            else {
                state.value.toasts.forEach((toast) => {
                    addToRemoveQueue(toast.id)
                })
            }

            state.value.toasts = state.value.toasts.map(t =>
                t.id === toastId || toastId === undefined
                    ? {
                        ...t,
                        open: false,
                    }
                    : t,
            )
            break
        }

        case 'REMOVE_TOAST':
            if (action.toastId === undefined)
                state.value.toasts = []
            else
                state.value.toasts = state.value.toasts.filter(t => t.id !== action.toastId)

            break
    }
}

type ToastProps = any // Simplified for now

type Toast = Omit<ToasterToast, 'id' | 'open' | 'onOpenChange'>

function toast({ ...props }: Toast) {
    const id = genId()

    const update = (props: ToasterToast) =>
        dispatch({
            type: 'UPDATE_TOAST',
            toast: { ...props, id },
        })
    const dismiss = () => dispatch({ type: 'DISMISS_TOAST', toastId: id })

    dispatch({
        type: 'ADD_TOAST',
        toast: {
            ...props,
            id,
            open: true,
            onOpenChange: (open: boolean) => {
                if (!open)
                    dismiss()
            },
        },
    })

    addToRemoveQueue(id)

    return {
        id,
        dismiss,
        update,
    }
}

function useToast() {
    return {
        toasts: computed(() => state.value.toasts),
        toast,
        dismiss: (toastId?: string) => dispatch({ type: 'DISMISS_TOAST', toastId }),
    }
}

export { toast, useToast }

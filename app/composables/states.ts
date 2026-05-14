export const useSnackbar = () => useState<boolean>('snackbar', () => false)
export const useTitle = () => useState<string>('title', () => "sports analytics")
export const useLoading = () => useState<boolean>('loading', () => false)

export default function (error:any) {
    const toast = useToast()

    toast.add({
        title: 'Error',
        description: error.data?.message || 'An error occurred.',
        color: 'error'
    })
}

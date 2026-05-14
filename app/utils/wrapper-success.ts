export default function (response:any, onSuccess:(res:any)=>void) {
    const toast = useToast()

    if (response.message != null && response.message != 'Operation successful') {
        const isSuccess = response.status === "success"
        toast.add({
            title: isSuccess ?'Success' : 'Error',
            description: response.message,
            color: isSuccess ? 'success' : 'error'
        })
    }

    onSuccess(response)
}
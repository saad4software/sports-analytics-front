export default function (url:string, onSuccess:(res:any)=>void) {
    const { start, finish } = useLoadingIndicator()
    const token = useCookie('token', { default: () => "" })

    start()

    $fetch(url, {
        method: 'DELETE',
        headers: {
            'Content-type': 'application/json',
            'Authorization': `Bearer ${token.value}`,
        },
    })
        .then((res => wrapperSuccess(res,onSuccess)))
        .catch(wrapperError)
        .finally(()=>finish())
}
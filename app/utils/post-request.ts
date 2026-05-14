 export default function (url:string, request:any, onSuccess:(res:any)=>void) {
    const { start, finish } = useLoadingIndicator()
    const token = useCookie('token', { default: () => "" })

    start()

    $fetch(url, {
        method: 'POST',
        body: request,
        headers: {
            'Content-type': 'application/json',
            'Authorization': `Bearer ${token.value}`,
        },
    })
        .then((res => wrapperSuccess(res,onSuccess)))
        .catch(wrapperError)
        .finally(()=>finish())
}

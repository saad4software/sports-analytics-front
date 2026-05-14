export default function (url:string, onSuccess:(res:any)=>void) {
    const { start, finish } = useLoadingIndicator()
    const token = useCookie('token', { default: () => "" })
    const locale = useCookie('i18n_redirected', { default: () => "" })

    start()

    $fetch(url, {
        method: 'GET',
        headers: {
            'Content-type': 'application/json',
            'Authorization': `Bearer ${token.value}`,
            'Accept-Language': locale.value,
        },
    })
        .then((res => wrapperSuccess(res,onSuccess)))
        .catch(wrapperError)
        .finally(()=>finish())
}
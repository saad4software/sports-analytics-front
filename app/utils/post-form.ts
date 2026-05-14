export default function (url:string, request:FormData, onSuccess:(res:any)=>void) {
    const { start, finish } = useLoadingIndicator()
    const token = useCookie('token', { default: () => "" })

    start()

    fetch(url, {
        method: 'POST',
        body: request,
        headers: {
            'Accept': 'application/json',
            'Authorization': `Bearer ${token.value}`,
        },
    })
        .then(async (response) => {
            const text = await response.text()
            const data = text ? JSON.parse(text) : null
            if (!response.ok) {
                throw {
                    data: data || { message: response.statusText || 'An error occurred.' },
                }
            }
            onSuccess(data)
            return data
        })
        .then((res => wrapperSuccess(res,onSuccess)))
        .catch(wrapperError)
        .finally(()=>finish())
}

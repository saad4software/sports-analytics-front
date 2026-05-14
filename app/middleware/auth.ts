function isAuthenticated(): boolean { return true }
// ---cut---
export default defineNuxtRouteMiddleware((to, from) => {

    const token = useCookie('token', { default: () => "" })

    if (token.value == "") {
        return navigateTo('/login');
    }

})

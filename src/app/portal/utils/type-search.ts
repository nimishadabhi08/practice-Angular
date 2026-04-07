export const isTypeSearch = (state: any) => {
    if (state.hasOwnProperty('TypeIDs') && state.Type) {
        return true;
    }

    return false;
}
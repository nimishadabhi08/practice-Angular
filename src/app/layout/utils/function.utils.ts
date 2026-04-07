/**
 * Recursively traverse a structure (of array of objects) that can change the structure properties or extract values from it.
 * 
 * @param o is the actual object of the structure
 * @param f is the function to be called for each leaf in the structure
 * @param context is the context (accumulator) that can help extract a value from the structure
 * @returns the accumulator
 */
export const walk = (o, f, context) => {
    f(o, context);
    if(typeof o !== 'object') return context;
    if(Array.isArray(o)) return o.forEach(e => walk(e, f, context)), context;
    for(let prop in o) walk(o[prop], f, context);
    return context;
}
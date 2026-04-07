/**
 * Parses the Datagrid object from the response (details section of object) and returns an array
 * for the dropdown selection in the right upper side of the details page.
 * 
 * @param response is the response from the backend
 * @returns an array containing the dropdown options
 */
export const parseBreadcrumbObjects = (response: any) => {
    let objectsToBreadcrumb = [];
    const datagrid = response.Datagrid || response.dataGrid;
    if (datagrid && Array.isArray(datagrid)) {
        for (const object of datagrid) {
            objectsToBreadcrumb.push({
                label: object.ObjectName,
                value: object.ObjectID.toString()
            });
        }
    }
    else if (datagrid && typeof datagrid === 'string') {
        try {
            const parsed = JSON.parse(datagrid);
            return parseBreadcrumbObjects({ Datagrid: parsed });
        }
        catch (err) {
            console.warn('Datagrid cannot be parsed into a JSON object.');
        }
    }
    else {
        console.warn('Datagrid object not present on response.');
    }
    return objectsToBreadcrumb;
}
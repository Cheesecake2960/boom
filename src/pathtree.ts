export function splitPathname(pathname: string) {
    return pathname.split('/').filter(Boolean)
}

interface PathTreeElement<T> {
    name: string
    children: PathTreeElement<T>[]

    // object: handler, ...
    object?: T
}

export class PathTreeRoot<T> {
    children: PathTreeElement<T>[] = []

    addTreeElement(pathname: string, object?: T) {
        // "/foo/bar" -> ["foo", "bar"]
        const pathParts = splitPathname(pathname)

        let currentChildren = this.children
        for (let i = 0; i < pathParts.length; i++) {
            const part = pathParts[i]

            // finding "foo" from []
            let existingChild = currentChildren.find(child => child.name === part)

            // not found
            if (!existingChild) {
                // creating "foo" in []
                existingChild = { name: part, children: [], object: i === pathParts.length - 1 ? object : undefined }
                currentChildren.push(existingChild)
            } else if (i === pathParts.length - 1) {
                // if the part is the last one, update the object
                existingChild.object = object
            }
            currentChildren = existingChild.children

            // loop...
        }

        // if the pathname is "/", create an element with an empty name and set the object
        if (pathname === "/") {
            let rootElement = currentChildren.find(child => child.name === "")
            if (!rootElement) {
                rootElement = { name: "", children: [], object: object }
                currentChildren.push(rootElement)
            } else {
                rootElement.object = object
            }
        }
    }

    match(pathname: string): T | undefined {
        // "/foo/bar" -> ["foo", "bar"]
        const pathParts = splitPathname(pathname)

        let currentChildren = this.children
        for (let i = 0; i < pathParts.length; i++) {
            const part = pathParts[i]
            
            // finding "foo" from []
            let existingChild = currentChildren.find(child => child.name === part)

            // not found
            if (!existingChild) {
                return
            }

            currentChildren = existingChild.children

            // if the part is the last one
            if (i === pathParts.length - 1) {
                if (typeof existingChild.object === "undefined") {
                    return
                }
                return existingChild.object
            }
        }

        // if the pathname is "/", return the object of the root
        const rootObject = this.children.find(child => child.name === "")
        return rootObject?.object
    }
}
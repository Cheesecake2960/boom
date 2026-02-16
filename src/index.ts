import http from "http"
import { PathTreeRoot } from "./pathtree.js"

export class BoomResponse {
    content: string
    headers?: {[key: string]: string}
    status: number = 200

    constructor(content: string, options?: {status?: number, headers?: {[key: string]: string}}) {
        this.content = content
        if (typeof options !== "undefined") {
            this.headers = options.headers
            this.status = options.status || 200
        }
    }
}

export class BoomRequest {
    private raw: http.IncomingMessage

    constructor(request: http.IncomingMessage) {
        this.raw = request
    }

    get method() {
        return this.raw.method
    }

    get headers() {
        return this.raw.headers
    }
}

export class BoomContext {
    request?: BoomRequest
    headers: {[key: string]: string} = {}
    private statusCode: number = 200

    constructor(request?: BoomRequest) {
        this.request = request
    }

    get test() {
        return false
    }

    status(status: number) {
        this.statusCode = status
    }

    setHeader(key: string, value: string) {
        this.headers[key] = value
    }

    text(text: string) {
        this.setHeader("Content-Type", "text/plain")
        return new BoomResponse(text, {headers: this.headers, status: this.statusCode})
    }

    html(html: string) {
        this.setHeader("Content-Type", "text/html")
        return new BoomResponse(html, {headers: this.headers, status: this.statusCode})
    }

    json(json: any, space?: number) {
        this.setHeader("Content-Type", "application/json")
        return new BoomResponse(JSON.stringify(json, null, space), {headers: this.headers, status: this.statusCode})
    }
}

export class BoomTestContext extends BoomContext{
    constructor(method: string = "GET") {
        const mockRequest = new BoomRequest({
            method,
            headers: {}
        } as http.IncomingMessage);
        super(mockRequest);
    }

    get test() {
        return true
    }
}

type BoomHandlerFunction = (c: BoomContext) => BoomResponse | Promise<BoomResponse>
type BoomHandler = {
    handler: BoomHandlerFunction
    method: string
}

export class Boom {
    private handlersTree = new PathTreeRoot<BoomHandler>()

    addHandler(pathname: string, handler: BoomHandlerFunction, method: string) {
        const newHandler: BoomHandler = {handler: handler, method: method}
        this.handlersTree.addTreeElement(pathname, newHandler)
    }

    get(pathname: string, handler: BoomHandlerFunction) {
        this.addHandler(pathname, handler, "GET")
    }

    post(pathname: string, handler: BoomHandlerFunction) {
        this.addHandler(pathname, handler, "POST")
    }

    put(pathname: string, handler: BoomHandlerFunction) {
        this.addHandler(pathname, handler, "PUT")
    }

    delete(pathname: string, handler: BoomHandlerFunction) {
        this.addHandler(pathname, handler, "DELETE")
    }
    
    patch(pathname: string, handler: BoomHandlerFunction) {
        this.addHandler(pathname, handler, "PATCH")
    }

    notFound() {
        return new BoomResponse("404 Not Found", {status: 404})
    }

    methodNotAllowed() {
        return new BoomResponse("405 Method Not Allowed", {status: 405})
    }

    router(pathname: string, c: BoomContext) {
        const handler = this.handlersTree.match(pathname)

        if (typeof handler === "undefined") {
            return this.notFound()
        }

        if (handler.method !== c.request?.method) {
            return this.methodNotAllowed()
        }
        
        return handler.handler(c)
    }
}

type Options = {
    port?: number,
    defaultHeaders?: {[key: string]: string}
}
const defaultOptions: Options = {port: 8000, defaultHeaders: {"Content-Type": "text/plain", "Server": "Boom"}}

export function start(app: Boom, started?: () => any, opts?: Options) {
    const options = opts || defaultOptions

    const server = http.createServer(async (req, res) => {
        const request = new BoomRequest(req)
        const url = new URL(req.url || '/', `http://${req.headers.host}`)
        const pathname = url.pathname
        const context = new BoomContext(request)
        const response = await app.router(pathname, context)
        
        res.statusCode = response.status
        res.setHeaders(new Headers(options.defaultHeaders))
        res.setHeaders(new Headers(response.headers))
        res.end(response.content)

        console.log(`[${request.method}] (${new Date().toISOString()}) ${pathname} - ${response.status}`)
    })

    server.listen(options.port)
    if (typeof started === "undefined") {
        console.log(`Boom server is running on http://localhost:${options.port}`)
    } else{
        started()
    }
}
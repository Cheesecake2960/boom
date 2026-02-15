import http from "http"

export class BoomResponse {
    content: string
    headers?: {[key: string]: string}
    status: number = 200

    constructor(content: string, meta?: {status?: number, headers?: {[key: string]: string}}) {
        this.content = content
        if (typeof meta !== "undefined") {
            this.headers = meta.headers
            this.status = meta.status || 200
        }
    }
}

export class BoomRequest {
    raw: http.IncomingMessage

    constructor(request: http.IncomingMessage) {
        this.raw = request;
    }

    get method() {
        return this.raw.method;
    }

    get headers() {
        return this.raw.headers;
    }
}

export class BoomContext {
    request?: BoomRequest

    constructor(request?: BoomRequest) {
        this.request = request
    }

    text(text: string) {
        return new BoomResponse(text, {headers: {"Content-Type": "text/plaintext"}})
    }

    html(html: string) {
        return new BoomResponse(html, {headers: {"Content-Type": "text/html"}})
    }

    json(json: any, space?: number) {
        return new BoomResponse(JSON.stringify(json, null, space), {headers: {"Content-Type": "application/json"}})
    }
}

type BoomHandler = (c: BoomContext) => BoomResponse | Promise<BoomResponse>

export class Boom {
    handlers: {[pathname: string]: BoomHandler} = {}

    get(pathname: string, handler: BoomHandler) {
        this.handlers[pathname] = handler
    }

    notFound() {
        return new BoomResponse("404 Not Found", {status: 404})
    }

    router(pathname: string, c: BoomContext) {
        const handler = this.handlers[pathname]

        if (typeof handler === "undefined") {
            return this.notFound()
        }

        return handler(c);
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
        const response = await app.router(pathname, new BoomContext(request))

        res.statusCode = response.status
        res.setHeaders(new Headers(options.defaultHeaders))
        res.setHeaders(new Headers(response.headers))
        res.end(response.content)
    })

    server.listen(options.port)
    if (typeof started === "undefined") {
        console.log(`Boom server is running on http://localhost:${options.port}`)
    } else{
        started()
    }
}
import { test, expect } from "vitest"
import { Boom, BoomTestContext } from "./index.js"

test("checking routing", async () => {
    const app = new Boom();
    
    app.get("/", (c) => (c.html("<h1>hi</h1>")))

    expect((await app.router("/", new BoomTestContext())).content).toBe("<h1>hi</h1>")
})

test("checking routing with async", async () => {
    const app = new Boom()

    app.get("/", async (c) => {
        const html = await new Promise<string>((resolve) => {
            setTimeout(() => {
                resolve("<h1>hi</h1>")
            }, 1000)
        })
        return c.html(html)
    })

    expect((await app.router("/", new BoomTestContext())).content).toBe("<h1>hi</h1>")
})

test("checking status code", async () => {
    const app = new Boom()

    app.get("/", (c) => {
        c.status(418)
        return c.text("I'm a teapot!")
    })

    expect((await app.router("/", new BoomTestContext())).status).toBe(418)
})
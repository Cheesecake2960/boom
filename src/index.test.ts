import { test, expect } from "vitest"
import { Boom, BoomTestContext } from "./index.js"

const app = new Boom()

test("checking routing", async () => {
    app.get("/", (c) => (c.html("<h1>hi</h1>")))

    expect((await app.router("/", new BoomTestContext())).content).toBe("<h1>hi</h1>")
})

test("checking routing with async", async () => {
    app.get("/async", async (c) => {
        const html = await new Promise<string>((resolve) => {
            setTimeout(() => {
                resolve("<h1>hi</h1>")
            }, 50)
        })
        return c.html(html)
    })

    expect((await app.router("/async", new BoomTestContext())).content).toBe("<h1>hi</h1>")
})

test("checking status code", async () => {
    app.get("/teapot", (c) => {
        c.status(418)
        return c.text("I'm a teapot!")
    })

    expect((await app.router("/teapot", new BoomTestContext())).status).toBe(418)
})
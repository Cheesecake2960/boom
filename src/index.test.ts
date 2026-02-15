import { test, expect } from "vitest"
import { Boom, BoomContext } from "./index.js"

test("checking routing", () => {
    const app = new Boom();
    
    app.get("/", (c) => {
        return c.html("<h1>hi</h1>")
    })

    expect(app.router("/", new BoomContext()).content).toBe("<h1>hi</h1>")
})
import { expect, test } from "vitest";
import { PathTreeRoot, splitPathname } from "./pathtree.js";

test("test pathname splitting", () => {
    expect(splitPathname("/hoge/huga")).toStrictEqual(["hoge", "huga"])
})

const tree = new PathTreeRoot<string>()

test("test tree element addition and matching", () => {
    tree.addTreeElement("/foo", "hello")

    expect(tree.match("/foo")).toBe("hello")
    expect(tree.match("/foo/bar")).toBeUndefined()
})

test("test tree element addition and matching with root", () => {
    const tree = new PathTreeRoot<string>()

    tree.addTreeElement("/", "root")

    expect(tree.match("/")).toBe("root")
})